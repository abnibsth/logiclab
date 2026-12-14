use laravel::model::model;
use laravel::time::Timestamp;
use serde_json::Value;

#[model]
pub struct Draft {
    pub id: u64,
    pub user_id: u64,
    pub challenge_version_id: u64,
    pub language: String,
    pub source: String,
    #[default]
    pub revision: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct Submission {
    pub id: u64,
    pub user_id: u64,
    pub challenge_version_id: u64,
    pub assessment_session_id: Option<u64>,
    pub language: String,
    pub source: String,
    pub mode: String,
    #[default]
    pub status: String,
    pub custom_input_json: Option<String>,
    pub idempotency_key: Option<String>,
    #[default]
    pub passed_count: i32,
    #[default]
    pub total_count: i32,
    pub runtime_ms: Option<i32>,
    pub memory_kb: Option<i32>,
    pub error_message: Option<String>,
    pub admitted_at: Option<Timestamp>,
    pub completed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct CaseResult {
    pub id: u64,
    pub submission_id: u64,
    pub test_case_id: Option<u64>,
    pub visibility: String,
    #[default]
    pub category: String,
    pub outcome: String,
    pub runtime_ms: Option<i32>,
    pub memory_kb: Option<i32>,
    pub sanitized_actual: Option<String>,
    pub sanitized_expected: Option<String>,
    pub sanitized_stderr: Option<String>,
    #[default]
    pub display_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct LearningEvent {
    pub id: u64,
    pub user_id: u64,
    pub challenge_version_id: u64,
    pub event_type: String,
    #[default]
    pub metadata: Value,
    pub dedupe_key: Option<String>,
    pub occurred_at: Timestamp,
}

#[model(table = "user_challenge_progress")]
pub struct UserChallengeProgress {
    pub id: u64,
    pub user_id: u64,
    pub challenge_id: u64,
    pub accepted_version_id: Option<u64>,
    pub first_accepted_at: Option<Timestamp>,
    #[default]
    pub independent_first_solve: bool,
    #[default]
    pub attempt_count: i32,
    #[default]
    pub last_status: String,
    pub last_attempt_at: Timestamp,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct ReviewItem {
    pub id: u64,
    pub user_id: u64,
    pub challenge_version_id: u64,
    pub due_at: Timestamp,
    #[default]
    pub interval_days: i32,
    #[default]
    pub review_count: i32,
    pub last_result: String,
    pub reason: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct Note {
    pub id: u64,
    pub user_id: u64,
    pub challenge_version_id: u64,
    pub content: String,
    #[default]
    pub bookmarked: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct AuditLog {
    pub id: u64,
    pub admin_id: Option<u64>,
    pub action: String,
    pub target_type: String,
    pub target_id: String,
    #[default]
    pub metadata: Value,
    pub created_at: Timestamp,
}
