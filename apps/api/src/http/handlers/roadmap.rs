use std::collections::{HashMap, HashSet};

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Draft, ReviewItem, User, UserChallengeProgress};
use crate::services::curriculum::load_ordered_curriculum;

#[derive(Serialize)]
struct RoadmapChallenge {
    number: usize,
    slug: String,
    title: String,
    difficulty: String,
    estimated_minutes: i32,
    status: String,
    has_draft: bool,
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
    in_progress_count: usize,
    total_count: usize,
    next_slug: Option<String>,
    next_title: Option<String>,
    next_number: Option<usize>,
    challenges: Vec<RoadmapChallenge>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let curriculum = load_ordered_curriculum().await?;

    let progress_rows = UserChallengeProgress::query()
        .filter(UserChallengeProgress::user_id.eq(user.id))
        .get()
        .await?;
    let progress_by_challenge: HashMap<u64, UserChallengeProgress> =
        progress_rows.into_iter().map(|p| (p.challenge_id, p)).collect();

    let draft_rows = Draft::query()
        .filter(Draft::user_id.eq(user.id))
        .order_by(Draft::updated_at.desc())
        .get()
        .await?;
    let latest_draft_version_id = draft_rows.first().map(|d| d.challenge_version_id);
    let draft_version_ids: HashSet<u64> = draft_rows.into_iter().map(|d| d.challenge_version_id).collect();

    let reviewed_versions: HashSet<u64> = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(user.id) & ReviewItem::review_count.ge(1))
        .pluck(ReviewItem::challenge_version_id)
        .await?
        .into_iter()
        .collect();

    // Group canonical curriculum items by topic ID while strictly preserving persisted curriculum order.
    let mut items_by_topic: HashMap<u64, Vec<RoadmapChallenge>> = HashMap::new();
    let mut draft_chapter_slug: Option<String> = None;

    for entry in &curriculum.items {
        let progress = progress_by_challenge.get(&entry.challenge.id);
        let has_draft = draft_version_ids.contains(&entry.version.id);
        let solved = progress.is_some_and(|p| p.first_accepted_at.is_some());

        let status = if reviewed_versions.contains(&entry.version.id) {
            "reviewed"
        } else if solved {
            "solved"
        } else if progress.is_some() || has_draft {
            "in_progress"
        } else {
            "not_started"
        };

        if !solved && latest_draft_version_id == Some(entry.version.id) {
            draft_chapter_slug = Some(entry.topic.slug.clone());
        }

        items_by_topic
            .entry(entry.topic.id)
            .or_default()
            .push(RoadmapChallenge {
                number: entry.number,
                slug: entry.challenge.slug.clone(),
                title: entry.version.title.clone(),
                difficulty: entry.version.difficulty.clone(),
                estimated_minutes: entry.version.estimated_minutes,
                status: status.to_owned(),
                has_draft,
                solved,
            });
    }

    let mut chapters: Vec<RoadmapChapter> = Vec::with_capacity(curriculum.topics.len());
    let mut total_challenges = 0usize;
    let mut completed_challenges = 0usize;
    let mut in_progress_challenges = 0usize;
    let mut completed_chapters = 0usize;

    for topic in curriculum.topics {
        let chapter_challenges = items_by_topic.remove(&topic.id).unwrap_or_default();
        let total_count = chapter_challenges.len();
        let completed_count = chapter_challenges.iter().filter(|c| c.solved).count();
        let in_progress_count = chapter_challenges.iter().filter(|c| c.status == "in_progress").count();

        total_challenges += total_count;
        completed_challenges += completed_count;
        in_progress_challenges += in_progress_count;
        if total_count > 0 && completed_count == total_count {
            completed_chapters += 1;
        }

        let next_challenge = chapter_challenges.iter().find(|c| !c.solved);

        chapters.push(RoadmapChapter {
            number: topic.display_order,
            slug: topic.slug,
            name: topic.name,
            description: topic.description,
            prerequisites: topic.prerequisite_names,
            completed_count,
            in_progress_count,
            total_count,
            next_slug: next_challenge.map(|c| c.slug.clone()),
            next_title: next_challenge.map(|c| c.title.clone()),
            next_number: next_challenge.map(|c| c.number),
            challenges: chapter_challenges,
        });
    }

    let current_chapter_slug = draft_chapter_slug
        .or_else(|| {
            chapters
                .iter()
                .find(|ch| ch.total_count > 0 && ch.completed_count < ch.total_count)
                .map(|ch| ch.slug.clone())
        })
        .or_else(|| chapters.first().map(|ch| ch.slug.clone()))
        .unwrap_or_default();

    let total_chapters = chapters.len();

    Ok(inertia::render(
        "Roadmap/Index",
        props! {
            chapters => chapters,
            currentChapterSlug => current_chapter_slug,
            summary => serde_json::json!({
                "totalChallenges": total_challenges,
                "completedChallenges": completed_challenges,
                "inProgressChallenges": in_progress_challenges,
                "completedChapters": completed_chapters,
                "totalChapters": total_chapters,
            }),
        },
    ))
}
