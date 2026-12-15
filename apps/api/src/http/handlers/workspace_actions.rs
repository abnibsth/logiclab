use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use serde::Serialize;
use serde_json::{Value, json};

use crate::jobs::ExecuteSubmission;
use crate::models::{CaseResult, ChallengeVersion, Draft, LearningEvent, Note, Submission, User};
use crate::services::assessment::is_version_locked_by_active_assessment;

#[laravel::input]
#[validate(authenticated)]
pub struct SaveDraftInput {
    #[validate(max_length(32768))]
    pub source: String,
    pub expected_revision: Option<i32>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct ExecuteCodeInput {
    #[validate(required)]
    pub challenge_version_id: u64,
    #[validate(required, one_of("javascript"))]
    pub language: String,
    #[validate(required, max_length(32768))]
    pub source: String,
    #[validate(max_length(4096))]
    pub custom_input_json: Option<String>,
    #[validate(max_length(128))]
    pub idempotency_key: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SaveNoteInput {
    #[validate(max_length(4000))]
    pub content: String,
    #[serde(default)]
    pub bookmarked: bool,
}

#[derive(Serialize)]
struct SafeCaseResultDto {
    id: u64,
    order: i32,
    visibility: String,
    category: String,
    outcome: String,
    runtime_ms: Option<i32>,
    actual: Option<String>,
    expected: Option<String>,
    stderr: Option<String>,
}

pub async fn save_draft(
    Authenticated(user): Authenticated<User>,
    Params((version_id, language)): Params<(u64, String)>,
    Valid(input): Valid<SaveDraftInput>,
) -> laravel::Result<Response> {
    if language != "javascript" {
        return Ok((
            StatusCode::BAD_REQUEST,
            Json(json!({
                "code": "unsupported_language",
                "message": "Bahasa yang dipilih belum tersedia pada MVP ini.",
            })),
        )
            .into_response());
    }

    let _version = ChallengeVersion::find_or_fail(version_id).await?;

    let existing = Draft::query()
        .filter(Draft::user_id.eq(user.id) & Draft::challenge_version_id.eq(version_id) & Draft::language.eq(&language))
        .first()
        .await?;

    match existing {
        Some(mut draft) => {
            if let Some(expected) = input.expected_revision
                && draft.revision != expected
            {
                return Ok((
                    StatusCode::CONFLICT,
                    Json(json!({
                        "code": "draft_conflict",
                        "message": "Draft telah diperbarui dari tab lain.",
                        "latestRevision": draft.revision,
                        "latestSource": draft.source,
                    })),
                )
                    .into_response());
            }

            let next_revision = draft.revision + 1;
            update!(draft {
                source: &input.source,
                revision: next_revision,
            })
            .await?;

            Ok(Json(json!({
                "revision": draft.revision,
                "updatedAt": draft.updated_at.to_string(),
            }))
            .into_response())
        }
        None => {
            let draft = create!(Draft {
                user_id: user.id,
                challenge_version_id: version_id,
                language: &language,
                source: &input.source,
                revision: 1,
            })
            .await?;

            Ok(Json(json!({
                "revision": draft.revision,
                "updatedAt": draft.updated_at.to_string(),
            }))
            .into_response())
        }
    }
}

pub async fn run_code(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<ExecuteCodeInput>,
) -> laravel::Result<Response> {
    enqueue_execution(user, input, "run").await
}

pub async fn submit_code(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<ExecuteCodeInput>,
) -> laravel::Result<Response> {
    enqueue_execution(user, input, "submit").await
}

async fn enqueue_execution(user: User, input: ExecuteCodeInput, mode: &str) -> laravel::Result<Response> {
    let version = ChallengeVersion::query()
        .filter(ChallengeVersion::id.eq(input.challenge_version_id) & ChallengeVersion::status.eq("published"))
        .first_or_fail()
        .await?;

    if let Some(ref custom_input) = input.custom_input_json
        && mode == "run"
        && serde_json::from_str::<Value>(custom_input).is_err()
    {
        return Ok((
            StatusCode::UNPROCESSABLE_ENTITY,
            Json(json!({
                "code": "invalid_custom_input",
                "message": "Custom input harus berupa JSON yang valid (contoh: [5] atau [[2,7,11,15], 9]).",
            })),
        )
            .into_response());
    }

    if let Some(ref key) = input.idempotency_key {
        let existing = Submission::query()
            .filter(Submission::user_id.eq(user.id) & Submission::idempotency_key.eq(key.as_str()))
            .first()
            .await?;

        if let Some(existing) = existing {
            return Ok((
                StatusCode::ACCEPTED,
                Json(json!({
                    "submissionId": existing.id,
                    "status": existing.status,
                    "mode": existing.mode,
                })),
            )
                .into_response());
        }
    }

    // Per-user execution rate limit and bounded active concurrency.
    let rate_limit = if mode == "run" {
        Limit::per_minute(20)
    } else {
        Limit::per_minute(10)
    };
    let rate_key = format!("exec:{mode}:{}", user.id);
    if rate_limit::attempt(&rate_key, rate_limit).await?.is_err() {
        return Ok((
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({
                "code": "rate_limited",
                "message": "Terlalu banyak permintaan eksekusi dalam satu menit. Tunggu sebentar lalu coba lagi.",
            })),
        )
            .into_response());
    }

    let active_jobs = Submission::query()
        .filter(Submission::user_id.eq(user.id) & Submission::status.is_in(["queued", "running"]))
        .count()
        .await?;
    if active_jobs >= 2 {
        return Ok((
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({
                "code": "too_many_active_executions",
                "message": "Masih ada eksekusi sebelumnya yang sedang diproses. Tunggu hingga selesai sebelum mengirim ulang.",
            })),
        )
            .into_response());
    }

