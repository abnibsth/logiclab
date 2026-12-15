use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;
use serde_json::{Value, json};

use crate::config::services::Judge0;
use crate::jobs::ExecuteSubmission;
use crate::models::{
    AssessmentAnswer, AssessmentPack, AssessmentPackItem, AssessmentSession, Challenge, ChallengeTopic,
    ChallengeVersion, LanguageTemplate, Submission, TestCase, Topic, User,
};
use crate::services::assessment::finalize_session;
use crate::services::curriculum::{difficulty_rank, format_relative_time_id};

#[laravel::input]
#[validate(authenticated)]
pub struct SaveAssessmentAnswerInput {
    #[validate(max_length(32768))]
    pub source: String,
    pub expected_revision: Option<i32>,
    #[serde(default)]
    pub marked_for_review: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SubmitAssessmentAnswerInput {
    #[validate(required, max_length(32768))]
    pub source: String,
    #[validate(required, one_of("run", "submit"))]
    pub mode: String,
    #[validate(max_length(128))]
    pub idempotency_key: Option<String>,
}

#[derive(Serialize)]
struct PackSummary {
    id: u64,
    slug: String,
    title: String,
    role_label: String,
    description: String,
    duration_minutes: i32,
    question_count: usize,
    difficulty_label: String,
    language: String,
    rules: Value,
}

#[derive(Serialize)]
struct SessionHistoryRow {
    id: u64,
    pack_title: String,
    status: String,
    score_percent: Option<i32>,
    started_label: String,
    finished_label: Option<String>,
}

fn clean_role_label(raw: &str) -> String {
    let trimmed = raw.split('·').next().unwrap_or(raw).trim();
    if trimmed.eq_ignore_ascii_case("foundation") || trimmed.is_empty() {
        "Fondasi Pemrograman".to_owned()
    } else {
        trimmed.to_owned()
    }
}

fn difficulty_id_label(difficulty: &str) -> &'static str {
    match difficulty {
        "beginner" => "Dasar",
        "easy" => "Mudah",
        "medium" => "Menengah",
        "hard" => "Sulit",
        _ => "Umum",
    }
}

fn summarize_difficulties(difficulties: &[String]) -> String {
    if difficulties.is_empty() {
        return "Dasar".to_owned();
    }
    let mut min_rank = u8::MAX;
    let mut max_rank = 0u8;
    let mut min_label = "Dasar";
    let mut max_label = "Dasar";

    for diff in difficulties {
        let rank = difficulty_rank(diff);
        if rank < min_rank {
            min_rank = rank;
            min_label = difficulty_id_label(diff);
        }
        if rank > max_rank {
            max_rank = rank;
            max_label = difficulty_id_label(diff);
        }
    }

    if min_label == max_label {
        min_label.to_owned()
    } else {
        format!("{min_label} – {max_label}")
    }
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let now_ts = laravel::now().timestamp();

    let packs = AssessmentPack::query()
        .filter(AssessmentPack::active.eq(true))
        .order_by(AssessmentPack::id)
        .get()
        .await?;

    let pack_title_by_id: HashMap<u64, String> = packs.iter().map(|p| (p.id, p.title.clone())).collect();

    let versions = ChallengeVersion::query()
        .filter(ChallengeVersion::status.eq("published"))
        .get()
        .await?;
    let difficulty_by_version: HashMap<u64, String> = versions.into_iter().map(|v| (v.id, v.difficulty)).collect();

    let all_items = AssessmentPackItem::query()
        .order_by(AssessmentPackItem::display_order)
        .get()
        .await?;
    let mut difficulties_by_pack: HashMap<(u64, i32), Vec<String>> = HashMap::new();
    for item in all_items {
        if let Some(diff) = difficulty_by_version.get(&item.challenge_version_id) {
            difficulties_by_pack
                .entry((item.assessment_pack_id, item.pack_version))
                .or_default()
                .push(diff.clone());
        }
    }

    // Only expose packs whose published question sets are genuinely populated and gradable.
    let pack_rows: Vec<PackSummary> = packs
        .into_iter()
        .filter_map(|p| {
            let diffs = difficulties_by_pack.get(&(p.id, p.published_version))?;
            if diffs.is_empty() {
                return None;
            }
            let duration_minutes = (p.duration_sec / 60).max(1);
            let description = if p.slug == "foundation-30" {
                "Evaluasi 3 soal fungsi logika dan 1 soal debugging secara mandiri tanpa hint atau editorial."
                    .to_owned()
            } else {
                p.description
            };

            Some(PackSummary {
                id: p.id,
                slug: p.slug,
                title: p.title,
                role_label: clean_role_label(&p.role_label),
                description,
                duration_minutes,
                question_count: diffs.len(),
                difficulty_label: summarize_difficulties(diffs),
                language: "JavaScript".to_owned(),
                rules: p.rules,
            })
        })
        .collect();

    let sessions = AssessmentSession::query()
        .filter(AssessmentSession::user_id.eq(user.id))
        .order_by(AssessmentSession::created_at.desc())
        .limit(20)
        .get()
        .await?;

    let mut active_session_id: Option<u64> = None;
    let mut history: Vec<SessionHistoryRow> = Vec::new();

    for mut session in sessions {
        if session.status == "active" && session.deadline_at <= now_ts {
            session = finalize_session(session.id).await?;
        }
        if session.status == "active" && active_session_id.is_none() {
            active_session_id = Some(session.id);
        }

        history.push(SessionHistoryRow {
            id: session.id,
            pack_title: pack_title_by_id
                .get(&session.assessment_pack_id)
                .cloned()
                .unwrap_or_else(|| "Assessment".to_owned()),
            status: session.status,
            score_percent: session.score_percent,
            started_label: format_relative_time_id(session.started_at, now_ts),
            finished_label: session.finished_at.map(|ts| format_relative_time_id(ts, now_ts)),
        });
    }

    Ok(inertia::render(
        "Assessments/Index",
        props! {
            packs => pack_rows,
            activeSessionId => active_session_id,
            sessions => history,
        },
    ))
}

