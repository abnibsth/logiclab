use std::collections::HashMap;

use laravel::config::Section;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;
use serde_json::json;

use crate::config::services::Judge0;
use crate::jobs::ExecuteSubmission;
use crate::models::{
    AuditLog, Challenge, ChallengeTopic, ChallengeVersion, LanguageTemplate, ReferenceSolution, Submission, TestCase,
    Topic, User,
};
use crate::services::curriculum::format_relative_time_id;
use crate::services::runner::check_runner_health;
use crate::services::validation::validate_version_with_runner;

#[laravel::input]
#[validate(authenticated)]
pub struct CreateDraftChallengeInput {
    #[validate(required, max_length(128))]
    pub slug: String,
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(required)]
    pub topic_slug: String,
    #[validate(required, one_of("beginner", "easy", "medium", "hard"))]
    pub difficulty: String,
    #[validate(required, one_of("algorithm", "business", "debugging"))]
    pub kind: String,
    #[validate(required, min_value(5), max_value(120))]
    pub estimated_minutes: i32,
    #[validate(required, max_length(255))]
    pub function_signature: String,
    #[validate(required)]
    pub statement: String,
    #[validate(required)]
    pub constraints: String,
    #[validate(required)]
    pub starter_code: String,
    #[validate(required)]
    pub reference_code: String,
    #[validate(required)]
    pub public_input_json: String,
    #[validate(required)]
    pub public_expected_json: String,
    #[validate(required)]
    pub hidden_input_json: String,
    #[validate(required)]
    pub hidden_expected_json: String,
}

#[derive(Serialize)]
struct AdminVersionRow {
    version_id: u64,
    slug: String,
    title: String,
    version: i32,
    difficulty: String,
    kind: String,
    status: String,
    public_cases: usize,
    hidden_cases: usize,
    has_reference: bool,
    reference_validated: bool,
}

#[derive(Serialize)]
struct AdminTopicOption {
    slug: String,
    name: String,
}

