use app::config::services::Judge0;
use app::models::{
    AssessmentPack, AssessmentSession, AuditLog, Challenge, ChallengeVersion, LanguageTemplate, ReferenceSolution,
    TestCase, User,
};
use app::seeders;
use app::services::assessment::{calculate_final_score_percent, calculate_problem_score, reconcile_expired_sessions};
use app::services::curriculum::load_ordered_curriculum;
use app::services::grading::{RESULT_MARKER, extract_function_name};
use app::services::runner::check_runner_health;
use laravel::http::client;
use laravel::testing::prelude::*;
use serde_json::Value;

fn app_with_judge0() -> Application {
    app::testing::configure()
        .with_env("JUDGE0_URL", "http://judge0.test")
        .create()
}

fn app_without_judge0() -> Application {
    app::testing::configure().with_env("JUDGE0_URL", "").create()
}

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
async fn curriculum_seeder_populates_and_validates_all_40_p0_challenges_and_foundation_pack(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;

    let curriculum = load_ordered_curriculum().await?;
    assert_eq!(curriculum.items.len(), 40);
    assert_eq!(curriculum.topics.len(), 7);

    // Persisted curriculum order must match PRD §07 (not alphabetical, not reordered by difficulty).
    let first_four: Vec<&str> = curriculum
        .items
        .iter()
        .take(4)
        .map(|item| item.challenge.slug.as_str())
        .collect();
    assert_eq!(
        first_four,
        vec!["odd-or-even", "fizzbuzz", "fibonacci-sequence", "prime-number"]
    );

    // Validate starter functions, reference/known-wrong solutions, and JSON test cases across all 40 challenges.
    for (idx, item) in curriculum.items.iter().enumerate() {
        assert_eq!(item.number, idx + 1);
        let fn_name = extract_function_name(&item.version.function_signature);
        let expected_decl = format!("function {fn_name}(");

        let template = LanguageTemplate::first_where(
            LanguageTemplate::challenge_version_id.eq(item.version.id) & LanguageTemplate::language.eq("javascript"),
        )
        .await?
        .expect("javascript template exists");
        assert!(
            template.starter_code.contains(&expected_decl),
            "starter code for {} must declare {}",
            item.challenge.slug,
            expected_decl
        );

        let ref_sol = ReferenceSolution::first_where(
            ReferenceSolution::challenge_version_id.eq(item.version.id) & ReferenceSolution::kind.eq("reference"),
        )
        .await?
        .expect("reference solution exists");
        assert!(
            ref_sol.code.contains(&expected_decl),
            "reference code for {} must declare {}",
            item.challenge.slug,
            expected_decl
        );

        let wrong_sol = ReferenceSolution::first_where(
            ReferenceSolution::challenge_version_id.eq(item.version.id) & ReferenceSolution::kind.eq("known_wrong"),
        )
        .await?
        .expect("known_wrong solution exists");
        assert!(
            wrong_sol.code.contains(&expected_decl),
            "known_wrong code for {} must declare {}",
            item.challenge.slug,
            expected_decl
        );

        let cases = TestCase::query()
            .filter(TestCase::challenge_version_id.eq(item.version.id))
            .get()
            .await?;
        let public_count = cases.iter().filter(|c| c.visibility == "public").count();
        let hidden_count = cases.iter().filter(|c| c.visibility == "hidden").count();
        assert!(public_count >= 1, "{} needs >= 1 public test", item.challenge.slug);
        assert!(hidden_count >= 1, "{} needs >= 1 hidden test", item.challenge.slug);

        for tc in cases {
            let parsed_input: Value = serde_json::from_str(&tc.input_json)
                .unwrap_or_else(|e| panic!("invalid input_json in {}: {e}", item.challenge.slug));
            assert!(
                parsed_input.is_array(),
                "input_json for {} must be a JSON array of arguments",
                item.challenge.slug
            );
            let _: Value = serde_json::from_str(&tc.expected_json)
                .unwrap_or_else(|e| panic!("invalid expected_json in {}: {e}", item.challenge.slug));
        }

        let hints = item.version.hint_levels.as_array().expect("hints array");
        assert_eq!(hints.len(), 3, "{} must have 3 hint levels", item.challenge.slug);
    }

    let pack = AssessmentPack::first_where(AssessmentPack::slug.eq("foundation-30"))
        .await?
        .expect("foundation-30 pack seeded");
    assert_eq!(pack.duration_sec, 1800);

    Ok(())
}

