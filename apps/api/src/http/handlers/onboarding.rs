use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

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
}

pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "Onboarding/Show",
        props! {
            initial => serde_json::json!({
                "targetRole": user.target_role.unwrap_or_else(|| "backend_developer".to_owned()),
                "preferredLanguage": user.preferred_language,
                "dailyBudgetMinutes": user.daily_budget_minutes,
                "experienceLevel": user.experience_level.unwrap_or_else(|| "beginner".to_owned()),
                "timezone": user.timezone,
            }),
        },
    )
}

pub async fn store(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<OnboardingInput>,
) -> laravel::Result<Redirect> {
    update!(user {
        target_role: Some(input.target_role),
        preferred_language: input.preferred_language,
        daily_budget_minutes: input.daily_budget_minutes,
        experience_level: Some(input.experience_level),
        timezone: input.timezone,
        onboarding_completed_at: laravel::now(),
    })
    .await?;

    Ok(redirect!(today::show).with("status", "Rencana belajar berhasil disimpan."))
}

pub async fn skip(Authenticated(mut user): Authenticated<User>) -> laravel::Result<Redirect> {
    update!(user {
        onboarding_completed_at: laravel::now(),
    })
    .await?;

    Ok(redirect!(today::show))
}