pub async fn index(Authenticated(_user): Authenticated<User>) -> laravel::Result<Page> {
    let challenges = Challenge::all().await?;
    let slug_by_id: HashMap<u64, String> = challenges.into_iter().map(|c| (c.id, c.slug)).collect();

    let versions = ChallengeVersion::query()
        .order_by(ChallengeVersion::created_at.desc())
        .get()
        .await?;

    let test_cases = TestCase::all().await?;
    let mut public_by_ver: HashMap<u64, usize> = HashMap::new();
    let mut hidden_by_ver: HashMap<u64, usize> = HashMap::new();
    for tc in test_cases {
        if tc.visibility == "public" {
            *public_by_ver.entry(tc.challenge_version_id).or_default() += 1;
        } else {
            *hidden_by_ver.entry(tc.challenge_version_id).or_default() += 1;
        }
    }

    let references = ReferenceSolution::query()
        .filter(ReferenceSolution::kind.eq("reference"))
        .get()
        .await?;
    let ref_by_ver: HashMap<u64, bool> = references.iter().map(|r| (r.challenge_version_id, true)).collect();
    let validated_by_ver: HashMap<u64, bool> = references
        .into_iter()
        .map(|r| (r.challenge_version_id, r.validated_at.is_some()))
        .collect();

    let rows: Vec<AdminVersionRow> = versions
        .into_iter()
        .map(|v| AdminVersionRow {
            version_id: v.id,
            slug: slug_by_id
                .get(&v.challenge_id)
                .cloned()
                .unwrap_or_else(|| "unknown".to_owned()),
            title: v.title,
            version: v.version,
            difficulty: v.difficulty,
            kind: v.kind,
            status: v.status,
            public_cases: public_by_ver.get(&v.id).copied().unwrap_or(0),
            hidden_cases: hidden_by_ver.get(&v.id).copied().unwrap_or(0),
            has_reference: ref_by_ver.get(&v.id).copied().unwrap_or(false),
            reference_validated: validated_by_ver.get(&v.id).copied().unwrap_or(false),
        })
        .collect();

    let topics: Vec<AdminTopicOption> = Topic::query()
        .order_by(Topic::display_order)
        .get()
        .await?
        .into_iter()
        .map(|t| AdminTopicOption {
            slug: t.slug,
            name: t.name,
        })
        .collect();

    Ok(inertia::render("Admin/Challenges", props! { versions => rows, topics }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<CreateDraftChallengeInput>,
) -> laravel::Result<Redirect> {
    let slug = input.slug.slug();
    if slug.is_empty() {
        invalid!(slug => "Slug tidak valid.");
    }

    if serde_json::from_str::<serde_json::Value>(&input.public_input_json).is_err()
        || serde_json::from_str::<serde_json::Value>(&input.public_expected_json).is_err()
    {
        invalid!(public_input_json => "Public input & expected harus berupa JSON valid.");
    }

    if serde_json::from_str::<serde_json::Value>(&input.hidden_input_json).is_err()
        || serde_json::from_str::<serde_json::Value>(&input.hidden_expected_json).is_err()
    {
        invalid!(hidden_input_json => "Hidden input & expected harus berupa JSON valid.");
    }

    let challenge = Challenge::first_or_create(Challenge::slug.eq(&slug), create!(Challenge { .. })).await?;

    let latest_version_num = ChallengeVersion::query()
        .filter(ChallengeVersion::challenge_id.eq(challenge.id))
        .order_by(ChallengeVersion::version.desc())
        .value(ChallengeVersion::version)
        .await?
        .unwrap_or(0);

    let version = create!(ChallengeVersion {
        challenge_id: challenge.id,
        version: latest_version_num + 1,
        title: &input.title,
        difficulty: &input.difficulty,
        kind: &input.kind,
        estimated_minutes: input.estimated_minutes,
        statement: &input.statement,
        constraints: &input.constraints,
        examples: json!([{
            "input": input.public_input_json,
            "output": input.public_expected_json,
            "explanation": "Contoh test case publik."
        }]),
        function_signature: &input.function_signature,
        runtime_limits: json!({
            "cpu_ms": 2000,
            "wall_ms": 5000,
            "memory_kb": 262144,
            "output_bytes": 65536
        }),
        hint_levels: json!([]),
        status: "draft",
    })
    .await?;

    if let Some(topic) = Topic::first_where(Topic::slug.eq(&input.topic_slug)).await? {
        create!(ChallengeTopic {
            challenge_version_id: version.id,
            topic_id: topic.id,
        })
        .await?;
    }

    create!(LanguageTemplate {
        challenge_version_id: version.id,
        language: "javascript",
        filename: "solution.js",
        starter_code: &input.starter_code,
        pinned_runtime: "node-22",
    })
    .await?;

    create!(TestCase {
        challenge_version_id: version.id,
        visibility: "public",
        input_json: &input.public_input_json,
        expected_json: &input.public_expected_json,
        weight: 1,
        mandatory: true,
        display_order: 1,
        category: "normal",
    })
    .await?;

    create!(TestCase {
        challenge_version_id: version.id,
        visibility: "hidden",
        input_json: &input.hidden_input_json,
        expected_json: &input.hidden_expected_json,
        weight: 1,
        mandatory: true,
        display_order: 2,
        category: "boundary",
    })
    .await?;

    create!(ReferenceSolution {
        challenge_version_id: version.id,
        language: "javascript",
        kind: "reference",
        label: "Solusi referensi",
        code: &input.reference_code,
    })
    .await?;

    create!(AuditLog {
        admin_id: Some(user.id),
        action: "challenge_version.created",
        target_type: "challenge_version",
        target_id: version.id.to_string(),
        metadata: json!({ "slug": slug, "version": version.version }),
        created_at: laravel::now(),
    })
    .await?;

    Ok(Redirect::back().with("status", "Draft versi soal berhasil dibuat."))
}

pub async fn validate_version(
    Authenticated(user): Authenticated<User>,
    Params(version_id): Params<u64>,
    judge0: Section<Judge0>,
) -> laravel::Result<Redirect> {
    let report = validate_version_with_runner(&judge0, version_id).await?;

    create!(AuditLog {
        admin_id: Some(user.id),
        action: "challenge_version.validated",
        target_type: "challenge_version",
        target_id: version_id.to_string(),
        metadata: json!({
            "passed": report.passed,
            "reference_passed": report.reference_passed,
            "reference_total": report.reference_total,
            "known_wrong_rejected": report.known_wrong_rejected,
            "infra_error": report.infra_error,
        }),
        created_at: laravel::now(),
    })
    .await?;

    if report.passed {
        Ok(Redirect::back().with(
            "status",
            format!(
                "Validasi {} lolos: referensi {}/{} kasus, known-wrong ditolak.",
                report.slug, report.reference_passed, report.reference_total
            ),
        ))
    } else if let Some(infra) = report.infra_error {
        Ok(Redirect::back().with("status", format!("Validasi {} tertunda: {infra}", report.slug)))
    } else {
        let reason = report
            .contract_errors
            .first()
            .or_else(|| report.failure_details.first())
            .cloned()
            .unwrap_or_else(|| "Periksa solusi referensi dan test case.".to_owned());
        Ok(Redirect::back().with("status", format!("Validasi {} gagal: {reason}", report.slug)))
    }
}

pub async fn publish(
    Authenticated(user): Authenticated<User>,
    Params(version_id): Params<u64>,
) -> laravel::Result<Redirect> {
    let mut version = ChallengeVersion::find_or_fail(version_id).await?;

    let public_count = TestCase::query()
        .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::visibility.eq("public"))
        .count()
        .await?;
    let hidden_count = TestCase::query()
        .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::visibility.eq("hidden"))
        .count()
        .await?;
    let has_ref = ReferenceSolution::query()
        .filter(ReferenceSolution::challenge_version_id.eq(version.id) & ReferenceSolution::kind.eq("reference"))
        .exists()
        .await?;
    let has_template = LanguageTemplate::query()
        .filter(LanguageTemplate::challenge_version_id.eq(version.id))
        .exists()
        .await?;

    if public_count == 0 || hidden_count == 0 || !has_ref || !has_template {
        invalid!(publish => "Versi soal wajib memiliki template bahasa, minimal 1 public case, 1 hidden case, dan 1 solusi referensi sebelum dipublikasikan.");
    }

    update!(version {
        status: "published",
        published_at: laravel::now(),
    })
    .await?;

    create!(AuditLog {
        admin_id: Some(user.id),
        action: "challenge_version.published",
        target_type: "challenge_version",
        target_id: version.id.to_string(),
        metadata: json!({ "version": version.version }),
        created_at: laravel::now(),
    })
    .await?;

    Ok(Redirect::back().with("status", "Versi soal berhasil dipublikasikan."))
}

