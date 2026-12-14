use app::models::{AssessmentPack, AssessmentSession, Challenge, ChallengeVersion, User};
use app::seeders;
use app::services::assessment::{
    calculate_final_score_percent, calculate_problem_score, reconcile_expired_sessions,
};
use laravel::testing::prelude::*;

#[laravel::test]
fn weighted_assessment_scoring_handles_partial_and_zero_cases() {
    assert_eq!(calculate_problem_score(0, 5, 100), 0);
    assert_eq!(calculate_problem_score(3, 5, 100), 60);
    assert_eq!(calculate_problem_score(5, 5, 100), 100);
    assert_eq!(calculate_problem_score(10, 5, 100), 100);
    assert_eq!(calculate_problem_score(2, 0, 100), 0);

    assert_eq!(calculate_final_score_percent(260, 400), 65);
    assert_eq!(calculate_final_score_percent(400, 400), 100);
    assert_eq!(calculate_final_score_percent(0, 0), 0);
}

#[laravel::test]
async fn curriculum_seeder_populates_all_40_p0_challenges_and_foundation_pack(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;

    let challenge_count = Challenge::query().count().await?;
    assert_eq!(challenge_count, 40);

    let pack = AssessmentPack::first_where(AssessmentPack::slug.eq("foundation-30"))
        .await?
        .expect("foundation-30 pack seeded");
    assert_eq!(pack.duration_sec, 1800);

    Ok(())
}

#[laravel::test]
async fn active_assessment_enforces_single_session_blocks_hints_and_rejects_late_writes(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;

    let learner = User::factory().create().await?;
    let other_user = User::factory().create().await?;
    let pack = AssessmentPack::first_where(AssessmentPack::slug.eq("foundation-30"))
        .await?
        .expect("foundation pack");

    // Start session
    let start_res = app
        .post(&format!("/app/assessments/{}/sessions", pack.id))
        .acting_as(&learner)
        .await;
    start_res.assert_redirect();

    let session = AssessmentSession::first_where(AssessmentSession::user_id.eq(learner.id))
        .await?
        .expect("session created");
    assert_eq!(session.status, "active");

    // Duplicate start redirects idempotently to the same active session
    app.post(&format!("/app/assessments/{}/sessions", pack.id))
        .acting_as(&learner)
        .await
        .assert_redirect_to(&format!("/app/assessments/{}", session.id));

    let total_sessions = AssessmentSession::query()
        .filter(AssessmentSession::user_id.eq(learner.id))
        .count()
        .await?;
    assert_eq!(total_sessions, 1);

    // Practice hints & editorial must be blocked (403) for assessed question (fizzbuzz)
    let fizz = Challenge::first_where(Challenge::slug.eq("fizzbuzz"))
        .await?
        .expect("fizzbuzz");
    let fizz_v1 = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(fizz.id))
        .await?
        .expect("fizzbuzz v1");

    app.post(&format!("/app/api/challenges/{}/hints/1", fizz_v1.id))
        .acting_as(&learner)
        .await
        .assert_forbidden();

    app.post(&format!("/app/api/challenges/{}/editorial/reveal", fizz_v1.id))
        .acting_as(&learner)
        .await
        .assert_forbidden();

    // Saving draft before deadline succeeds
    app.put(&format!(
        "/app/api/assessments/{}/answers/{}",
        session.id, fizz_v1.id
    ))
    .acting_as(&learner)
    .json(json!({
        "source": "function fizzBuzz(n) { return ['1']; }",
        "expected_revision": 1,
        "marked_for_review": true
    }))
    .await
    .assert_ok()
    .assert_json(json!({ "revision": 2, "markedForReview": true }));

    // Advance server clock past the 30-minute deadline
    app.travel(31.minutes());

    // Late draft edit and late submit must both be rejected (409)
    app.put(&format!(
        "/app/api/assessments/{}/answers/{}",
        session.id, fizz_v1.id
    ))
    .acting_as(&learner)
    .json(json!({
        "source": "late edit",
        "expected_revision": 2
    }))
    .await
    .assert_status(409);

    app.post(&format!(
        "/app/api/assessments/{}/submit/{}",
        session.id, fizz_v1.id
    ))
    .acting_as(&learner)
    .json(json!({
        "source": "late submit",
        "mode": "submit"
    }))
    .await
    .assert_status(409);

    // Deadline reconciliation finalizes the expired session cleanly
    let processed = reconcile_expired_sessions().await?;
    assert!(processed >= 1);

    let updated = AssessmentSession::find_or_fail(session.id).await?;
    assert_ne!(updated.status, "active");

    // Owner can view results; another user receives 404
    app.get(&format!("/app/results/{}", session.id))
        .acting_as(&learner)
        .await
        .assert_ok();

    app.get(&format!("/app/results/{}", session.id))
        .acting_as(&other_user)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn onboarding_diagnostic_scores_deterministically_and_admin_executions_enforces_role(
    app: Application,
) -> laravel::Result<()> {
    let learner = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;

    // All 5 diagnostic answers correct -> sets experience_level to intermediate
    app.post("/onboarding")
        .acting_as(&learner)
        .form([
            ("target_role", "backend_developer"),
            ("preferred_language", "javascript"),
            ("daily_budget_minutes", "30"),
            ("experience_level", "beginner"),
            ("timezone", "Asia/Jakarta"),
            ("diag_q1", "b"),
            ("diag_q2", "c"),
            ("diag_q3", "a"),
            ("diag_q4", "b"),
            ("diag_q5", "c"),
        ])
        .await
        .assert_redirect_to("/app");

    let refreshed = User::find_or_fail(learner.id).await?;
    assert_eq!(refreshed.experience_level.as_deref(), Some("intermediate"));

    app.get("/admin/executions")
        .acting_as(&learner)
        .await
        .assert_forbidden();

    app.get("/admin/executions")
        .acting_as(&admin)
        .await
        .assert_ok();

    Ok(())
}
