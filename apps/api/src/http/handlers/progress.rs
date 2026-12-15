use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{ReviewItem, Submission, User, UserChallengeProgress};
use crate::services::curriculum::load_ordered_curriculum;

#[derive(Serialize)]
struct TopicEvidenceRow {
    number: i32,
    slug: String,
    name: String,
    total_challenges: usize,
    attempted: usize,
    solved_count: usize,
    independent_solved: usize,
    assisted_solved: usize,
    reviewed_count: usize,
    evidence_state: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let curriculum = load_ordered_curriculum().await?;

    let progress_rows = UserChallengeProgress::query()
        .filter(UserChallengeProgress::user_id.eq(user.id))
        .get()
        .await?;
    let progress_by_challenge: HashMap<u64, UserChallengeProgress> =
        progress_rows.iter().map(|p| (p.challenge_id, p.clone())).collect();

    let review_rows = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(user.id))
        .get()
        .await?;
    let review_count_by_version: HashMap<u64, i32> = review_rows
        .iter()
        .map(|r| (r.challenge_version_id, r.review_count))
        .collect();

    let total_submissions = Submission::query()
        .filter(Submission::user_id.eq(user.id) & Submission::mode.eq("submit"))
        .count()
        .await?;

    let unique_solved = progress_rows.iter().filter(|p| p.first_accepted_at.is_some()).count();
    let independent_first_solves = progress_rows
        .iter()
        .filter(|p| p.first_accepted_at.is_some() && p.independent_first_solve)
        .count();
    let assisted_solves = unique_solved.saturating_sub(independent_first_solves);
    let attempted_unfinished = progress_rows.iter().filter(|p| p.first_accepted_at.is_none()).count();
    let successful_reviews: i32 = review_rows.iter().map(|r| r.review_count).sum();

    let mut items_by_topic: HashMap<u64, Vec<(u64, u64)>> = HashMap::new();
    for entry in &curriculum.items {
        items_by_topic
            .entry(entry.topic.id)
            .or_default()
            .push((entry.challenge.id, entry.version.id));
    }

    let topic_evidence: Vec<TopicEvidenceRow> = curriculum
        .topics
        .into_iter()
        .map(|topic| {
            let pairs = items_by_topic.remove(&topic.id).unwrap_or_default();
            let total_challenges = pairs.len();
            let mut attempted = 0usize;
            let mut independent_solved = 0usize;
            let mut assisted_solved = 0usize;
            let mut reviewed_count = 0usize;

            for (challenge_id, version_id) in pairs {
                if let Some(p) = progress_by_challenge.get(&challenge_id) {
                    attempted += 1;
                    if p.first_accepted_at.is_some() {
                        if p.independent_first_solve {
                            independent_solved += 1;
                        } else {
                            assisted_solved += 1;
                        }
                    }
                }
                if review_count_by_version.get(&version_id).copied().unwrap_or(0) >= 1 {
                    reviewed_count += 1;
                }
            }

            let solved_count = independent_solved + assisted_solved;

            // Consistent Indonesian evidence-state labels (heuristics, never proficiency claims).
            let evidence_state = if attempted == 0 {
                "Belum ada bukti"
            } else if independent_solved >= 3 && reviewed_count >= 2 {
                "Terkonfirmasi ulang"
            } else if independent_solved >= 3 {
                "Berkembang"
            } else {
                "Mulai berlatih"
            };

            TopicEvidenceRow {
                number: topic.display_order,
                slug: topic.slug,
                name: topic.name,
                total_challenges,
                attempted,
                solved_count,
                independent_solved,
                assisted_solved,
                reviewed_count,
                evidence_state: evidence_state.to_owned(),
            }
        })
        .collect();

    Ok(inertia::render(
        "Progress/Index",
        props! {
            summary => serde_json::json!({
                "totalPublished": curriculum.items.len(),
                "uniqueSolved": unique_solved,
                "independentFirstSolves": independent_first_solves,
                "assistedSolves": assisted_solves,
                "attemptedUnfinished": attempted_unfinished,
                "successfulReviews": successful_reviews,
                "totalSubmissions": total_submissions,
                "dailyBudgetMinutes": user.daily_budget_minutes,
            }),
            topicEvidence => topic_evidence,
        },
    ))
}