pub async fn start_session(
    Authenticated(user): Authenticated<User>,
    Params(pack_id): Params<u64>,
) -> laravel::Result<Redirect> {
    let now = laravel::now();
    let now_ts = now.timestamp();

    // Enforce max 1 active session per user (idempotent redirect if one already exists).
    let existing_active = AssessmentSession::query()
        .filter(AssessmentSession::user_id.eq(user.id) & AssessmentSession::status.eq("active"))
        .first()
        .await?;

    if let Some(active) = existing_active {
        if active.deadline_at <= now_ts {
            let _ = finalize_session(active.id).await?;
        } else {
            return Ok(redirect!(show_session, active.id));
        }
    }

    // Prevent starting a new timed assessment when the isolated execution service is offline.
    if !laravel::config().section::<Judge0>().is_configured() {
        return Ok(Redirect::back().with(
            "status",
            "Simulasi berbatas waktu belum dapat dimulai karena layanan eksekusi kode sedang tidak tersedia.",
        ));
    }

    let pack = AssessmentPack::query()
        .filter(AssessmentPack::id.eq(pack_id) & AssessmentPack::active.eq(true))
        .first_or_fail()
        .await?;

    let items = AssessmentPackItem::query()
        .filter(
            AssessmentPackItem::assessment_pack_id.eq(pack.id)
                & AssessmentPackItem::pack_version.eq(pack.published_version),
        )
        .order_by(AssessmentPackItem::display_order)
        .get()
        .await?;

    if items.is_empty() {
        return Err(laravel::abort_with(422, "Paket assessment belum memiliki soal."));
    }

    let deadline = now.plus(pack.duration_sec.seconds()).timestamp();
    let session = create!(AssessmentSession {
        user_id: user.id,
        assessment_pack_id: pack.id,
        pack_version: pack.published_version,
        started_at: now_ts,
        deadline_at: deadline,
        status: "active",
    })
    .await?;

    for item in items {
        let starter = LanguageTemplate::query()
            .filter(
                LanguageTemplate::challenge_version_id.eq(item.challenge_version_id)
                    & LanguageTemplate::language.eq("javascript"),
            )
            .value(LanguageTemplate::starter_code)
            .await?
            .unwrap_or_default();

        create!(AssessmentAnswer {
            assessment_session_id: session.id,
            challenge_version_id: item.challenge_version_id,
            language: "javascript",
            source: &starter,
            revision: 1,
        })
        .await?;
    }

    Ok(redirect!(show_session, session.id))
}