    let submission = create!(Submission {
        user_id: user.id,
        challenge_version_id: version.id,
        language: &input.language,
        source: &input.source,
        mode,
        status: "queued",
        custom_input_json: if mode == "run" {
            input.custom_input_json.clone()
        } else {
            None
        },
        idempotency_key: input.idempotency_key.clone(),
    })
    .await?;

    ExecuteSubmission {
        submission_id: submission.id,
    }
    .dispatch()
    .await?;

    let refreshed = Submission::find(submission.id).await?.unwrap_or(submission);

    Ok((
        StatusCode::ACCEPTED,
        Json(json!({
            "submissionId": refreshed.id,
            "status": refreshed.status,
            "mode": refreshed.mode,
        })),
    )
        .into_response())
}

pub async fn show_execution(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
) -> laravel::Result<Json<Value>> {
    let submission = Submission::query()
        .filter(Submission::id.eq(id) & Submission::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    let results = CaseResult::query()
        .filter(CaseResult::submission_id.eq(submission.id))
        .order_by(CaseResult::display_order)
        .get()
        .await?;

    let safe_cases: Vec<SafeCaseResultDto> = results
        .into_iter()
        .map(|row| {
            let is_public = row.visibility == "public";
            SafeCaseResultDto {
                id: row.id,
                order: row.display_order,
                visibility: row.visibility,
                category: row.category,
                outcome: row.outcome,
                runtime_ms: row.runtime_ms,
                actual: if is_public { row.sanitized_actual } else { None },
                expected: if is_public { row.sanitized_expected } else { None },
                stderr: if is_public { row.sanitized_stderr } else { None },
            }
        })
        .collect();

    Ok(Json(json!({
        "id": submission.id,
        "mode": submission.mode,
        "status": submission.status,
        "passedCount": submission.passed_count,
        "totalCount": submission.total_count,
        "runtimeMs": submission.runtime_ms,
        "memoryKb": submission.memory_kb,
        "errorMessage": submission.error_message,
        "completedAt": submission.completed_at.map(|ts| ts.to_string()),
        "cases": safe_cases,
    })))
}

pub async fn unlock_hint(
    Authenticated(user): Authenticated<User>,
    Params((version_id, level)): Params<(u64, u64)>,
) -> laravel::Result<Response> {
    if is_version_locked_by_active_assessment(user.id, version_id).await? {
        return Ok((
            StatusCode::FORBIDDEN,
            Json(json!({
                "code": "assessment_restriction",
                "message": "Hint tidak tersedia saat soal ini sedang aktif di sesi assessment.",
            })),
        )
            .into_response());
    }

    let version = ChallengeVersion::query()
        .filter(ChallengeVersion::id.eq(version_id) & ChallengeVersion::status.eq("published"))
        .first_or_fail()
        .await?;

    let hints = version.hint_levels.as_array().cloned().unwrap_or_default();
    let Some(target_hint) = hints
        .iter()
        .find(|hint| hint.get("level").and_then(Value::as_u64) == Some(level))
        .cloned()
    else {
        return Ok((
            StatusCode::NOT_FOUND,
            Json(json!({
                "code": "hint_not_found",
                "message": "Level hint tidak ditemukan.",
            })),
        )
            .into_response());
    };

    if level > 1 {
        let prev_key = format!("hint:{version_id}:{}", level - 1);
        let prev_unlocked = LearningEvent::query()
            .filter(LearningEvent::user_id.eq(user.id) & LearningEvent::dedupe_key.eq(prev_key.as_str()))
            .exists()
            .await?;

        if !prev_unlocked {
            return Ok((
                StatusCode::CONFLICT,
                Json(json!({
                    "code": "sequential_hint_required",
                    "message": "Buka hint level sebelumnya terlebih dahulu.",
                })),
            )
                .into_response());
        }
    }

    let dedupe_key = format!("hint:{version_id}:{level}");
    LearningEvent::first_or_create(
        LearningEvent::user_id.eq(user.id) & LearningEvent::dedupe_key.eq(dedupe_key.as_str()),
        create!(LearningEvent {
            challenge_version_id: version.id,
            event_type: "hint_unlocked",
            metadata: json!({ "level": level }),
            occurred_at: laravel::now(),
            ..
        }),
    )
    .await?;

    Ok(Json(json!({ "hint": target_hint })).into_response())
}

pub async fn reveal_editorial(
    Authenticated(user): Authenticated<User>,
    Params(version_id): Params<u64>,
) -> laravel::Result<Response> {
    if is_version_locked_by_active_assessment(user.id, version_id).await? {
        return Ok((
            StatusCode::FORBIDDEN,
            Json(json!({
                "code": "assessment_restriction",
                "message": "Editorial tidak tersedia saat soal ini sedang aktif di sesi assessment.",
            })),
        )
            .into_response());
    }

    let version = ChallengeVersion::query()
        .filter(ChallengeVersion::id.eq(version_id) & ChallengeVersion::status.eq("published"))
        .first_or_fail()
        .await?;

    let dedupe_key = format!("editorial:{version_id}");
    LearningEvent::first_or_create(
        LearningEvent::user_id.eq(user.id) & LearningEvent::dedupe_key.eq(dedupe_key.as_str()),
        create!(LearningEvent {
            challenge_version_id: version.id,
            event_type: "editorial_revealed",
            metadata: json!({}),
            occurred_at: laravel::now(),
            ..
        }),
    )
    .await?;

    Ok(Json(json!({
        "editorial": version.editorial,
    }))
    .into_response())
}

pub async fn save_note(
    Authenticated(user): Authenticated<User>,
    Params(version_id): Params<u64>,
    Valid(input): Valid<SaveNoteInput>,
) -> laravel::Result<Json<Value>> {
    let _version = ChallengeVersion::find_or_fail(version_id).await?;

    let note = Note::update_or_create(
        Note::user_id.eq(user.id) & Note::challenge_version_id.eq(version_id),
        create!(Note {
            content: &input.content,
            bookmarked: input.bookmarked,
            ..
        }),
    )
    .await?;

    Ok(Json(json!({
        "content": note.content,
        "bookmarked": note.bookmarked,
        "updatedAt": note.updated_at.to_string(),
    })))
}
