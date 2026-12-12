use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::config::services::Judge0;
use crate::models::User;

#[derive(Serialize)]
struct SharedUser {
    id: u64,
    name: String,
    email: String,
    role: String,
    timezone: String,
    target_role: Option<String>,
    preferred_language: String,
    daily_budget_minutes: i32,
    onboarding_completed: bool,
}

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let shared_user = user.map(|u| SharedUser {
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            timezone: u.timezone,
            target_role: u.target_role,
            preferred_language: u.preferred_language,
            daily_budget_minutes: u.daily_budget_minutes,
            onboarding_completed: u.onboarding_completed_at.is_some(),
        });

        let runner_configured = laravel::config().section::<Judge0>().is_configured();

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            authUser => shared_user,
            runnerConfigured => runner_configured,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }
}
