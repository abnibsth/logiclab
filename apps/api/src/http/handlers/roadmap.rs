use std::collections::{HashMap, HashSet};

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    Challenge, ChallengeTopic, ChallengeVersion, Topic, User, UserChallengeProgress,
};

#[derive(Serialize)]
struct RoadmapChallenge {
    slug: String,
    title: String,
    difficulty: String,
    estimated_minutes: i32,
    solved: bool,
}

#[derive(Serialize)]
struct RoadmapChapter {
    number: i32,
    slug: String,
    name: String,
    description: String,
    prerequisites: Vec<String>,
    completed_count: usize,
    total_count: usize,
    next_slug: Option<String>,
    challenges: Vec<RoadmapChallenge>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let topics = Topic::query().order_by(Topic::display_order).get().await?;
    let topic_name_by_slug: HashMap<String, String> = topics
        .iter()
        .map(|t| (t.slug.clone(), t.name.clone()))
        .collect();

    let challenges = Challenge::query()
        .filter(Challenge::archived_at.is_null())
        .get()
        .await?;
    let challenge_by_id: HashMap<u64, Challenge> =
        challenges.into_iter().map(|c| (c.id, c)).collect();

    let versions = ChallengeVersion::query()
        .filter(ChallengeVersion::status.eq("published"))
        .order_by(ChallengeVersion::challenge_id)
        .order_by(ChallengeVersion::version.desc())
        .get()
        .await?;

    let mut latest_by_challenge: HashMap<u64, ChallengeVersion> = HashMap::new();
    for v in versions {
        latest_by_challenge.entry(v.challenge_id).or_insert(v);
    }

    let version_by_id: HashMap<u64, ChallengeVersion> = latest_by_challenge
        .into_values()
        .map(|v| (v.id, v))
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

    let solved_ids: HashSet<u64> = UserChallengeProgress::query()
        .filter(
            UserChallengeProgress::user_id.eq(user.id)
                & UserChallengeProgress::first_accepted_at.is_not_null(),
        )
        .pluck(UserChallengeProgress::challenge_id)
        .await?
        .into_iter()
        .collect();

    let chapters: Vec<RoadmapChapter> = topics
        .into_iter()
        .map(|topic| {
            let prereqs: Vec<String> = topic
                .prerequisites
                .as_array()
                .map(|arr| {
                    arr.iter()
                        .filter_map(|v| v.as_str())
                        .map(|slug| {
                            topic_name_by_slug
                                .get(slug)
                                .cloned()
                                .unwrap_or_else(|| slug.to_owned())
                        })
                        .collect()
                })
                .unwrap_or_default();

            let mut chapter_challenges: Vec<RoadmapChallenge> = versions_by_topic
                .get(&topic.id)
                .cloned()
                .unwrap_or_default()
                .into_iter()
                .filter_map(|vid| {
                    let version = version_by_id.get(&vid)?;
                    let challenge = challenge_by_id.get(&version.challenge_id)?;
                    Some(RoadmapChallenge {
                        slug: challenge.slug.clone(),
                        title: version.title.clone(),
                        difficulty: version.difficulty.clone(),
                        estimated_minutes: version.estimated_minutes,
                        solved: solved_ids.contains(&challenge.id),
                    })
                })
                .collect();

            chapter_challenges.sort_by(|a, b| a.title.cmp(&b.title));

            let completed_count = chapter_challenges.iter().filter(|c| c.solved).count();
            let total_count = chapter_challenges.len();
            let next_slug = chapter_challenges
                .iter()
                .find(|c| !c.solved)
                .map(|c| c.slug.clone());

            RoadmapChapter {
                number: topic.display_order,
                slug: topic.slug,
                name: topic.name,
                description: topic.description,
                prerequisites: prereqs,
                completed_count,
                total_count,
                next_slug,
                challenges: chapter_challenges,
            }
        })
        .collect();

    Ok(inertia::render("Roadmap/Index", props! { chapters }))
}
