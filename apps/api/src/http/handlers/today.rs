use std::collections::{HashMap, HashSet};

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    Challenge, ChallengeTopic, ChallengeVersion, Draft, ReviewItem, Submission, Topic, User, UserChallengeProgress,
};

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
    let challenges = Challenge::query()
        .filter(Challenge::archived_at.is_null())
        .order_by(Challenge::id)
        .get()
        .await?;
    let challenge_by_id: HashMap<u64, Challenge> = challenges.into_iter().map(|c| (c.id, c)).collect();

    let published_versions = ChallengeVersion::query()
        .filter(ChallengeVersion::status.eq("published"))
        .order_by(ChallengeVersion::challenge_id)
        .order_by(ChallengeVersion::version.desc())
        .get()
        .await?;

    let mut latest_by_challenge: HashMap<u64, ChallengeVersion> = HashMap::new();
    let mut version_by_id: HashMap<u64, ChallengeVersion> = HashMap::new();
    for version in published_versions {
        version_by_id.insert(version.id, version.clone());
        latest_by_challenge.entry(version.challenge_id).or_insert(version);
    }

    let topics = Topic::query().order_by(Topic::display_order).get().await?;
    let topic_info_by_id: HashMap<u64, (String, i32)> = topics
        .into_iter()
        .map(|t| (t.id, (t.name, t.display_order)))
        .collect();

    let challenge_topics = ChallengeTopic::all().await?;
    let mut topic_by_version: HashMap<u64, (String, i32)> = HashMap::new();
    for ct in challenge_topics {
        if let Some(info) = topic_info_by_id.get(&ct.topic_id) {
            topic_by_version
                .entry(ct.challenge_version_id)
                .or_insert_with(|| info.clone());
        }
    }

    // Assign stable 1-based curriculum numbers consistent with /app/challenges.
    let mut ordered_curriculum: Vec<(u64, i32, u8)> = latest_by_challenge
        .values()
        .filter(|v| challenge_by_id.contains_key(&v.challenge_id))
        .map(|v| {
            let topic_order = topic_by_version.get(&v.id).map_or(999, |(_, order)| *order);
            (v.challenge_id, topic_order, difficulty_rank(&v.difficulty))
        })
        .collect();
    ordered_curriculum.sort_by_key(|(challenge_id, topic_order, diff)| (*topic_order, *diff, *challenge_id));

    let number_by_challenge_id: HashMap<u64, usize> = ordered_curriculum
        .iter()
        .enumerate()
        .map(|(idx, (challenge_id, _, _))| (*challenge_id, idx + 1))
        .collect();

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
    for (&challenge_id, version) in &latest_by_challenge {
        if !challenge_by_id.contains_key(&challenge_id) {
            continue;
        }
        if solved_challenge_ids.contains_key(&challenge_id) {
            continue;
        }
        let has_draft = draft_by_version.contains_key(&version.id);
        if has_draft {
            active_draft_count += 1;
        }
        if has_draft || progress_by_challenge.contains_key(&challenge_id) {
            in_progress_count += 1;
        }
    }

    // Real daily metrics anchored to the learner's local calendar day.
    let local_now = laravel::now()
        .in_tz(&user.timezone)
        .or_else(|_| laravel::now().in_tz("Asia/Jakarta"))
        .unwrap_or_else(|_| laravel::now());
    let start_of_today_ts = local_now
        .start_of_day()
        .map(|dt| dt.timestamp())
        .unwrap_or_else(|_| laravel::now().timestamp());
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
            && let Some(version) = version_by_id.get(&sub.challenge_version_id)
        {
            completed_today_ids.insert(version.challenge_id);
        }
    }

    let completed_today_count = completed_today_ids.len();
    let estimated_minutes_today: i32 = completed_today_ids
        .iter()
        .filter_map(|cid| latest_by_challenge.get(cid))
        .map(|v| v.estimated_minutes)
        .sum();

    let now_ts = laravel::now().timestamp();
    let due_items = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(user.id) & ReviewItem::due_at.le(now_ts))
        .order_by(ReviewItem::due_at)
        .limit(5)
        .get()
        .await?;

    let due_reviews: Vec<DueReviewRow> = due_items
        .iter()
        .filter_map(|item| {
            let version = version_by_id.get(&item.challenge_version_id)?;
            let challenge = challenge_by_id.get(&version.challenge_id)?;
            let topic = topic_by_version
                .get(&version.id)
                .map(|(name, _)| name.clone())
                .unwrap_or_else(|| "Umum".to_owned());
            Some(DueReviewRow {
                number: number_by_challenge_id.get(&challenge.id).copied().unwrap_or(0),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic,
                difficulty: version.difficulty.clone(),
                reason: item.reason.clone(),
                last_result: item.last_result.clone(),
                interval_days: item.interval_days,
                due_label: item.due_at.compact_for_humans(),
            })
        })
        .collect();

    let mut next_action: Option<NextAction> = None;

    if let Some(first_due) = due_items.first()
        && let Some(version) = version_by_id.get(&first_due.challenge_version_id)
        && let Some(challenge) = challenge_by_id.get(&version.challenge_id)
    {
        let draft_opt = draft_by_version.get(&version.id).copied();
        next_action = Some(NextAction {
            number: number_by_challenge_id.get(&challenge.id).copied().unwrap_or(0),
            kind: "review".to_owned(),
            slug: challenge.slug.clone(),
            title: version.title.clone(),
            topic: topic_by_version
                .get(&version.id)
                .map(|(name, _)| name.clone())
                .unwrap_or_else(|| "Umum".to_owned()),
            difficulty: version.difficulty.clone(),
            estimated_minutes: version.estimated_minutes,
            function_signature: version.function_signature.clone(),
            has_draft: draft_opt.is_some(),
            draft_updated_label: draft_opt.map(|d| d.updated_at.compact_for_humans()),
            reason: format!("Jatuh tempo review: {}", first_due.reason),
        });
    }

    if next_action.is_none() {
        for draft in &drafts {
            let Some(version) = version_by_id.get(&draft.challenge_version_id) else {
                continue;
            };
            let Some(challenge) = challenge_by_id.get(&version.challenge_id) else {
                continue;
            };
            if solved_challenge_ids.contains_key(&challenge.id) {
                continue;
            }
            next_action = Some(NextAction {
                number: number_by_challenge_id.get(&challenge.id).copied().unwrap_or(0),
                kind: "continue".to_owned(),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic: topic_by_version
                    .get(&version.id)
                    .map(|(name, _)| name.clone())
                    .unwrap_or_else(|| "Umum".to_owned()),
                difficulty: version.difficulty.clone(),
                estimated_minutes: version.estimated_minutes,
                function_signature: version.function_signature.clone(),
                has_draft: true,
                draft_updated_label: Some(draft.updated_at.compact_for_humans()),
                reason: format!("Lanjutkan draft terakhir ({})", draft.updated_at.compact_for_humans()),
            });
            break;
        }
    }

    if next_action.is_none() {
        for (challenge_id, _, _) in &ordered_curriculum {
            if solved_challenge_ids.contains_key(challenge_id) {
                continue;
            }
            let Some(challenge) = challenge_by_id.get(challenge_id) else {
                continue;
            };
            let Some(version) = latest_by_challenge.get(challenge_id) else {
                continue;
            };
            next_action = Some(NextAction {
                number: number_by_challenge_id.get(challenge_id).copied().unwrap_or(0),
                kind: "start".to_owned(),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic: topic_by_version
                    .get(&version.id)
                    .map(|(name, _)| name.clone())
                    .unwrap_or_else(|| "Umum".to_owned()),
                difficulty: version.difficulty.clone(),
                estimated_minutes: version.estimated_minutes,
                function_signature: version.function_signature.clone(),
                has_draft: false,
                draft_updated_label: None,
                reason: "Soal berikutnya yang disarankan di jalur belajar kamu.".to_owned(),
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
            let version = version_by_id.get(&sub.challenge_version_id)?;
            let challenge = challenge_by_id.get(&version.challenge_id)?;
            let topic = topic_by_version
                .get(&version.id)
                .map(|(name, _)| name.clone())
                .unwrap_or_else(|| "Umum".to_owned());
            Some(RecentAttemptRow {
                id: sub.id,
                number: number_by_challenge_id.get(&challenge.id).copied().unwrap_or(0),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic,
                mode: sub.mode,
                status: sub.status,
                passed_count: sub.passed_count,
                total_count: sub.total_count,
                runtime_ms: sub.runtime_ms,
                created_label: sub.created_at.compact_for_humans(),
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
                "totalPublished": latest_by_challenge.len(),
                "uniqueSolved": solved_count,
                "independentSolved": independent_count,
                "inProgressCount": in_progress_count,
                "dueReviewCount": due_items.len(),
            }),
        },
    ))
}

fn difficulty_rank(difficulty: &str) -> u8 {
    match difficulty {
        "beginner" => 1,
        "easy" => 2,
        "medium" => 3,
        "hard" => 4,
        _ => 5,
    }
}
