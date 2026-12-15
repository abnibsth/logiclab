use std::collections::{HashMap, HashSet};

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Draft, ReviewItem, Submission, User, UserChallengeProgress};
use crate::services::curriculum::{format_relative_time_id, load_ordered_curriculum};

#[derive(Serialize)]
struct NextAction {
    number: usize,
    kind: String,
    slug: String,
    title: String,
    topic: String,
    difficulty: String,
    estimated_minutes: i32,
    function_signature: String,
    has_draft: bool,
    draft_updated_label: Option<String>,
    reason: String,
}

#[derive(Serialize)]
struct DueReviewRow {
    number: usize,
    slug: String,
    title: String,
    topic: String,
    difficulty: String,
    reason: String,
    last_result: String,
    interval_days: i32,
    due_label: String,
}

#[derive(Serialize)]
struct RecentAttemptRow {
    id: u64,
    number: usize,
    slug: String,
    title: String,
    topic: String,
    mode: String,
    status: String,
    passed_count: i32,
    total_count: i32,
    runtime_ms: Option<i32>,
    created_label: String,
}

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let curriculum = load_ordered_curriculum().await?;
    let now = laravel::now();
    let now_ts = now.timestamp();

    let progresses = UserChallengeProgress::query()
        .filter(UserChallengeProgress::user_id.eq(user.id))
        .get()
        .await?;
    let progress_by_challenge: HashMap<u64, UserChallengeProgress> =
        progresses.into_iter().map(|p| (p.challenge_id, p)).collect();

    let solved_challenge_ids: HashMap<u64, bool> = progress_by_challenge
        .iter()
        .filter(|(_, p)| p.first_accepted_at.is_some())
        .map(|(&cid, p)| (cid, p.independent_first_solve))
        .collect();

    let solved_count = solved_challenge_ids.len();
    let independent_count = solved_challenge_ids.values().filter(|&&ind| ind).count();

    let drafts = Draft::query()
        .filter(Draft::user_id.eq(user.id))
        .order_by(Draft::updated_at.desc())
        .get()
        .await?;
    let draft_by_version: HashMap<u64, &Draft> = drafts.iter().map(|d| (d.challenge_version_id, d)).collect();

    let mut active_draft_count = 0usize;
    let mut in_progress_count = 0usize;
    let mut estimated_by_challenge_id: HashMap<u64, i32> = HashMap::with_capacity(curriculum.items.len());
    for item in &curriculum.items {
        estimated_by_challenge_id.insert(item.challenge.id, item.version.estimated_minutes);
        if solved_challenge_ids.contains_key(&item.challenge.id) {
            continue;
        }
        let has_draft = draft_by_version.contains_key(&item.version.id);
        if has_draft {
            active_draft_count += 1;
        }
        if has_draft || progress_by_challenge.contains_key(&item.challenge.id) {
            in_progress_count += 1;
        }
    }

    // Real daily metrics anchored to the learner's local calendar day.
    let local_now = now
        .in_tz(&user.timezone)
        .or_else(|_| now.in_tz("Asia/Jakarta"))
        .unwrap_or_else(|_| now.clone());
    let start_of_today_ts = local_now.start_of_day().map(|dt| dt.timestamp()).unwrap_or(now_ts);
    let local_date_iso = local_now.format("%Y-%m-%d");

    let today_submissions = Submission::query()
        .filter(Submission::user_id.eq(user.id) & Submission::created_at.ge(start_of_today_ts))
        .get()
        .await?;
    let attempts_today_count = today_submissions.len();

    let mut completed_today_ids: HashSet<u64> = progress_by_challenge
        .iter()
        .filter(|(_, p)| p.first_accepted_at.is_some_and(|ts| ts >= start_of_today_ts))
        .map(|(&cid, _)| cid)
        .collect();

    for sub in &today_submissions {
        if sub.mode == "submit"
            && sub.status == "accepted"
            && let Some(version) = curriculum.version_by_id.get(&sub.challenge_version_id)
        {
            completed_today_ids.insert(version.challenge_id);
        }
    }

    let completed_today_count = completed_today_ids.len();
    let estimated_minutes_today: i32 = completed_today_ids
        .iter()
        .filter_map(|cid| estimated_by_challenge_id.get(cid))
        .copied()
        .sum();

    let due_items = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(user.id) & ReviewItem::due_at.le(now_ts))
        .order_by(ReviewItem::due_at)
        .limit(5)
        .get()
        .await?;

    let due_reviews: Vec<DueReviewRow> = due_items
        .iter()
        .filter_map(|item| {
            let version = curriculum.version_by_id.get(&item.challenge_version_id)?;
            let challenge = curriculum.challenge_by_id.get(&version.challenge_id)?;
            let topic = curriculum
                .topic_by_version_id
                .get(&version.id)
                .map(|t| t.name.clone())
                .unwrap_or_else(|| "Umum".to_owned());
            Some(DueReviewRow {
                number: curriculum
                    .number_by_challenge_id
                    .get(&challenge.id)
                    .copied()
                    .unwrap_or(0),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic,
                difficulty: version.difficulty.clone(),
                reason: item.reason.clone(),
                last_result: item.last_result.clone(),
                interval_days: item.interval_days,
                due_label: format_relative_time_id(item.due_at, now_ts),
            })
        })
        .collect();

    let mut next_action: Option<NextAction> = None;

    if let Some(first_due) = due_items.first()
        && let Some(version) = curriculum.version_by_id.get(&first_due.challenge_version_id)
        && let Some(challenge) = curriculum.challenge_by_id.get(&version.challenge_id)
    {
        let draft_opt = draft_by_version.get(&version.id).copied();
        next_action = Some(NextAction {
            number: curriculum
                .number_by_challenge_id
                .get(&challenge.id)
                .copied()
                .unwrap_or(0),
            kind: "review".to_owned(),
            slug: challenge.slug.clone(),
            title: version.title.clone(),
            topic: curriculum
                .topic_by_version_id
                .get(&version.id)
                .map(|t| t.name.clone())
                .unwrap_or_else(|| "Umum".to_owned()),
            difficulty: version.difficulty.clone(),
            estimated_minutes: version.estimated_minutes,
            function_signature: version.function_signature.clone(),
            has_draft: draft_opt.is_some(),
            draft_updated_label: draft_opt.map(|d| format_relative_time_id(d.updated_at, now_ts)),
            reason: format!("Jatuh tempo review: {}", first_due.reason),
        });
    }

    if next_action.is_none() {
        for draft in &drafts {
            let Some(version) = curriculum.version_by_id.get(&draft.challenge_version_id) else {
                continue;
            };
            let Some(challenge) = curriculum.challenge_by_id.get(&version.challenge_id) else {
                continue;
            };
            if solved_challenge_ids.contains_key(&challenge.id) {
                continue;
            }
            let updated_label = format_relative_time_id(draft.updated_at, now_ts);
            next_action = Some(NextAction {
                number: curriculum
                    .number_by_challenge_id
                    .get(&challenge.id)
                    .copied()
                    .unwrap_or(0),
                kind: "continue".to_owned(),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic: curriculum
                    .topic_by_version_id
                    .get(&version.id)
                    .map(|t| t.name.clone())
                    .unwrap_or_else(|| "Umum".to_owned()),
                difficulty: version.difficulty.clone(),
                estimated_minutes: version.estimated_minutes,
                function_signature: version.function_signature.clone(),
                has_draft: true,
                draft_updated_label: Some(updated_label.clone()),
                reason: format!("Lanjutkan draft terakhir ({updated_label})."),
            });
            break;
        }
    }

    if next_action.is_none() {
        for item in &curriculum.items {
            if solved_challenge_ids.contains_key(&item.challenge.id) {
                continue;
            }
            next_action = Some(NextAction {
                number: item.number,
                kind: "start".to_owned(),
                slug: item.challenge.slug.clone(),
                title: item.version.title.clone(),
                topic: item.topic.name.clone(),
                difficulty: item.version.difficulty.clone(),
                estimated_minutes: item.version.estimated_minutes,
                function_signature: item.version.function_signature.clone(),
                has_draft: false,
                draft_updated_label: None,
                reason: "Soal berikutnya sesuai urutan kurikulum kamu.".to_owned(),
            });
            break;
        }
    }

    let recent_submissions = Submission::query()
        .filter(Submission::user_id.eq(user.id))
        .order_by(Submission::created_at.desc())
        .limit(6)
        .get()
        .await?;

    let recent_attempts: Vec<RecentAttemptRow> = recent_submissions
        .into_iter()
        .filter_map(|sub| {
            let version = curriculum.version_by_id.get(&sub.challenge_version_id)?;
            let challenge = curriculum.challenge_by_id.get(&version.challenge_id)?;
            let topic = curriculum
                .topic_by_version_id
                .get(&version.id)
                .map(|t| t.name.clone())
                .unwrap_or_else(|| "Umum".to_owned());
            Some(RecentAttemptRow {
                id: sub.id,
                number: curriculum
                    .number_by_challenge_id
                    .get(&challenge.id)
                    .copied()
                    .unwrap_or(0),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic,
                mode: sub.mode,
                status: sub.status,
                passed_count: sub.passed_count,
                total_count: sub.total_count,
                runtime_ms: sub.runtime_ms,
                created_label: format_relative_time_id(sub.created_at, now_ts),
            })
        })
        .collect();

    Ok(inertia::render(
        "Today/Show",
        props! {
            needsOnboarding => user.onboarding_completed_at.is_none(),
            dailyBudgetMinutes => user.daily_budget_minutes,
            targetRole => user.target_role,
            timezone => user.timezone,
            localDateIso => local_date_iso,
            nextAction => next_action,
            dueReviews => due_reviews,
            recentAttempts => recent_attempts,
            dailyProgress => serde_json::json!({
                "budgetMinutes": user.daily_budget_minutes,
                "completedTodayCount": completed_today_count,
                "estimatedMinutesToday": estimated_minutes_today,
                "attemptsTodayCount": attempts_today_count,
                "activeDraftCount": active_draft_count,
            }),
            summary => serde_json::json!({
                "totalPublished": curriculum.items.len(),
                "uniqueSolved": solved_count,
                "independentSolved": independent_count,
                "inProgressCount": in_progress_count,
                "dueReviewCount": due_items.len(),
            }),
        },
    ))
}
