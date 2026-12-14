mod arrays;
mod fundamentals;
mod strings;
mod structures_and_backend;

use serde_json::{Value, json};

pub struct CaseSpec {
    pub visibility: &'static str,
    pub input_json: &'static str,
    pub expected_json: &'static str,
    pub category: &'static str,
}

pub struct ChallengeSpec {
    pub slug: &'static str,
    pub title: &'static str,
    pub topic_slug: &'static str,
    pub difficulty: &'static str,
    pub kind: &'static str,
    pub estimated_minutes: i32,
    pub function_signature: &'static str,
    pub statement: &'static str,
    pub constraints: &'static str,
    pub examples: Value,
    pub starter_code: &'static str,
    pub hint_levels: Value,
    pub editorial: Value,
    pub reference_code: &'static str,
    pub known_wrong_label: &'static str,
    pub known_wrong_code: &'static str,
    pub cases: Vec<CaseSpec>,
}

pub fn make_hints(h1: &str, h2: &str, h3: &str) -> Value {
    json!([
        { "level": 1, "title": "Klarifikasi masalah", "body": h1 },
        { "level": 2, "title": "Teknik & pola", "body": h2 },
        { "level": 3, "title": "Langkah pseudocode", "body": h3 }
    ])
}

pub fn make_editorial(summary: &str, complexity: &str, pitfalls: &str, reference_code: &str) -> Value {
    json!({
        "summary": summary,
        "complexity": complexity,
        "pitfalls": pitfalls,
        "reference_code": reference_code
    })
}

pub fn all_p0_challenges() -> Vec<ChallengeSpec> {
    let mut all = Vec::with_capacity(40);
    all.extend(fundamentals::challenges());
    all.extend(strings::challenges());
    all.extend(arrays::challenges());
    all.extend(structures_and_backend::challenges());
    all
}
