use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Challenge, ChallengeVersion, Note, ReviewItem, User};

#[derive(Serialize)]
struct ReviewEntry {
    id: u64,
    slug: String,
    title: String,
    difficulty: String,
    reason: String,
    last_result: String,
    interval_days: i32,
    review_count: i32,
    due_label: String,
    is_due: bool,
    note: Option<String>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let items = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(user.id))
        .order_by(ReviewItem::due_at)
        .get()
        .await?;

    let versions = ChallengeVersion::all().await?;
    let version_by_id: HashMap<u64, ChallengeVersion> =
        versions.into_iter().map(|v| (v.id, v)).collect();

    let challenges = Challenge::all().await?;
    let challenge_by_id: HashMap<u64, Challenge> =
        challenges.into_iter().map(|c| (c.id, c)).collect();

    let notes = Note::query()
        .filter(Note::user_id.eq(user.id))
        .get()
        .await?;
    let note_by_version: HashMap<u64, String> = notes
        .into_iter()
        .filter(|n| !n.content.trim().is_empty())
        .map(|n| (n.challenge_version_id, n.content))
        .collect();

    let now_ts = laravel::now().timestamp();

    let mut due: Vec<ReviewEntry> = Vec::new();
    let mut upcoming: Vec<ReviewEntry> = Vec::new();

    for item in items {
        let Some(version) = version_by_id.get(&item.challenge_version_id) else {
            continue;
        };
        let Some(challenge) = challenge_by_id.get(&version.challenge_id) else {
            continue;
        };

        let is_due = item.due_at <= now_ts;
        let entry = ReviewEntry {
            id: item.id,
            slug: challenge.slug.clone(),
            title: version.title.clone(),
            difficulty: version.difficulty.clone(),
            reason: item.reason,
            last_result: item.last_result,
            interval_days: item.interval_days,
            review_count: item.review_count,
            due_label: item.due_at.compact_for_humans(),
            is_due,
            note: note_by_version.get(&version.id).cloned(),
        };

        if is_due {
            due.push(entry);
        } else {
            upcoming.push(entry);
        }
    }

    Ok(inertia::render("Review/Index", props! { due, upcoming }))
}