#[laravel::test(app = app_without_judge0)]
async fn assessment_start_is_blocked_when_runner_is_unavailable(app: Application) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;

    let learner = User::factory().create().await?;
    let pack = AssessmentPack::first_where(AssessmentPack::slug.eq("foundation-30"))
        .await?
        .expect("foundation pack");

    app.post(format!("/app/assessments/{}/sessions", pack.id))
        .acting_as(&learner)
        .await
        .assert_redirect();

    let count = AssessmentSession::query()
        .filter(AssessmentSession::user_id.eq(learner.id))
        .count()
        .await?;
    assert_eq!(count, 0, "timed assessment must not start when runner is offline");

    Ok(())
}

#[laravel::test(app = app_with_judge0)]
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
        .post(format!("/app/assessments/{}/sessions", pack.id))
        .acting_as(&learner)
        .await;
    start_res.assert_redirect();

    let session = AssessmentSession::first_where(AssessmentSession::user_id.eq(learner.id))
        .await?
        .expect("session created");
    assert_eq!(session.status, "active");

    // Duplicate start redirects idempotently to the same active session
    app.post(format!("/app/assessments/{}/sessions", pack.id))
        .acting_as(&learner)
        .await
        .assert_redirect_to(format!("/app/assessments/{}", session.id));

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

    app.post(format!("/app/api/challenges/{}/hints/1", fizz_v1.id))
        .acting_as(&learner)
        .await
        .assert_forbidden();

    app.post(format!("/app/api/challenges/{}/editorial/reveal", fizz_v1.id))
        .acting_as(&learner)
        .await
        .assert_forbidden();

    // Saving draft before deadline succeeds
    app.put(format!("/app/api/assessments/{}/answers/{}", session.id, fizz_v1.id))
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
    app.put(format!("/app/api/assessments/{}/answers/{}", session.id, fizz_v1.id))
        .acting_as(&learner)
        .json(json!({
            "source": "late edit",
            "expected_revision": 2
        }))
        .await
        .assert_status(409);

    app.post(format!("/app/api/assessments/{}/submit/{}", session.id, fizz_v1.id))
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
    app.get(format!("/app/results/{}", session.id))
        .acting_as(&learner)
        .await
        .assert_ok();

    app.get(format!("/app/results/{}", session.id))
        .acting_as(&other_user)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test(app = app_with_judge0)]
async fn runner_outage_during_active_assessment_marks_incomplete_without_grading_wrong(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;

    let learner = User::factory().create().await?;
    let pack = AssessmentPack::first_where(AssessmentPack::slug.eq("foundation-30"))
        .await?
        .expect("foundation pack");

    app.post(format!("/app/assessments/{}/sessions", pack.id))
        .acting_as(&learner)
        .await
        .assert_redirect();

    let session = AssessmentSession::first_where(AssessmentSession::user_id.eq(learner.id))
        .await?
        .expect("session created");

    let fizz = Challenge::first_where(Challenge::slug.eq("fizzbuzz"))
        .await?
        .expect("fizzbuzz");
    let fizz_v1 = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(fizz.id))
        .await?
        .expect("fizzbuzz v1");

    // Simulate runner outage mid-assessment
    let _http = client::fake().with("judge0.test/submissions*", client::failed_connection());

    app.post(format!("/app/api/assessments/{}/submit/{}", session.id, fizz_v1.id))
        .acting_as(&learner)
        .json(json!({
            "source": "function fizzBuzz(n) { return []; }",
            "mode": "submit",
            "idempotency_key": "outage-assess-1"
        }))
        .await
        .assert_status(202);

    app.post(format!("/app/api/assessments/{}/finish", session.id))
        .acting_as(&learner)
        .await
        .assert_ok()
        .assert_json(json!({
            "status": "incomplete",
        }));

    let finalized = AssessmentSession::find_or_fail(session.id).await?;
    assert_eq!(finalized.status, "incomplete");
    assert!(
        finalized.score_percent.is_none(),
        "infra outage must mark session incomplete rather than score zero"
    );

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

    app.get("/admin/executions").acting_as(&admin).await.assert_ok();

    Ok(())
}

