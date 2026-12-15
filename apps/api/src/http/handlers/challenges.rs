use std::collections::{HashMap, HashSet};

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;
use serde_json::Value;

use crate::models::{
    Challenge, ChallengeTopic, ChallengeVersion, Draft, LanguageTemplate, LearningEvent, Note, ReviewItem, Submission,
    TestCase, Topic, User, UserChallengeProgress,
};
use crate::services::assessment::is_version_locked_by_active_assessment;

const CHALLENGES_PER_PAGE: usize = 15;

#[laravel::query]
pub struct ChallengeFilters {
    #[default]
    pub q: String,
    pub topic: Option<String>,
    pub difficulty: Option<String>,
    pub status: Option<String>,
    pub sort: Option<String>,
    #[default = 1]
    #[validate(min_value(1))]
    pub page: u32,
}

#[derive(Serialize)]
struct ChallengeListItem {
    number: usize,
    slug: String,
    title: String,
    topic_slug: String,
    topic_name: String,
    topic_order: i32,
    topic_prerequisites: Vec<String>,
    difficulty: String,
    kind: String,
    estimated_minutes: i32,
    status: String,
    has_draft: bool,
    draft_updated_label: Option<String>,
    independent_solve: bool,
    bookmarked: bool,
}

#[derive(Serialize)]
struct TopicOption {
    slug: String,
    name: String,
    display_order: i32,
    prerequisites: Vec<String>,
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

struct TopicMeta {
    slug: String,
    name: String,
    display_order: i32,
    prerequisite_names: Vec<String>,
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
    let challenge_by_id: HashMap<u64, Challenge> = challenges.into_iter().map(|c| (c.id, c)).collect();

    let published = ChallengeVersion::query()
        .filter(ChallengeVersion::status.eq("published"))
        .order_by(ChallengeVersion::challenge_id)
        .order_by(ChallengeVersion::version.desc())
        .get()
        .await?;

    let mut latest_by_challenge: HashMap<u64, ChallengeVersion> = HashMap::new();
    for version in published {
        latest_by_challenge.entry(version.challenge_id).or_insert(version);
    }

    let topics = Topic::query().order_by(Topic::display_order).get().await?;
    let topic_name_by_slug: HashMap<String, String> = topics
        .iter()
        .map(|t| (t.slug.clone(), t.name.clone()))
        .collect();

    let mut topic_options: Vec<TopicOption> = Vec::with_capacity(topics.len());
    let mut topic_by_id: HashMap<u64, TopicMeta> = HashMap::with_capacity(topics.len());
    for topic in topics {
        let prerequisite_names: Vec<String> = topic
            .prerequisites
            .as_array()
            .map(|arr| {
                arr.iter()
                    .filter_map(Value::as_str)
                    .map(|slug| {
                        topic_name_by_slug
                            .get(slug)
                            .cloned()
                            .unwrap_or_else(|| slug.to_owned())
                    })
                    .collect()
            })
            .unwrap_or_default();

        topic_options.push(TopicOption {
            slug: topic.slug.clone(),
            name: topic.name.clone(),
            display_order: topic.display_order,
            prerequisites: prerequisite_names.clone(),
        });

        topic_by_id.insert(
            topic.id,
            TopicMeta {
                slug: topic.slug,
                name: topic.name,
                display_order: topic.display_order,
                prerequisite_names,
            },
        );
    }

    let challenge_topics = ChallengeTopic::all().await?;
    let mut topic_id_by_version: HashMap<u64, u64> = HashMap::new();
    for ct in challenge_topics {
        if topic_by_id.contains_key(&ct.topic_id) {
            topic_id_by_version.entry(ct.challenge_version_id).or_insert(ct.topic_id);
        }
    }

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
    let mut draft_by_version: HashMap<u64, Draft> = HashMap::new();
    for draft in draft_rows {
        draft_by_version.entry(draft.challenge_version_id).or_insert(draft);
    }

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

