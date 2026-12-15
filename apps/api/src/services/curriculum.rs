use std::collections::HashMap;

use laravel::time::Timestamp;
use serde_json::Value;

use crate::models::{Challenge, ChallengeTopic, ChallengeVersion, Topic};

#[derive(Clone)]
pub struct CanonicalTopic {
    pub id: u64,
    pub slug: String,
    pub name: String,
    pub description: String,
    pub display_order: i32,
    pub prerequisite_names: Vec<String>,
}

#[derive(Clone)]
pub struct CanonicalChallenge {
    pub number: usize,
    pub challenge: Challenge,
    pub version: ChallengeVersion,
    pub topic: CanonicalTopic,
}

pub struct OrderedCurriculum {
    pub topics: Vec<CanonicalTopic>,
    pub items: Vec<CanonicalChallenge>,
    pub number_by_challenge_id: HashMap<u64, usize>,
    pub challenge_by_id: HashMap<u64, Challenge>,
    pub version_by_id: HashMap<u64, ChallengeVersion>,
    pub topic_by_version_id: HashMap<u64, CanonicalTopic>,
}

/// Loads all published, non-archived challenges in one deterministic persisted curriculum order:
/// `topic.display_order` ascending, then `challenge.id` ascending.
/// Shared by Today recommendations, Challenge List, Roadmap, Review, and Progress so progression
/// never diverges or falls back to alphabetical ordering.
pub async fn load_ordered_curriculum() -> laravel::Result<OrderedCurriculum> {
    let raw_topics = Topic::query().order_by(Topic::display_order).get().await?;
    let topic_name_by_slug: HashMap<String, String> =
        raw_topics.iter().map(|t| (t.slug.clone(), t.name.clone())).collect();

    let mut topics = Vec::with_capacity(raw_topics.len());
    let mut topic_by_id: HashMap<u64, CanonicalTopic> = HashMap::with_capacity(raw_topics.len());
    for topic in raw_topics {
        let prerequisite_names: Vec<String> = topic
            .prerequisites
            .as_array()
            .map(|arr| {
                arr.iter()
                    .filter_map(Value::as_str)
                    .map(|slug| topic_name_by_slug.get(slug).cloned().unwrap_or_else(|| slug.to_owned()))
                    .collect()
            })
            .unwrap_or_default();

        let canonical = CanonicalTopic {
            id: topic.id,
            slug: topic.slug,
            name: topic.name,
            description: topic.description,
            display_order: topic.display_order,
            prerequisite_names,
        };
        topic_by_id.insert(canonical.id, canonical.clone());
        topics.push(canonical);
    }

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

    let challenge_topics = ChallengeTopic::all().await?;
    let mut topic_by_version_id: HashMap<u64, CanonicalTopic> = HashMap::new();
    for ct in challenge_topics {
        if let Some(topic) = topic_by_id.get(&ct.topic_id) {
            topic_by_version_id
                .entry(ct.challenge_version_id)
                .or_insert_with(|| topic.clone());
        }
    }

    let fallback_topic = CanonicalTopic {
        id: 0,
        slug: "general".to_owned(),
        name: "Umum".to_owned(),
        description: String::new(),
        display_order: 999,
        prerequisite_names: Vec::new(),
    };

    let mut items: Vec<CanonicalChallenge> = latest_by_challenge
        .into_values()
        .filter_map(|version| {
            let challenge = challenge_by_id.get(&version.challenge_id)?.clone();
            let topic = topic_by_version_id
                .get(&version.id)
                .cloned()
                .unwrap_or_else(|| fallback_topic.clone());
            Some(CanonicalChallenge {
                number: 0,
                challenge,
                version,
                topic,
            })
        })
        .collect();

    // Canonical persisted order: topic order first, then persisted challenge ID.
    items.sort_by_key(|item| (item.topic.display_order, item.challenge.id));

    let mut number_by_challenge_id = HashMap::with_capacity(items.len());
    for (idx, item) in items.iter_mut().enumerate() {
        let number = idx + 1;
        item.number = number;
        number_by_challenge_id.insert(item.challenge.id, number);
    }

    Ok(OrderedCurriculum {
        topics,
        items,
        number_by_challenge_id,
        challenge_by_id,
        version_by_id,
        topic_by_version_id,
    })
}

pub fn difficulty_rank(difficulty: &str) -> u8 {
    match difficulty {
        "beginner" => 1,
        "easy" => 2,
        "medium" => 3,
        "hard" => 4,
        _ => 5,
    }
}

/// Formats a timestamp relative to `now` in concise, consistent Indonesian.
pub fn format_relative_time_id(target: Timestamp, now: Timestamp) -> String {
    let diff = target.as_second() - now.as_second();

    if diff <= 0 {
        let elapsed = diff.unsigned_abs();
        if elapsed < 60 {
            "baru saja".to_owned()
        } else if elapsed < 3_600 {
            format!("{} mnt lalu", elapsed / 60)
        } else if elapsed < 86_400 {
            format!("{} jam lalu", elapsed / 3_600)
        } else if elapsed < 2_592_000 {
            format!("{} hari lalu", elapsed / 86_400)
        } else {
            format!("{} bln lalu", (elapsed / 2_592_000).max(1))
        }
    } else {
        let remaining = diff as u64;
        if remaining < 60 {
            "sebentar lagi".to_owned()
        } else if remaining < 3_600 {
            format!("dalam {} mnt", remaining / 60)
        } else if remaining < 86_400 {
            format!("dalam {} jam", remaining / 3_600)
        } else if remaining < 2_592_000 {
            format!("dalam {} hari", remaining / 86_400)
        } else {
            format!("dalam {} bln", (remaining / 2_592_000).max(1))
        }
    }
}
