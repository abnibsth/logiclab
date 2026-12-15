use std::collections::HashMap;

use laravel::model::{create, update};
use serde_json::json;

use crate::jobs::ExecuteSubmission;
use crate::models::{
    AssessmentAnswer, AssessmentPackItem, AssessmentSession, CaseResult, Challenge, ChallengeTopic, ChallengeVersion,
    LanguageTemplate, Submission, TestCase, Topic,
};

pub fn calculate_problem_score(passed_weight: i32, total_mandatory_weight: i32, problem_points: i32) -> i32 {
    if total_mandatory_weight <= 0 || problem_points <= 0 || passed_weight <= 0 {
        return 0;
    }

    let ratio = (passed_weight as f64 / total_mandatory_weight as f64).clamp(0.0, 1.0);
    (ratio * problem_points as f64).round() as i32
}

pub fn calculate_final_score_percent(earned_points: i32, total_points: i32) -> i32 {
    if total_points <= 0 || earned_points <= 0 {
        return 0;
    }

    let ratio = (earned_points as f64 / total_points as f64).clamp(0.0, 1.0);
    (ratio * 100.0).round() as i32
}

pub async fn is_version_locked_by_active_assessment(user_id: u64, challenge_version_id: u64) -> laravel::Result<bool> {
    let now_ts = laravel::now().timestamp();
    let active_sessions = AssessmentSession::query()
        .filter(
            AssessmentSession::user_id.eq(user_id)
                & AssessmentSession::status.eq("active")
                & AssessmentSession::deadline_at.gt(now_ts),
        )
        .pluck(AssessmentSession::id)
        .await?;

    if active_sessions.is_empty() {
        return Ok(false);
    }

    AssessmentAnswer::query()
        .filter(
            AssessmentAnswer::assessment_session_id.is_in(active_sessions)
                & AssessmentAnswer::challenge_version_id.eq(challenge_version_id),
        )
        .exists()
        .await
}

pub async fn record_assessment_submission_score(submission: &Submission) -> laravel::Result<()> {
    let Some(session_id) = submission.assessment_session_id else {
        return Ok(());
    };

    if matches!(submission.status.as_str(), "queued" | "running" | "cancelled") {
        return Ok(());
    }

    let Some(session) = AssessmentSession::find(session_id).await? else {
        return Ok(());
    };

    // Infrastructure failures must never be graded as incorrect answers,
    // but if the session is finalizing we still reconcile so it transitions cleanly to `incomplete`.
    if matches!(submission.status.as_str(), "service_unavailable" | "system_error") {
        if session.status == "finalizing" {
            let _ = finalize_session(session.id).await?;
        }
        return Ok(());
    }

    let Some(pack_item) = AssessmentPackItem::query()
        .filter(
            AssessmentPackItem::assessment_pack_id.eq(session.assessment_pack_id)
                & AssessmentPackItem::pack_version.eq(session.pack_version)
                & AssessmentPackItem::challenge_version_id.eq(submission.challenge_version_id),
        )
        .first()
        .await?
    else {
        return Ok(());
    };

    let mandatory_cases = TestCase::query()
        .filter(TestCase::challenge_version_id.eq(submission.challenge_version_id) & TestCase::mandatory.eq(true))
        .get()
        .await?;

    let weight_by_case: HashMap<u64, i32> = mandatory_cases.iter().map(|tc| (tc.id, tc.weight.max(0))).collect();
    let total_mandatory_weight: i32 = weight_by_case.values().sum();

    let results = CaseResult::query()
        .filter(CaseResult::submission_id.eq(submission.id))
        .get()
        .await?;

    let passed_weight: i32 = results
        .iter()
        .filter(|r| r.outcome == "passed")
        .filter_map(|r| r.test_case_id)
        .filter_map(|id| weight_by_case.get(&id))
        .sum();

    let earned = calculate_problem_score(passed_weight, total_mandatory_weight, pack_item.points);

    let Some(mut answer) = AssessmentAnswer::query()
        .filter(
            AssessmentAnswer::assessment_session_id.eq(session.id)
                & AssessmentAnswer::challenge_version_id.eq(submission.challenge_version_id),
        )
        .first()
        .await?
    else {
        return Ok(());
    };

    if earned > answer.best_score_points || answer.best_submission_id.is_none() {
        let best_points = earned.max(answer.best_score_points);
        update!(answer {
            best_score_points: best_points,
            best_submission_id: Some(submission.id),
        })
        .await?;
    }

    if session.status == "finalizing" {
        let _ = finalize_session(session.id).await?;
    }

    Ok(())
}