    // Build canonical list ordered by curriculum sequence (topic order -> difficulty -> challenge ID)
    // so challenge numbers remain stable regardless of active filters or sorting.
    let mut canonical: Vec<(u64, ChallengeListItem)> = latest_by_challenge
        .into_values()
        .filter_map(|version| {
            let challenge = challenge_by_id.get(&version.challenge_id)?;
            let topic_meta = topic_id_by_version
                .get(&version.id)
                .and_then(|tid| topic_by_id.get(tid));

            let (topic_slug, topic_name, topic_order, topic_prerequisites) = match topic_meta {
                Some(meta) => (
                    meta.slug.clone(),
                    meta.name.clone(),
                    meta.display_order,
                    meta.prerequisite_names.clone(),
                ),
                None => ("general".to_owned(), "Umum".to_owned(), 999, Vec::new()),
            };

            let progress = progress_by_challenge.get(&challenge.id);
            let draft = draft_by_version.get(&version.id);
            let has_draft = draft.is_some();
            let draft_updated_label = draft.map(|d| d.updated_at.compact_for_humans());

            let status = if reviewed_versions.contains(&version.id) {
                "reviewed"
            } else if progress.is_some_and(|p| p.first_accepted_at.is_some()) {
                "solved"
            } else if progress.is_some() || has_draft {
                "in_progress"
            } else {
                "not_started"
            };

            let independent_solve =
                progress.is_some_and(|p| p.first_accepted_at.is_some() && p.independent_first_solve);

            Some((
                challenge.id,
                ChallengeListItem {
                    number: 0,
                    slug: challenge.slug.clone(),
                    title: version.title,
                    topic_slug,
                    topic_name,
                    topic_order,
                    topic_prerequisites,
                    difficulty: version.difficulty,
                    kind: version.kind,
                    estimated_minutes: version.estimated_minutes,
                    status: status.to_owned(),
                    has_draft,
                    draft_updated_label,
                    independent_solve,
                    bookmarked: bookmarked_versions.contains(&version.id),
                },
            ))
        })
        .collect();

    canonical.sort_by(|(a_id, a), (b_id, b)| {
        a.topic_order
            .cmp(&b.topic_order)
            .then_with(|| difficulty_order(&a.difficulty).cmp(&difficulty_order(&b.difficulty)))
            .then_with(|| a_id.cmp(b_id))
    });

    let mut all_items: Vec<ChallengeListItem> = canonical
        .into_iter()
        .enumerate()
        .map(|(idx, (_, mut item))| {
            item.number = idx + 1;
            item
        })
        .collect();

    // Global progress summary across all published challenges (unfiltered).
    let total_published = all_items.len();
    let global_completed = all_items
        .iter()
        .filter(|item| item.status == "solved" || item.status == "reviewed")
        .count();
    let global_independent = all_items.iter().filter(|item| item.independent_solve).count();
    let global_in_progress = all_items.iter().filter(|item| item.status == "in_progress").count();
    let global_not_started = all_items.iter().filter(|item| item.status == "not_started").count();

    // Filter by search, topic, and difficulty first so status tab counts reflect current search/topic/difficulty.
    let query_lower = filters.q.trim().to_lowercase();
    let topic_filter = filters.topic.as_deref().unwrap_or("");
    let diff_filter = filters.difficulty.as_deref().unwrap_or("");

    all_items.retain(|item| {
        if !query_lower.is_empty() {
            let number_str = format!("{:02}", item.number);
            let matches_query = item.title.to_lowercase().contains(&query_lower)
                || item.topic_name.to_lowercase().contains(&query_lower)
                || item.slug.to_lowercase().contains(&query_lower)
                || number_str == query_lower
                || item.number.to_string() == query_lower;
            if !matches_query {
                return false;
            }
        }

        if !topic_filter.is_empty() && item.topic_slug != topic_filter {
            return false;
        }

        if !diff_filter.is_empty() && item.difficulty != diff_filter {
            return false;
        }

        true
    });

    let tab_all = all_items.len();
    let tab_not_started = all_items.iter().filter(|i| i.status == "not_started").count();
    let tab_in_progress = all_items.iter().filter(|i| i.status == "in_progress").count();
    let tab_completed = all_items
        .iter()
        .filter(|i| i.status == "solved" || i.status == "reviewed")
        .count();

    // Normalize status filter so legacy query values still work cleanly.
    let normalized_status = match filters.status.as_deref().unwrap_or("") {
        "attempted" | "in_progress" => "in_progress",
        "completed" => "completed",
        "solved" => "solved",
        "reviewed" => "reviewed",
        "not_started" => "not_started",
        _ => "",
    };

    if !normalized_status.is_empty() {
        all_items.retain(|item| match normalized_status {
            "completed" => item.status == "solved" || item.status == "reviewed",
            exact => item.status == exact,
        });
    }