#[laravel::test]
async fn runner_health_check_detects_ready_mismatch_and_unreachable_states(_app: Application) -> laravel::Result<()> {
    let unconfigured = Judge0 {
        url: None,
        api_key: None,
        api_host: None,
        js_language_id: 63,
    };
    let h0 = check_runner_health(&unconfigured).await;
    assert!(!h0.configured);
    assert!(!h0.reachable);

    {
        let _http = client::fake()
            .with("judge0.test/about", json!({ "version": "1.13.1" }))
            .with(
                "judge0.test/languages",
                json!([
                    { "id": 63, "name": "JavaScript (Node.js 12.14.0)" },
                    { "id": 71, "name": "Python (3.8.1)" }
                ]),
            );

        let matching = Judge0 {
            url: Some("http://judge0.test".to_owned()),
            api_key: None,
            api_host: None,
            js_language_id: 63,
        };
        let h_ok = check_runner_health(&matching).await;
        assert!(h_ok.reachable);
        assert!(h_ok.language_valid);
        assert_eq!(h_ok.version.as_deref(), Some("1.13.1"));

        let mismatched = Judge0 {
            url: Some("http://judge0.test".to_owned()),
            api_key: None,
            api_host: None,
            js_language_id: 102,
        };
        let h_bad = check_runner_health(&mismatched).await;
        assert!(h_bad.reachable);
        assert!(!h_bad.language_valid);
        assert_eq!(h_bad.suggested_js_id, Some(63));
    }

    {
        let _http = client::fake().with("judge0.test/*", client::failed_connection());
        let offline = Judge0 {
            url: Some("http://judge0.test".to_owned()),
            api_key: None,
            api_host: None,
            js_language_id: 63,
        };
        let h_off = check_runner_health(&offline).await;
        assert!(h_off.configured);
        assert!(!h_off.reachable);
    }

    Ok(())
}

#[laravel::test(app = app_with_judge0)]
async fn admin_validate_version_and_challenges_validate_cli_work_end_to_end(app: Application) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;

    // Static contract validation CLI verifies all 40 seeded challenges
    app.command("challenges:validate --contract-only")
        .await
        .assert_successful()
        .assert_error_output_contains("40/40");

    let learner = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;
    let challenge = Challenge::first_where(Challenge::slug.eq("odd-or-even"))
        .await?
        .expect("odd-or-even");
    let version = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(challenge.id))
        .await?
        .expect("odd-or-even v1");

    // Learner cannot trigger admin validation
    app.post(format!("/admin/versions/{}/validate", version.id))
        .acting_as(&learner)
        .await
        .assert_forbidden();

    // Odd or Even has 5 cases: reference passes 5/5, known_wrong fails on [-3] (returns "even")
    let _http = client::fake().with(
        "judge0.test/submissions*",
        client::sequence()
            // Reference solution (5 cases)
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"odd\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"odd\"\n"), "time": "0.01", "memory": 4096 }))
            // Known-wrong solution (fails [-3] with "even")
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"odd\"\n"), "time": "0.01", "memory": 4096 })),
    );

    app.post(format!("/admin/versions/{}/validate", version.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    let ref_sol = ReferenceSolution::first_where(
        ReferenceSolution::challenge_version_id.eq(version.id) & ReferenceSolution::kind.eq("reference"),
    )
    .await?
    .expect("reference solution");
    assert!(ref_sol.validated_at.is_some(), "validated_at must be persisted");

    let target_id = version.id.to_string();
    let audited = AuditLog::query()
        .filter(AuditLog::action.eq("challenge_version.validated") & AuditLog::target_id.eq(target_id.as_str()))
        .exists()
        .await?;
    assert!(audited, "validation action must be logged in audit_logs");

    Ok(())
}
