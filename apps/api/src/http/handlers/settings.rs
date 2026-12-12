use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateSettingsInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, one_of("junior_swe", "backend_developer", "student"))]
    pub target_role: String,
    #[validate(required, min_value(10), max_value(180))]
    pub daily_budget_minutes: i32,
    #[validate(required, max_length(64))]
    pub timezone: String,
}

pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "Settings/Show",
        props! {
            settings => serde_json::json!({
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "targetRole": user.target_role.unwrap_or_else(|| "backend_developer".to_owned()),
                "preferredLanguage": user.preferred_language,
                "dailyBudgetMinutes": user.daily_budget_minutes,
                "timezone": user.timezone,
            }),
        },
    )
}

pub async fn update_settings(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<UpdateSettingsInput>,
) -> laravel::Result<Redirect> {
    update!(user {
        name: &input.name,
        target_role: Some(input.target_role),
        daily_budget_minutes: input.daily_budget_minutes,
        timezone: &input.timezone,
    })
    .await?;

    Ok(Redirect::back().with("status", "Pengaturan akun berhasil diperbarui."))
}
