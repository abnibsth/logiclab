use laravel::model::model;
use laravel::time::Timestamp;
use serde_json::Value;

#[model]
pub struct AssessmentPack {
    pub id: u64,
    pub slug: String,
    pub title: String,
    pub role_label: String,
    pub description: String,
    #[default]
    pub duration_sec: i32,
    #[default]
    pub rules: Value,
    #[default]
    pub published_version: i32,
    #[default]
    pub active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct AssessmentPackItem {
    pub id: u64,
    pub assessment_pack_id: u64,
    #[default]
    pub pack_version: i32,
    pub challenge_version_id: u64,
    #[default]
    pub points: i32,
    #[default]
    pub display_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct AssessmentSession {
    pub id: u64,
    pub user_id: u64,
    pub assessment_pack_id: u64,
    #[default]
    pub pack_version: i32,
    pub started_at: Timestamp,
    pub deadline_at: Timestamp,
    #[default]
    pub status: String,
    pub score_percent: Option<i32>,
    pub result_summary: Option<Value>,
    pub finished_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct AssessmentAnswer {
    pub id: u64,
    pub assessment_session_id: u64,
    pub challenge_version_id: u64,
    #[default]
    pub language: String,
    pub source: String,
    #[default]
    pub revision: i32,
    #[default]
    pub marked_for_review: bool,
    pub best_submission_id: Option<u64>,
    #[default]
    pub best_score_points: i32,
    #[default]
    pub submitted_count: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
