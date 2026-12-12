use laravel::model::model;
use laravel::time::Timestamp;
use serde_json::Value;

#[model]
pub struct Topic {
    pub id: u64,
    pub slug: String,
    pub name: String,
    pub description: String,
    #[default]
    pub display_order: i32,
    #[default]
    pub prerequisites: Value,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model(route_key = "slug")]
pub struct Challenge {
    pub id: u64,
    pub slug: String,
    pub archived_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct ChallengeVersion {
    pub id: u64,
    pub challenge_id: u64,
    #[default]
    pub version: i32,
    pub title: String,
    #[default]
    pub locale: String,
    pub difficulty: String,
    #[default]
    pub kind: String,
    #[default]
    pub estimated_minutes: i32,
    pub statement: String,
    pub constraints: String,
    #[default]
    pub examples: Value,
    pub function_signature: String,
    #[default]
    pub comparison_mode: String,
    #[default]
    pub runtime_limits: Value,
    #[default]
    pub hint_levels: Value,
    pub editorial: Option<Value>,
    #[default]
    pub status: String,
    pub published_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct ChallengeTopic {
    pub id: u64,
    pub challenge_version_id: u64,
    pub topic_id: u64,
}

#[model]
pub struct LanguageTemplate {
    pub id: u64,
    pub challenge_version_id: u64,
    pub language: String,
    #[default]
    pub filename: String,
    pub starter_code: String,
    #[default]
    pub pinned_runtime: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct TestCase {
    pub id: u64,
    pub challenge_version_id: u64,
    pub visibility: String,
    #[serde(skip)]
    pub input_json: String,
    #[serde(skip)]
    pub expected_json: String,
    #[default]
    pub weight: i32,
    #[default]
    pub mandatory: bool,
    #[default]
    pub display_order: i32,
    #[default]
    pub category: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct ReferenceSolution {
    pub id: u64,
    pub challenge_version_id: u64,
    pub language: String,
    pub kind: String,
    pub label: String,
    #[serde(skip)]
    pub code: String,
    pub validated_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
