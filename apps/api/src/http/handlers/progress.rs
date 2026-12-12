use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    ChallengeTopic, ChallengeVersion, ReviewItem, Submission, Topic, User, UserChallengeProgress,
};

#[derive(Serialize)]
struct TopicEvidenceRow {
    slug: String,
    name: String,
    total_challenges: usize,
    attempted: usize,
    independent_solved: usize,
    reviewed_count: usize,
    evidence_state: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let topics = Topic::query().order_by(Topic::display_order).get().await?;
    let published = ChallengeVersion::query()
        .filter(ChallengeVersion::status.eq("published"))
        .order_by(ChallengeVersion::challenge_id)
        .order_by(ChallengeVersion::version.desc())
        .get()
        .await?;

    let mut latest_by_challenge: HashMap<u64, ChallengeVersion> = HashMap::new();
    for version in published {
        latest_by_challenge
            .entry(version.challenge_id)
            .or_insert(version);
    }

    let version_by_id: HashMap<u64, ChallengeVersion> = latest_by_challenge
        .values()
        .map(|v| (v.id, v.clone()))
        .collect();

    let challenge_topics = ChallengeTopic::all().await?;
    let mut versions_by_topic: HashMap<u64, Vec<u64>> = HashMap::new();
    for ct in challenge_topics {
        if version_by_id.contains_key(&ct.challenge_version_id) {
            versions_by_topic
                .entry(ct.topic_id)
                .or_default()
                .push(ct.challenge_version_id);
        }
    }

    let progress_rows = UserChallengeProgress::query()
        .filter(UserChallengeProgress::user_id.eq(user.id))
        .get()
        .await?;
    let progress_by_challenge: HashMap<u64, UserChallengeProgress> = progress_rows
        .iter()
        .map(|p| (p.challenge_id, p.clone()))
        .collect();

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

    let unique_solved = progress_rows
        .iter()
        .filter(|p| p.first_accepted_at.is_some())
        .count();
    let independent_first_solves = progress_rows
        .iter()
        .filter(|p| p.first_accepted_at.is_some() && p.independent_first_solve)
        .count();
    let successful_reviews: i32 = review_rows.iter().map(|r| r.review_count).sum();

    let topic_evidence: Vec<TopicEvidenceRow> = topics
        .into_iter()
        .map(|topic| {
            let vids = versions_by_topic.get(&topic.id).cloned().unwrap_or_default();
            let total_challenges = vids.len();
            let mut attempted = 0usize;
            let mut independent_solved = 0usize;
            let mut reviewed_count = 0usize;

            for vid in vids {
                let Some(version) = version_by_id.get(&vid) else {
                    continue;
                };
                if let Some(p) = progress_by_challenge.get(&version.challenge_id) {
                    attempted += 1;
                    if p.first_accepted_at.is_some() && p.independent_first_solve {
                        independent_solved += 1;
                    }
                }
                if review_count_by_version.get(&vid).copied().unwrap_or(0) >= 1 {
                    reviewed_count += 1;
                }
            }

            let evidence_state = if attempted == 0 {
                "No evidence"
            } else if independent_solved >= 3 && reviewed_count >= 2 {
                "Reviewed"
            } else if independent_solved >= 3 {
                "Developing"
            } else {
                "Practicing"
            };

            TopicEvidenceRow {
                slug: topic.slug,
                name: topic.name,
                total_challenges,
                attempted,
                independent_solved,
                reviewed_count,
                evidence_state: evidence_state.to_owned(),
            }
        })
        .collect();

    Ok(inertia::render(
        "Progress/Index",
        props! {
            summary => serde_json::json!({
                "uniqueSolved": unique_solved,
                "independentFirstSolves": independent_first_solves,
                "successfulReviews": successful_reviews,
                "totalSubmissions": total_submissions,
                "dailyBudgetMinutes": user.daily_budget_minutes,
            }),
            topicEvidence => topic_evidence,
        },
    ))
}