#[derive(Serialize)]
struct AdminExecutionRow {
    id: u64,
    challenge_title: String,
    user_email: String,
    mode: String,
    status: String,
    passed_count: i32,
    total_count: i32,
    runtime_ms: Option<i32>,
    error_message: Option<String>,
    created_label: String,
    retryable: bool,
}

pub async fn executions(Authenticated(_user): Authenticated<User>, judge0: Section<Judge0>) -> laravel::Result<Page> {
    let now_ts = laravel::now().timestamp();
    let recent = Submission::query()
        .order_by(Submission::created_at.desc())
        .limit(50)
        .get()
        .await?;

    let versions = ChallengeVersion::all().await?;
    let title_by_version: HashMap<u64, String> = versions.into_iter().map(|v| (v.id, v.title)).collect();

    let users = User::all().await?;
    let email_by_user: HashMap<u64, String> = users.into_iter().map(|u| (u.id, u.email)).collect();

    let queued_count = Submission::query()
        .filter(Submission::status.is_in(["queued", "running"]))
        .count()
        .await?;
    let infra_failed_count = Submission::query()
        .filter(Submission::status.is_in(["service_unavailable", "system_error"]))
        .count()
        .await?;
    let total_count = Submission::query().count().await?;

    let rows: Vec<AdminExecutionRow> = recent
        .into_iter()
        .map(|s| {
            let retryable = matches!(s.status.as_str(), "service_unavailable" | "system_error");
            AdminExecutionRow {
                id: s.id,
                challenge_title: title_by_version
                    .get(&s.challenge_version_id)
                    .cloned()
                    .unwrap_or_else(|| format!("Versi #{}", s.challenge_version_id)),
                user_email: email_by_user
                    .get(&s.user_id)
                    .cloned()
                    .unwrap_or_else(|| format!("User #{}", s.user_id)),
                mode: s.mode,
                status: s.status,
                passed_count: s.passed_count,
                total_count: s.total_count,
                runtime_ms: s.runtime_ms,
                error_message: s.error_message,
                created_label: format_relative_time_id(s.created_at, now_ts),
                retryable,
            }
        })
        .collect();

    let runner_health = check_runner_health(&judge0).await;

    Ok(inertia::render(
        "Admin/Executions",
        props! {
            executions => rows,
            runnerHealth => runner_health,
            health => json!({
                "judge0Configured": judge0.is_configured(),
                "queuedOrRunning": queued_count,
                "infraFailures": infra_failed_count,
                "totalExecutions": total_count,
            }),
        },
    ))
}

pub async fn retry_execution(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
) -> laravel::Result<Redirect> {
    let mut submission = Submission::find_or_fail(id).await?;

    if !matches!(submission.status.as_str(), "service_unavailable" | "system_error") {
        invalid!(retry => "Hanya eksekusi yang gagal karena gangguan layanan yang dapat diulang.");
    }

    update!(submission {
        status: "queued",
        error_message: None::<String>,
        completed_at: None::<laravel::time::Timestamp>,
    })
    .await?;

    ExecuteSubmission {
        submission_id: submission.id,
    }
    .dispatch()
    .await?;

    create!(AuditLog {
        admin_id: Some(user.id),
        action: "execution.retried",
        target_type: "submission",
        target_id: submission.id.to_string(),
        metadata: json!({}),
        created_at: laravel::now(),
    })
    .await?;

    Ok(Redirect::back().with("status", "Eksekusi dimasukkan kembali ke antrean."))
}
