mod challenges;
mod curriculum;

use laravel::db::seeder;
use laravel::model::create;

use crate::models::User;

pub use curriculum::curriculum;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    User::first_or_create(
        User::email.eq("learner@logiclab.local"),
        create!(User {
            name: "Demo Learner",
            password: "password",
            role: "learner",
            email_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    User::first_or_create(
        User::email.eq("admin@logiclab.local"),
        create!(User {
            name: "LogicLab Admin",
            password: "password",
            role: "admin",
            email_verified_at: laravel::now(),
            onboarding_completed_at: laravel::now(),
            ..
        }),
    )
    .await?;

    curriculum().await?;

    Ok(())
}
