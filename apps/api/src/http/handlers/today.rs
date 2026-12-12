use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    Challenge, ChallengeTopic, ChallengeVersion, Draft, ReviewItem, Submission, Topic, User,
    UserChallengeProgress,
};

#[derive(Serialize)]
struct NextAction {
    kind: String,
    slug: String,
    title: String,
    topic: String,
    difficulty: String,
    estimated_minutes: i32,
    reason: String,
}

#[derive(Serialize)]
struct DueReviewRow {
    slug: String,
    title: String,
    reason: String,
    last_result: String,
    interval_days: i32,
    due_label: String,
}

#[derive(Serialize)]
struct RecentAttemptRow {
    id: u64,
    slug: String,
    title: String,
    mode: String,
    status: String,
    passed_count: i32,
    total_count: i32,
    created_label: String,
}

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let challenges = Challenge::query()
        .filter(Challenge::archived_at.is_null())
        .get()
        .await?;
    let challenge_by_id: HashMap<u64, Challenge> =
        challenges.into_iter().map(|c| (c.id, c)).collect();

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
        latest_by_challenge
            .entry(version.challenge_id)
            .or_insert(version);
    }

    let topics = Topic::query().order_by(Topic::display_order).get().await?;
    let topic_by_id: HashMap<u64, String> = topics.into_iter().map(|t| (t.id, t.name)).collect();

    let challenge_topics = ChallengeTopic::all().await?;
    let mut topic_name_by_version: HashMap<u64, String> = HashMap::new();
    for ct in challenge_topics {
        if let Some(name) = topic_by_id.get(&ct.topic_id) {
            topic_name_by_version
                .entry(ct.challenge_version_id)
                .or_insert_with(|| name.clone());
        }
    }

    let progresses = UserChallengeProgress::query()
        .filter(UserChallengeProgress::user_id.eq(user.id))
        .get()
        .await?;
    let solved_challenge_ids: HashMap<u64, bool> = progresses
        .iter()
        .filter(|p| p.first_accepted_at.is_some())
        .map(|p| (p.challenge_id, p.independent_first_solve))
        .collect();

    let solved_count = solved_challenge_ids.len();
    let independent_count = solved_challenge_ids.values().filter(|&&ind| ind).count();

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
            Some(DueReviewRow {
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                reason: item.reason.clone(),
                last_result: item.last_result.clone(),
                interval_days: item.interval_days,
                due_label: item.due_at.compact_for_humans(),
            })
        })
        .collect();

    let latest_draft = Draft::query()
        .filter(Draft::user_id.eq(user.id))
        .order_by(Draft::updated_at.desc())
        .first()
        .await?;

    let mut next_action: Option<NextAction> = None;

    if let Some(first_due) = due_items.first()
        && let Some(version) = version_by_id.get(&first_due.challenge_version_id)
        && let Some(challenge) = challenge_by_id.get(&version.challenge_id)
    {
        next_action = Some(NextAction {
            kind: "review".to_owned(),
            slug: challenge.slug.clone(),
            title: version.title.clone(),
            topic: topic_name_by_version
                .get(&version.id)
                .cloned()
                .unwrap_or_else(|| "Umum".to_owned()),
            difficulty: version.difficulty.clone(),
            estimated_minutes: version.estimated_minutes,
            reason: format!("Jatuh tempo review: {}", first_due.reason),
        });
    }

    if next_action.is_none()
        && let Some(draft) = latest_draft
        && let Some(version) = version_by_id.get(&draft.challenge_version_id)
        && let Some(challenge) = challenge_by_id.get(&version.challenge_id)
        && !solved_challenge_ids.contains_key(&challenge.id)
    {
        next_action = Some(NextAction {
            kind: "continue".to_owned(),
            slug: challenge.slug.clone(),
            title: version.title.clone(),
            topic: topic_name_by_version
                .get(&version.id)
                .cloned()
                .unwrap_or_else(|| "Umum".to_owned()),
            difficulty: version.difficulty.clone(),
            estimated_minutes: version.estimated_minutes,
            reason: format!("Lanjutkan draft terakhir ({})", draft.updated_at.compact_for_humans()),
        });
    }

    if next_action.is_none() {
        let mut candidates: Vec<(&Challenge, &ChallengeVersion)> = latest_by_challenge
            .values()
            .filter_map(|v| {
                let c = challenge_by_id.get(&v.challenge_id)?;
                if solved_challenge_ids.contains_key(&c.id) {
                    return None;
                }
                Some((c, v))
            })
            .collect();

        candidates.sort_by_key(|(c, v)| (difficulty_rank(&v.difficulty), c.id));

        if let Some((challenge, version)) = candidates.first() {
            next_action = Some(NextAction {
                kind: "start".to_owned(),
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                topic: topic_name_by_version
                    .get(&version.id)
                    .cloned()
                    .unwrap_or_else(|| "Umum".to_owned()),
                difficulty: version.difficulty.clone(),
                estimated_minutes: version.estimated_minutes,
                reason: "Soal berikutnya yang disarankan di jalur kamu.".to_owned(),
            });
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
            Some(RecentAttemptRow {
                id: sub.id,
                slug: challenge.slug.clone(),
                title: version.title.clone(),
                mode: sub.mode,
                status: sub.status,
                passed_count: sub.passed_count,
                total_count: sub.total_count,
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
            nextAction => next_action,
            dueReviews => due_reviews,
            recentAttempts => recent_attempts,
            summary => serde_json::json!({
                "totalPublished": latest_by_challenge.len(),
                "uniqueSolved": solved_count,
                "independentSolved": independent_count,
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