pub async fn finalize_session(session_id: u64) -> laravel::Result<AssessmentSession> {
    let mut session = AssessmentSession::find_or_fail(session_id).await?;

    if matches!(session.status.as_str(), "completed" | "abandoned") {
        return Ok(session);
    }

    if session.status == "active" {
        update!(session { status: "finalizing" }).await?;
    }

    let items = AssessmentPackItem::query()
        .filter(
            AssessmentPackItem::assessment_pack_id.eq(session.assessment_pack_id)
                & AssessmentPackItem::pack_version.eq(session.pack_version),
        )
        .order_by(AssessmentPackItem::display_order)
        .get()
        .await?;

    let answers = AssessmentAnswer::query()
        .filter(AssessmentAnswer::assessment_session_id.eq(session.id))
        .get()
        .await?;
    let mut answer_by_version: HashMap<u64, AssessmentAnswer> =
        answers.into_iter().map(|a| (a.challenge_version_id, a)).collect();

    // Auto-submit saved drafts that have not been explicitly submitted yet
    for item in &items {
        if let Some(answer) = answer_by_version.get_mut(&item.challenge_version_id)
            && answer.submitted_count == 0
        {
            let starter = LanguageTemplate::query()
                .filter(
                    LanguageTemplate::challenge_version_id.eq(item.challenge_version_id)
                        & LanguageTemplate::language.eq(&answer.language),
                )
                .value(LanguageTemplate::starter_code)
                .await?
                .unwrap_or_default();

            if answer.source.trim() != starter.trim() && !answer.source.trim().is_empty() {
                let key = format!("autosubmit:{}:{}", session.id, item.challenge_version_id);
                let existing_auto = Submission::query()
                    .filter(Submission::user_id.eq(session.user_id) & Submission::idempotency_key.eq(key.as_str()))
                    .first()
                    .await?;

                if existing_auto.is_none() {
                    let sub = create!(Submission {
                        user_id: session.user_id,
                        challenge_version_id: item.challenge_version_id,
                        assessment_session_id: Some(session.id),
                        language: &answer.language,
                        source: &answer.source,
                        mode: "submit",
                        status: "queued",
                        idempotency_key: Some(key),
                        admitted_at: Some(session.deadline_at),
                    })
                    .await?;

                    let next_count = answer.submitted_count + 1;
                    let mut answer_row = answer.clone();
                    update!(answer_row {
                        submitted_count: next_count,
                    })
                    .await?;

                    ExecuteSubmission { submission_id: sub.id }.dispatch().await?;
                }
            }
        }
    }

    // Re-read answers and submissions after any synchronous/queued execution
    let refreshed_answers = AssessmentAnswer::query()
        .filter(AssessmentAnswer::assessment_session_id.eq(session.id))
        .get()
        .await?;
    let answer_map: HashMap<u64, AssessmentAnswer> = refreshed_answers
        .into_iter()
        .map(|a| (a.challenge_version_id, a))
        .collect();

    let session_submissions = Submission::query()
        .filter(Submission::assessment_session_id.eq(session.id))
        .order_by(Submission::created_at.desc())
        .get()
        .await?;

    let has_pending_jobs = session_submissions
        .iter()
        .any(|s| matches!(s.status.as_str(), "queued" | "running"));

    let has_infra_failure = session_submissions
        .iter()
        .any(|s| matches!(s.status.as_str(), "service_unavailable" | "system_error"));

    let topics = Topic::all().await?;
    let topic_by_id: HashMap<u64, String> = topics.into_iter().map(|t| (t.id, t.name)).collect();
    let challenge_topics = ChallengeTopic::all().await?;
    let mut topic_by_version: HashMap<u64, String> = HashMap::new();
    for ct in challenge_topics {
        if let Some(name) = topic_by_id.get(&ct.topic_id) {
            topic_by_version
                .entry(ct.challenge_version_id)
                .or_insert_with(|| name.clone());
        }
    }

    let mut total_points = 0i32;
    let mut earned_points = 0i32;
    let mut question_reports = Vec::new();
    let mut weak_topics = Vec::new();

    for item in &items {
        total_points += item.points;
        let version = ChallengeVersion::find(item.challenge_version_id).await?;
        let slug = if let Some(ref v) = version {
            Challenge::find(v.challenge_id)
                .await?
                .map(|c| c.slug)
                .unwrap_or_default()
        } else {
            String::new()
        };
        let title = version
            .as_ref()
            .map(|v| v.title.clone())
            .unwrap_or_else(|| "Soal".to_owned());
        let difficulty = version
            .as_ref()
            .map(|v| v.difficulty.clone())
            .unwrap_or_else(|| "easy".to_owned());
        let topic_name = topic_by_version
            .get(&item.challenge_version_id)
            .cloned()
            .unwrap_or_else(|| "Umum".to_owned());

        let answer = answer_map.get(&item.challenge_version_id);
        let best_points = answer.map(|a| a.best_score_points).unwrap_or(0);
        let submitted_count = answer.map(|a| a.submitted_count).unwrap_or(0);

        let latest_sub = session_submissions
            .iter()
            .find(|s| s.challenge_version_id == item.challenge_version_id);

        let question_status = match latest_sub {
            Some(s) if matches!(s.status.as_str(), "service_unavailable" | "system_error") => "incomplete_infra",
            Some(s) if matches!(s.status.as_str(), "queued" | "running") => "pending",
            Some(_) if best_points >= item.points => "accepted",
            Some(_) if best_points > 0 => "partial",
            Some(_) => "wrong_answer",
            None => "unanswered",
        };

        earned_points += best_points;
        if best_points < item.points
            && question_status != "incomplete_infra"
            && question_status != "pending"
            && !weak_topics.contains(&topic_name)
        {
            weak_topics.push(topic_name.clone());
        }

        question_reports.push(json!({
            "versionId": item.challenge_version_id,
            "slug": slug,
            "title": title,
            "topic": topic_name,
            "difficulty": difficulty,
            "points": item.points,
            "earnedPoints": best_points,
            "submittedCount": submitted_count,
            "status": question_status,
            "passedCount": latest_sub.map(|s| s.passed_count).unwrap_or(0),
            "totalCount": latest_sub.map(|s| s.total_count).unwrap_or(0),
        }));
    }

    let score_percent = calculate_final_score_percent(earned_points, total_points);
    let summary = json!({
        "earnedPoints": earned_points,
        "totalPoints": total_points,
        "scorePercent": score_percent,
        "hasInfraFailure": has_infra_failure,
        "hasPendingJobs": has_pending_jobs,
        "weakTopics": weak_topics,
        "questions": question_reports,
    });

    let next_status = if has_pending_jobs {
        "finalizing"
    } else if has_infra_failure {
        "incomplete"
    } else {
        "completed"
    };

    if next_status == "finalizing" {
        update!(session {
            status: next_status,
            result_summary: Some(summary),
        })
        .await?;
    } else {
        update!(session {
            status: next_status,
            score_percent: if has_infra_failure { None } else { Some(score_percent) },
            result_summary: Some(summary),
            finished_at: laravel::now(),
        })
        .await?;
    }

    Ok(session)
}

pub async fn reconcile_expired_sessions() -> laravel::Result<usize> {
    let now_ts = laravel::now().timestamp();
    let candidates = AssessmentSession::query()
        .filter(
            (AssessmentSession::status.eq("active") & AssessmentSession::deadline_at.le(now_ts))
                | AssessmentSession::status.eq("finalizing"),
        )
        .get()
        .await?;

    let mut count = 0usize;
    for session in candidates {
        finalize_session(session.id).await?;
        count += 1;
    }

    Ok(count)
}
