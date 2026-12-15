use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Note, ReviewItem, User};
use crate::services::curriculum::{format_relative_time_id, load_ordered_curriculum};

#[derive(Serialize)]
struct ReviewEntry {
    id: u64,
    number: usize,
    slug: String,
    title: String,
    topic: String,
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
    let curriculum = load_ordered_curriculum().await?;
    let now_ts = laravel::now().timestamp();

    let items = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(user.id))
        .order_by(ReviewItem::due_at)
        .get()
        .await?;

    let notes = Note::query().filter(Note::user_id.eq(user.id)).get().await?;
    let note_by_version: HashMap<u64, String> = notes
        .into_iter()
        .filter(|n| !n.content.trim().is_empty())
        .map(|n| (n.challenge_version_id, n.content))
        .collect();

    let mut due: Vec<ReviewEntry> = Vec::new();
    let mut upcoming: Vec<ReviewEntry> = Vec::new();
    let mut completed_review_count: i32 = 0;

    for item in items {
        completed_review_count += item.review_count;

        let Some(version) = curriculum.version_by_id.get(&item.challenge_version_id) else {
            continue;
        };
        let Some(challenge) = curriculum.challenge_by_id.get(&version.challenge_id) else {
            continue;
        };
        let topic = curriculum
            .topic_by_version_id
            .get(&version.id)
            .map(|t| t.name.clone())
            .unwrap_or_else(|| "Umum".to_owned());

        let is_due = item.due_at <= now_ts;
        let entry = ReviewEntry {
            id: item.id,
            number: curriculum
                .number_by_challenge_id
                .get(&challenge.id)
                .copied()
                .unwrap_or(0),
            slug: challenge.slug.clone(),
            title: version.title.clone(),
            topic,
            difficulty: version.difficulty.clone(),
            reason: item.reason,
            last_result: item.last_result,
            interval_days: item.interval_days,
            review_count: item.review_count,
            due_label: format_relative_time_id(item.due_at, now_ts),
            is_due,
            note: note_by_version.get(&version.id).cloned(),
        };

        if is_due {
            due.push(entry);
        } else {
            upcoming.push(entry);
        }
    }

    let due_count = due.len();
    let upcoming_count = upcoming.len();

    Ok(inertia::render(
        "Review/Index",
        props! {
            due => due,
            upcoming => upcoming,
            counts => serde_json::json!({
                "due": due_count,
                "upcoming": upcoming_count,
                "completedReviews": completed_review_count,
            }),
        },
    ))
}