pub async fn show_session(
    Authenticated(user): Authenticated<User>,
    Params(session_id): Params<u64>,
) -> laravel::Result<Response> {
    let mut session = AssessmentSession::query()
        .filter(AssessmentSession::id.eq(session_id) & AssessmentSession::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    let now_ts = laravel::now().timestamp();
    if session.status == "active" && session.deadline_at <= now_ts {
        session = finalize_session(session.id).await?;
    }

    if session.status != "active" {
        return Ok(redirect!(show_results, session.id).into_response());
    }

    let pack = AssessmentPack::find_or_fail(session.assessment_pack_id).await?;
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
    let answer_map: HashMap<u64, AssessmentAnswer> = answers.into_iter().map(|a| (a.challenge_version_id, a)).collect();

    let topics = Topic::all().await?;
    let topic_by_id: HashMap<u64, String> = topics.into_iter().map(|t| (t.id, t.name)).collect();
    let ct_rows = ChallengeTopic::all().await?;
    let mut topic_by_version: HashMap<u64, String> = HashMap::new();
    for ct in ct_rows {
        if let Some(name) = topic_by_id.get(&ct.topic_id) {
            topic_by_version
                .entry(ct.challenge_version_id)
                .or_insert_with(|| name.clone());
        }
    }

    let mut questions = Vec::new();
    for item in items {
        let Some(version) = ChallengeVersion::find(item.challenge_version_id).await? else {
            continue;
        };
        let slug = Challenge::find(version.challenge_id)
            .await?
            .map(|c| c.slug)
            .unwrap_or_default();
        let template = LanguageTemplate::query()
            .filter(LanguageTemplate::challenge_version_id.eq(version.id) & LanguageTemplate::language.eq("javascript"))
            .first()
            .await?;

        let public_tests: Vec<Value> = TestCase::query()
            .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::visibility.eq("public"))
            .order_by(TestCase::display_order)
            .get()
            .await?
            .into_iter()
            .map(|tc| {
                json!({
                    "order": tc.display_order,
                    "input_json": tc.input_json,
                    "expected_json": tc.expected_json,
                    "category": tc.category,
                })
            })
            .collect();

        let answer = answer_map.get(&version.id);
        let starter = template.as_ref().map(|t| t.starter_code.clone()).unwrap_or_default();

        questions.push(json!({
            "order": item.display_order,
            "versionId": version.id,
            "slug": slug,
            "title": version.title,
            "topic": topic_by_version.get(&version.id).cloned().unwrap_or_else(|| "Umum".to_owned()),
            "difficulty": version.difficulty,
            "points": item.points,
            "statement": version.statement,
            "constraints": version.constraints,
            "examples": version.examples,
            "functionSignature": version.function_signature,
            "filename": template.as_ref().map(|t| t.filename.clone()).unwrap_or_else(|| "solution.js".to_owned()),
            "starterCode": starter,
            "publicTests": public_tests,
            "answer": {
                "source": answer.map(|a| a.source.clone()).unwrap_or_default(),
                "revision": answer.map(|a| a.revision).unwrap_or(1),
                "markedForReview": answer.map(|a| a.marked_for_review).unwrap_or(false),
                "submittedCount": answer.map(|a| a.submitted_count).unwrap_or(0),
            }
        }));
    }

    let remaining_sec = (session.deadline_at.as_second() - now_ts.as_second()).max(0);

    Ok(inertia::render(
        "Assessments/Session",
        props! {
            session => json!({
                "id": session.id,
                "packTitle": pack.title,
                "roleLabel": clean_role_label(&pack.role_label),
                "status": session.status,
                "startedAt": session.started_at.to_string(),
                "deadlineAt": session.deadline_at.to_string(),
                "serverNow": now_ts.to_string(),
                "remainingSeconds": remaining_sec,
            }),
            questions => questions,
        },
    )
    .into_response())
}

