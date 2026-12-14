use std::collections::{HashMap, HashSet};

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;
use serde_json::Value;

use crate::models::{
    Challenge, ChallengeTopic, ChallengeVersion, Draft, LanguageTemplate, LearningEvent, Note,
    ReviewItem, Submission, TestCase, Topic, User, UserChallengeProgress,
};
use crate::services::assessment::is_version_locked_by_active_assessment;

#[laravel::query]
pub struct ChallengeFilters {
    #[default]
    pub q: String,
    pub topic: Option<String>,
    pub difficulty: Option<String>,
    pub status: Option<String>,
    pub sort: Option<String>,
}

#[derive(Serialize)]
struct ChallengeListItem {
    slug: String,
    title: String,
    topic_slug: String,
    topic_name: String,
    difficulty: String,
    kind: String,
    estimated_minutes: i32,
    status: String,
    bookmarked: bool,
}

#[derive(Serialize)]
struct TopicOption {
    slug: String,
    name: String,
}

#[derive(Serialize)]
struct PublicTestSummary {
    order: i32,
    input_json: String,
    expected_json: String,
    category: String,
}

#[derive(Serialize)]
struct WorkspaceSubmissionSummary {
    id: u64,
    mode: String,
    status: String,
    passed_count: i32,
    total_count: i32,
    runtime_ms: Option<i32>,
    created_label: String,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ChallengeFilters>,
) -> laravel::Result<Page> {
    let challenges = Challenge::query()
        .filter(Challenge::archived_at.is_null())
        .order_by(Challenge::id)
        .get()
        .await?;
    let challenge_by_id: HashMap<u64, Challenge> =
        challenges.into_iter().map(|c| (c.id, c)).collect();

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

    let topics = Topic::query().order_by(Topic::display_order).get().await?;
    let topic_options: Vec<TopicOption> = topics
        .iter()
        .map(|t| TopicOption {
            slug: t.slug.clone(),
            name: t.name.clone(),
        })
        .collect();
    let topic_by_id: HashMap<u64, (String, String)> = topics
        .into_iter()
        .map(|t| (t.id, (t.slug, t.name)))
        .collect();

    let challenge_topics = ChallengeTopic::all().await?;
    let mut topic_by_version: HashMap<u64, (String, String)> = HashMap::new();
    for ct in challenge_topics {
        if let Some(pair) = topic_by_id.get(&ct.topic_id) {
            topic_by_version
                .entry(ct.challenge_version_id)
                .or_insert_with(|| pair.clone());
        }
    }

    let progress_rows = UserChallengeProgress::query()
        .filter(UserChallengeProgress::user_id.eq(user.id))
        .get()
        .await?;
    let progress_by_challenge: HashMap<u64, UserChallengeProgress> = progress_rows
        .into_iter()
        .map(|p| (p.challenge_id, p))
        .collect();

    let reviewed_versions: HashSet<u64> = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(user.id) & ReviewItem::review_count.ge(1))
        .pluck(ReviewItem::challenge_version_id)
        .await?
        .into_iter()
        .collect();

    let bookmarked_versions: HashSet<u64> = Note::query()
        .filter(Note::user_id.eq(user.id) & Note::bookmarked.eq(true))
        .pluck(Note::challenge_version_id)
        .await?
        .into_iter()
        .collect();

    let query_lower = filters.q.trim().to_lowercase();

    let mut items: Vec<ChallengeListItem> = latest_by_challenge
        .into_values()
        .filter_map(|version| {
            let challenge = challenge_by_id.get(&version.challenge_id)?;
            let (topic_slug, topic_name) = topic_by_version
                .get(&version.id)
                .cloned()
                .unwrap_or_else(|| ("general".to_owned(), "Umum".to_owned()));

            let status = if reviewed_versions.contains(&version.id) {
                "reviewed"
            } else if let Some(progress) = progress_by_challenge.get(&challenge.id) {
                if progress.first_accepted_at.is_some() {
                    "solved"
                } else {
                    "attempted"
                }
            } else {
                "not_started"
            };

            if !query_lower.is_empty()
                && !version.title.to_lowercase().contains(&query_lower)
                && !topic_name.to_lowercase().contains(&query_lower)
                && !challenge.slug.to_lowercase().contains(&query_lower)
            {
                return None;
            }

            if let Some(ref topic_filter) = filters.topic
                && !topic_filter.is_empty()
                && &topic_slug != topic_filter
            {
                return None;
            }

            if let Some(ref diff_filter) = filters.difficulty
                && !diff_filter.is_empty()
                && &version.difficulty != diff_filter
            {
                return None;
            }

            if let Some(ref status_filter) = filters.status
                && !status_filter.is_empty()
                && status != status_filter
            {
                return None;
            }

            Some(ChallengeListItem {
                slug: challenge.slug.clone(),
                title: version.title,
                topic_slug,
                topic_name,
                difficulty: version.difficulty,
                kind: version.kind,
                estimated_minutes: version.estimated_minutes,
                status: status.to_owned(),
                bookmarked: bookmarked_versions.contains(&version.id),
            })
        })
        .collect();

    match filters.sort.as_deref() {
        Some("difficulty") => {
            items.sort_by(|a, b| {
                difficulty_order(&a.difficulty)
                    .cmp(&difficulty_order(&b.difficulty))
                    .then_with(|| a.title.cmp(&b.title))
            });
        }
        Some("time") => {
            items.sort_by(|a, b| {
                a.estimated_minutes
                    .cmp(&b.estimated_minutes)
                    .then_with(|| a.title.cmp(&b.title))
            });
        }
        _ => {
            items.sort_by(|a, b| {
                status_priority(&a.status)
                    .cmp(&status_priority(&b.status))
                    .then_with(|| difficulty_order(&a.difficulty).cmp(&difficulty_order(&b.difficulty)))
                    .then_with(|| a.title.cmp(&b.title))
            });
        }
    }

    let total_count = items.len();

    Ok(inertia::render(
        "Challenges/Index",
        props! {
            challenges => items,
            totalCount => total_count,
            topics => topic_options,
            filters => serde_json::json!({
                "q": filters.q,
                "topic": filters.topic.unwrap_or_default(),
                "difficulty": filters.difficulty.unwrap_or_default(),
                "status": filters.status.unwrap_or_default(),
                "sort": filters.sort.unwrap_or_else(|| "recommended".to_owned()),
            }),
        },
    ))
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    Params(slug): Params<String>,
) -> laravel::Result<Page> {
    let challenge = Challenge::query()
        .filter(Challenge::slug.eq(&slug) & Challenge::archived_at.is_null())
        .first_or_fail()
        .await?;

    let version = ChallengeVersion::query()
        .filter(
            ChallengeVersion::challenge_id.eq(challenge.id)
                & ChallengeVersion::status.eq("published"),
        )
        .order_by(ChallengeVersion::version.desc())
        .first_or_fail()
        .await?;

    let topic_ids = ChallengeTopic::query()
        .filter(ChallengeTopic::challenge_version_id.eq(version.id))
        .pluck(ChallengeTopic::topic_id)
        .await?;
    let topic_name = if let Some(first_topic_id) = topic_ids.first() {
        Topic::find(*first_topic_id)
            .await?
            .map(|t| t.name)
            .unwrap_or_else(|| "Umum".to_owned())
    } else {
        "Umum".to_owned()
    };

    let template = LanguageTemplate::query()
        .filter(
            LanguageTemplate::challenge_version_id.eq(version.id)
                & LanguageTemplate::language.eq("javascript"),
        )
        .first_or_fail()
        .await?;

    let public_cases = TestCase::query()
        .filter(
            TestCase::challenge_version_id.eq(version.id)
                & TestCase::visibility.eq("public"),
        )
        .order_by(TestCase::display_order)
        .get()
        .await?;

    let hidden_count = TestCase::query()
        .filter(
            TestCase::challenge_version_id.eq(version.id)
                & TestCase::visibility.eq("hidden"),
        )
        .count()
        .await?;

    let public_tests: Vec<PublicTestSummary> = public_cases
        .into_iter()
        .map(|case| PublicTestSummary {
            order: case.display_order,
            input_json: case.input_json,
            expected_json: case.expected_json,
            category: case.category,
        })
        .collect();

    let draft = Draft::query()
        .filter(
            Draft::user_id.eq(user.id)
                & Draft::challenge_version_id.eq(version.id)
                & Draft::language.eq("javascript"),
        )
        .first()
        .await?;

    let events = LearningEvent::query()
        .filter(
            LearningEvent::user_id.eq(user.id)
                & LearningEvent::challenge_version_id.eq(version.id),
        )
        .get()
        .await?;

    let unlocked_levels: HashSet<u64> = events
        .iter()
        .filter(|e| e.event_type == "hint_unlocked")
        .filter_map(|e| e.metadata.get("level").and_then(Value::as_u64))
        .collect();

    let editorial_revealed_event = events
        .iter()
        .any(|e| e.event_type == "editorial_revealed");

    let progress = UserChallengeProgress::query()
        .filter(
            UserChallengeProgress::user_id.eq(user.id)
                & UserChallengeProgress::challenge_id.eq(challenge.id),
        )
        .first()
        .await?;

    let is_solved = progress
        .as_ref()
        .is_some_and(|p| p.first_accepted_at.is_some());

    let locked_by_assessment = is_version_locked_by_active_assessment(user.id, version.id).await?;

    let all_hints = version.hint_levels.as_array().cloned().unwrap_or_default();
    let total_hints = if locked_by_assessment {
        0
    } else {
        all_hints.len()
    };
    let unlocked_hints: Vec<Value> = if locked_by_assessment {
        Vec::new()
    } else {
        all_hints
            .into_iter()
            .filter(|hint| {
                hint.get("level")
                    .and_then(Value::as_u64)
                    .is_some_and(|level| unlocked_levels.contains(&level))
            })
            .collect()
    };

    let visible_editorial = if !locked_by_assessment && (is_solved || editorial_revealed_event) {
        version.editorial.clone()
    } else {
        None
    };

    let note = Note::query()
        .filter(Note::user_id.eq(user.id) & Note::challenge_version_id.eq(version.id))
        .first()
        .await?;

    let submissions = Submission::query()
        .filter(
            Submission::user_id.eq(user.id)
                & Submission::challenge_version_id.eq(version.id),
        )
        .order_by(Submission::created_at.desc())
        .limit(15)
        .get()
        .await?;

    let submission_rows: Vec<WorkspaceSubmissionSummary> = submissions
        .into_iter()
        .map(|s| WorkspaceSubmissionSummary {
            id: s.id,
            mode: s.mode,
            status: s.status,
            passed_count: s.passed_count,
            total_count: s.total_count,
            runtime_ms: s.runtime_ms,
            created_label: s.created_at.compact_for_humans(),
        })
        .collect();

    Ok(inertia::render(
        "Challenges/Show",
        props! {
            challenge => serde_json::json!({
                "slug": challenge.slug,
                "versionId": version.id,
                "version": version.version,
                "title": version.title,
                "topic": topic_name,
                "difficulty": version.difficulty,
                "kind": version.kind,
                "estimatedMinutes": version.estimated_minutes,
                "statement": version.statement,
                "constraints": version.constraints,
                "examples": version.examples,
                "functionSignature": version.function_signature,
                "hiddenTestCount": hidden_count,
                "isSolved": is_solved,
            }),
            template => serde_json::json!({
                "language": template.language,
                "filename": template.filename,
                "starterCode": template.starter_code,
                "pinnedRuntime": template.pinned_runtime,
            }),
            publicTests => public_tests,
            draft => draft.map(|d| serde_json::json!({
                "source": d.source,
                "revision": d.revision,
                "updatedAt": d.updated_at.to_string(),
            })),
            hints => serde_json::json!({
                "total": total_hints,
                "unlocked": unlocked_hints,
            }),
            editorial => visible_editorial,
            note => note.map(|n| serde_json::json!({
                "content": n.content,
                "bookmarked": n.bookmarked,
                "updatedAt": n.updated_at.to_string(),
            })),
            submissions => submission_rows,
        },
    ))
}

fn difficulty_order(difficulty: &str) -> u8 {
    match difficulty {
        "beginner" => 1,
        "easy" => 2,
        "medium" => 3,
        "hard" => 4,
        _ => 5,
    }
}

fn status_priority(status: &str) -> u8 {
    match status {
        "attempted" => 1,
        "not_started" => 2,
        "solved" => 3,
        "reviewed" => 4,
        _ => 5,
    }
}
