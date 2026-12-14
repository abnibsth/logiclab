use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::today;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct OnboardingInput {
    #[validate(required, one_of("junior_swe", "backend_developer", "student"))]
    pub target_role: String,
    #[validate(required, one_of("javascript"))]
    pub preferred_language: String,
    #[validate(required, min_value(10), max_value(180))]
    pub daily_budget_minutes: i32,
    #[validate(required, one_of("beginner", "intermediate", "experienced"))]
    pub experience_level: String,
    #[validate(required, max_length(64))]
    pub timezone: String,
    pub diag_q1: Option<String>,
    pub diag_q2: Option<String>,
    pub diag_q3: Option<String>,
    pub diag_q4: Option<String>,
    pub diag_q5: Option<String>,
}

const DIAGNOSTIC_ANSWERS: [&str; 5] = ["b", "c", "a", "b", "c"];

pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    let diagnostic_items = json!([
        {
            "id": "diag_q1",
            "topic": "Dasar Logika",
            "prompt": "Dalam JavaScript, berapa hasil ekspresi `-3 % 2 === 1`?",
            "options": [
                { "value": "a", "label": "true, karena -3 adalah bilangan ganjil" },
                { "value": "b", "label": "false, karena -3 % 2 menghasilkan -1" },
                { "value": "c", "label": "NaN, karena modulo tidak berlaku untuk negatif" }
            ]
        },
        {
            "id": "diag_q2",
            "topic": "String",
            "prompt": "Mengapa membandingkan `new Set(s)` saja tidak cukup untuk memeriksa apakah dua string adalah anagram?",
            "options": [
                { "value": "a", "label": "Set tidak dapat menyimpan huruf kecil ASCII" },
                { "value": "b", "label": "Set selalu mengurutkan karakter secara terbalik" },
                { "value": "c", "label": "Set menghapus informasi frekuensi setiap karakter (mis. \"aabb\" vs \"abbb\")" }
            ]
        },
        {
            "id": "diag_q3",
            "topic": "Array & Batas",
            "prompt": "Apa kompleksitas waktu rata-rata algoritma Kadane untuk mencari Maximum Subarray?",
            "options": [
                { "value": "a", "label": "O(n) dengan satu kali lintasan" },
                { "value": "b", "label": "O(n log n) karena perlu pengurutan" },
                { "value": "c", "label": "O(n^2) untuk setiap subarray" }
            ]
        },
        {
            "id": "diag_q4",
            "topic": "Hash Map",
            "prompt": "Pada soal Two Sum dengan Map (`nilai -> indeks`), kapan kita sebaiknya menyimpan `nums[i]` ke Map?",
            "options": [
                { "value": "a", "label": "Sebelum mengecek komplemen agar elemen bisa dipasangkan dengan dirinya sendiri" },
                { "value": "b", "label": "Setelah mengecek apakah `target - nums[i]` sudah ada di Map" },
                { "value": "c", "label": "Hanya untuk elemen yang lebih kecil dari target" }
            ]
        },
        {
            "id": "diag_q5",
            "topic": "Debugging",
            "prompt": "Fungsi `while (current >= 0) { result.push(current); current = current + 1; }` saat `current = 3` mengalami masalah apa?",
            "options": [
                { "value": "a", "label": "Off-by-one sehingga angka 0 terlewat" },
                { "value": "b", "label": "SyntaxError karena tidak memakai for-loop" },
                { "value": "c", "label": "Infinite loop karena variabel menjauh dari kondisi berhenti" }
            ]
        }
    ]);

    inertia::render(
        "Onboarding/Show",
        props! {
            initial => json!({
                "targetRole": user.target_role.unwrap_or_else(|| "backend_developer".to_owned()),
                "preferredLanguage": user.preferred_language,
                "dailyBudgetMinutes": user.daily_budget_minutes,
                "experienceLevel": user.experience_level.unwrap_or_else(|| "beginner".to_owned()),
                "timezone": user.timezone,
            }),
            diagnosticItems => diagnostic_items,
        },
    )
}

pub async fn store(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<OnboardingInput>,
) -> laravel::Result<Redirect> {
    let submitted = [
        input.diag_q1.as_deref(),
        input.diag_q2.as_deref(),
        input.diag_q3.as_deref(),
        input.diag_q4.as_deref(),
        input.diag_q5.as_deref(),
    ];

    let answered_count = submitted.iter().filter(|opt| opt.is_some()).count();
    let mut final_experience = input.experience_level;
    let mut status_msg = "Rencana belajar berhasil disimpan.".to_owned();

    if answered_count == 5 {
        let score = submitted
            .iter()
            .zip(DIAGNOSTIC_ANSWERS.iter())
            .filter(|(ans, expected)| ans.is_some_and(|v| v == **expected))
            .count();

        final_experience = if score >= 4 {
            "intermediate".to_owned()
        } else {
            "beginner".to_owned()
        };

        status_msg = format!(
            "Diagnostik selesai ({score}/5). Jalur awal disesuaikan ke tahap {}.",
            if score >= 4 { "menengah" } else { "fondasi" }
        );
    }

    update!(user {
        target_role: Some(input.target_role),
        preferred_language: input.preferred_language,
        daily_budget_minutes: input.daily_budget_minutes,
        experience_level: Some(final_experience),
        timezone: input.timezone,
        onboarding_completed_at: laravel::now(),
    })
    .await?;

    Ok(redirect!(today::show).with("status", status_msg))
}

pub async fn skip(Authenticated(mut user): Authenticated<User>) -> laravel::Result<Redirect> {
    update!(user {
        onboarding_completed_at: laravel::now(),
    })
    .await?;

    Ok(redirect!(today::show))
}
