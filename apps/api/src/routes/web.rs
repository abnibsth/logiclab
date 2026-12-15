use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{
    admin, assessments, auth, challenges, onboarding, progress, review, roadmap, settings, today, welcome,
    workspace_actions,
};
use crate::http::middleware::require_admin;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);

        route.get("/onboarding", onboarding::show);
        route.post("/onboarding", onboarding::store);
        route.post("/onboarding/skip", onboarding::skip);

        route.get("/app", today::show);
        route.get("/app/challenges", challenges::index);
        route.get("/app/challenges/{slug}", challenges::show);
        route.get("/app/roadmap", roadmap::index);
        route.get("/app/assessments", assessments::index);
        route.post("/app/assessments/{pack_id}/sessions", assessments::start_session);
        route.get("/app/assessments/{session_id}", assessments::show_session);
        route.get("/app/results/{session_id}", assessments::show_results);
        route.get("/app/review", review::index);
        route.get("/app/progress", progress::index);
        route.get("/app/settings", settings::show);
        route.put("/app/settings", settings::update_settings);

        // Same-origin session + CSRF-protected workspace JSON endpoints
        route.put("/app/api/drafts/{version_id}/{language}", workspace_actions::save_draft);
        route.post("/app/api/runs", workspace_actions::run_code);
        route.post("/app/api/submissions", workspace_actions::submit_code);
        route.get("/app/api/executions/{id}", workspace_actions::show_execution);
        route.post(
            "/app/api/challenges/{version_id}/hints/{level}",
            workspace_actions::unlock_hint,
        );
        route.post(
            "/app/api/challenges/{version_id}/editorial/reveal",
            workspace_actions::reveal_editorial,
        );
        route.put("/app/api/notes/{version_id}", workspace_actions::save_note);

        // Assessment session JSON endpoints
        route.put(
            "/app/api/assessments/{session_id}/answers/{version_id}",
            assessments::save_answer,
        );
        route.post(
            "/app/api/assessments/{session_id}/submit/{version_id}",
            assessments::submit_answer,
        );
        route.post("/app/api/assessments/{session_id}/finish", assessments::finish_session);
    });

    route
        .prefix("/admin")
        .middleware((Authenticate, require_admin))
        .group(|route| {
            route.get("/challenges", admin::index);
            route.post("/challenges", admin::store);
            route.post("/versions/{version_id}/validate", admin::validate_version);
            route.post("/versions/{version_id}/publish", admin::publish);
            route.get("/executions", admin::executions);
            route.post("/executions/{id}/retry", admin::retry_execution);
        });

    route.fallback(async || laravel::abort(404));
}