pub async fn save_answer(
    Authenticated(user): Authenticated<User>,
    Params((session_id, version_id)): Params<(u64, u64)>,
    Valid(input): Valid<SaveAssessmentAnswerInput>,
) -> laravel::Result<Response> {
    let session = AssessmentSession::query()
        .filter(AssessmentSession::id.eq(session_id) & AssessmentSession::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    let now_ts = laravel::now().timestamp();
    if session.status != "active" || session.deadline_at <= now_ts {
        return Ok((
            StatusCode::CONFLICT,
            Json(json!({
                "code": "assessment_closed",
                "message": "Batas waktu sesi assessment telah berakhir. Perubahan tidak lagi diterima.",
            })),
        )
            .into_response());
    }

    let mut answer = AssessmentAnswer::query()
        .filter(
            AssessmentAnswer::assessment_session_id.eq(session.id)
                & AssessmentAnswer::challenge_version_id.eq(version_id),
        )
        .first_or_fail()
        .await?;

    if let Some(expected) = input.expected_revision
        && answer.revision != expected
    {
        return Ok((
            StatusCode::CONFLICT,
            Json(json!({
                "code": "draft_conflict",
                "message": "Jawaban diubah dari tab lain.",
                "latestRevision": answer.revision,
                "latestSource": answer.source,
            })),
        )
            .into_response());
    }

    let next_revision = answer.revision + 1;
    update!(answer {
        source: &input.source,
        revision: next_revision,
        marked_for_review: input.marked_for_review,
    })
    .await?;

    Ok(Json(json!({
        "revision": answer.revision,
        "markedForReview": answer.marked_for_review,
        "updatedAt": answer.updated_at.to_string(),
    }))
    .into_response())
}

pub async fn submit_answer(
    Authenticated(user): Authenticated<User>,
    Params((session_id, version_id)): Params<(u64, u64)>,
    Valid(input): Valid<SubmitAssessmentAnswerInput>,
) -> laravel::Result<Response> {
    let session = AssessmentSession::query()
        .filter(AssessmentSession::id.eq(session_id) & AssessmentSession::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    let now_ts = laravel::now().timestamp();
    if session.status != "active" || session.deadline_at <= now_ts {
        return Ok((
            StatusCode::CONFLICT,
            Json(json!({
                "code": "assessment_closed",
                "message": "Batas waktu sesi assessment telah berakhir. Pengumpulan baru ditutup.",
            })),
        )
            .into_response());
    }

    let mut answer = AssessmentAnswer::query()
        .filter(
            AssessmentAnswer::assessment_session_id.eq(session.id)
                & AssessmentAnswer::challenge_version_id.eq(version_id),
        )
        .first_or_fail()
        .await?;

    if let Some(ref key) = input.idempotency_key {
        let existing = Submission::query()
            .filter(Submission::user_id.eq(user.id) & Submission::idempotency_key.eq(key.as_str()))
            .first()
            .await?;
        if let Some(existing) = existing {
            return Ok((
                StatusCode::ACCEPTED,
                Json(json!({
                    "submissionId": existing.id,
                    "status": existing.status,
                    "mode": existing.mode,
                })),
            )
                .into_response());
        }
    }

    let next_rev = answer.revision + 1;
    let next_submitted = if input.mode == "submit" {
        answer.submitted_count + 1
    } else {
        answer.submitted_count
    };
    update!(answer {
        source: &input.source,
        revision: next_rev,
        submitted_count: next_submitted,
    })
    .await?;

    let submission = create!(Submission {
        user_id: user.id,
        challenge_version_id: version_id,
        assessment_session_id: Some(session.id),
        language: "javascript",
        source: &input.source,
        mode: &input.mode,
        status: "queued",
        idempotency_key: input.idempotency_key.clone(),
        admitted_at: Some(now_ts),
    })
    .await?;

    ExecuteSubmission {
        submission_id: submission.id,
    }
    .dispatch()
    .await?;

    let refreshed = Submission::find(submission.id).await?.unwrap_or(submission);

    Ok((
        StatusCode::ACCEPTED,
        Json(json!({
            "submissionId": refreshed.id,
            "status": refreshed.status,
            "mode": refreshed.mode,
            "submittedCount": answer.submitted_count,
        })),
    )
        .into_response())
}

pub async fn finish_session(
    Authenticated(user): Authenticated<User>,
    Params(session_id): Params<u64>,
) -> laravel::Result<Json<Value>> {
    let session = AssessmentSession::query()
        .filter(AssessmentSession::id.eq(session_id) & AssessmentSession::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    let finalized = finalize_session(session.id).await?;

    Ok(Json(json!({
        "sessionId": finalized.id,
        "status": finalized.status,
        "scorePercent": finalized.score_percent,
        "redirectUrl": format!("/app/results/{}", finalized.id),
    })))
}

pub async fn show_results(
    Authenticated(user): Authenticated<User>,
    Params(session_id): Params<u64>,
) -> laravel::Result<Response> {
    let mut session = AssessmentSession::query()
        .filter(AssessmentSession::id.eq(session_id) & AssessmentSession::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    let now_ts = laravel::now().timestamp();
    if (session.status == "active" && session.deadline_at <= now_ts) || session.status == "finalizing" {
        session = finalize_session(session.id).await?;
    }

    if session.status == "active" {
        return Ok(redirect!(show_session, session.id).into_response());
    }

    let pack = AssessmentPack::find_or_fail(session.assessment_pack_id).await?;

    Ok(inertia::render(
        "Assessments/Results",
        props! {
            session => json!({
                "id": session.id,
                "packTitle": pack.title,
                "roleLabel": clean_role_label(&pack.role_label),
                "status": session.status,
                "scorePercent": session.score_percent,
                "startedAt": session.started_at.to_string(),
                "finishedAt": session.finished_at.map(|ts| ts.to_string()),
                "startedLabel": format_relative_time_id(session.started_at, now_ts),
                "finishedLabel": session.finished_at.map(|ts| format_relative_time_id(ts, now_ts)),
                "summary": session.result_summary.unwrap_or_else(|| json!({})),
            }),
        },
    )
    .into_response())
}