    let sort_key = filters.sort.as_deref().unwrap_or("recommended");
    match sort_key {
        "difficulty" => {
            all_items.sort_by(|a, b| {
                difficulty_order(&a.difficulty)
                    .cmp(&difficulty_order(&b.difficulty))
                    .then_with(|| a.number.cmp(&b.number))
            });
        }
        "time" => {
            all_items.sort_by(|a, b| {
                a.estimated_minutes
                    .cmp(&b.estimated_minutes)
                    .then_with(|| a.number.cmp(&b.number))
            });
        }
        "status" => {
            all_items.sort_by(|a, b| {
                status_priority(&a.status)
                    .cmp(&status_priority(&b.status))
                    .then_with(|| a.number.cmp(&b.number))
            });
        }
        _ => {
            // Preserve canonical recommended curriculum order (prerequisites -> topic order -> difficulty -> ID).
            all_items.sort_by_key(|item| item.number);
        }
    }

    let total_filtered = all_items.len();
    let total_pages = total_filtered.div_ceil(CHALLENGES_PER_PAGE).max(1);
    let current_page = (filters.page as usize).clamp(1, total_pages);
    let start_idx = (current_page - 1) * CHALLENGES_PER_PAGE;
    let end_idx = (start_idx + CHALLENGES_PER_PAGE).min(total_filtered);
    let from = if total_filtered == 0 { 0 } else { start_idx + 1 };
    let to = end_idx;

    let paged_items: Vec<ChallengeListItem> = all_items
        .into_iter()
        .skip(start_idx)
        .take(CHALLENGES_PER_PAGE)
        .collect();

    Ok(inertia::render(
        "Challenges/Index",
        props! {
            challenges => paged_items,
            totalCount => total_filtered,
            topics => topic_options,
            tabCounts => serde_json::json!({
                "all": tab_all,
                "notStarted": tab_not_started,
                "inProgress": tab_in_progress,
                "completed": tab_completed,
            }),
            progressSummary => serde_json::json!({
                "totalPublished": total_published,
                "completedCount": global_completed,
                "independentCount": global_independent,
                "inProgressCount": global_in_progress,
                "notStartedCount": global_not_started,
            }),
            pagination => serde_json::json!({
                "currentPage": current_page,
                "totalPages": total_pages,
                "perPage": CHALLENGES_PER_PAGE,
                "totalFiltered": total_filtered,
                "from": from,
                "to": to,
            }),
            filters => serde_json::json!({
                "q": filters.q,
                "topic": topic_filter,
                "difficulty": diff_filter,
                "status": normalized_status,
                "sort": sort_key,
                "page": current_page,
            }),
        },
    ))
}

pub async fn show(Authenticated(user): Authenticated<User>, Params(slug): Params<String>) -> laravel::Result<Page> {
    let challenge = Challenge::query()
        .filter(Challenge::slug.eq(&slug) & Challenge::archived_at.is_null())
        .first_or_fail()
        .await?;

    let version = ChallengeVersion::query()
        .filter(ChallengeVersion::challenge_id.eq(challenge.id) & ChallengeVersion::status.eq("published"))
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
        .filter(LanguageTemplate::challenge_version_id.eq(version.id) & LanguageTemplate::language.eq("javascript"))
        .first_or_fail()
        .await?;

    let public_cases = TestCase::query()
        .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::visibility.eq("public"))
        .order_by(TestCase::display_order)
        .get()
        .await?;

    let hidden_count = TestCase::query()
        .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::visibility.eq("hidden"))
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
            Draft::user_id.eq(user.id) & Draft::challenge_version_id.eq(version.id) & Draft::language.eq("javascript"),
        )
        .first()
        .await?;

    let events = LearningEvent::query()
        .filter(LearningEvent::user_id.eq(user.id) & LearningEvent::challenge_version_id.eq(version.id))
        .get()
        .await?;

    let unlocked_levels: HashSet<u64> = events
        .iter()
        .filter(|e| e.event_type == "hint_unlocked")
        .filter_map(|e| e.metadata.get("level").and_then(Value::as_u64))
        .collect();

    let editorial_revealed_event = events.iter().any(|e| e.event_type == "editorial_revealed");

    let progress = UserChallengeProgress::query()
        .filter(UserChallengeProgress::user_id.eq(user.id) & UserChallengeProgress::challenge_id.eq(challenge.id))
        .first()
        .await?;

    let is_solved = progress.as_ref().is_some_and(|p| p.first_accepted_at.is_some());

    let locked_by_assessment = is_version_locked_by_active_assessment(user.id, version.id).await?;

    let all_hints = version.hint_levels.as_array().cloned().unwrap_or_default();
    let total_hints = if locked_by_assessment { 0 } else { all_hints.len() };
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
        .filter(Submission::user_id.eq(user.id) & Submission::challenge_version_id.eq(version.id))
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
        "in_progress" => 1,
        "not_started" => 2,
        "solved" => 3,
        "reviewed" => 4,
        _ => 5,
    }
}
