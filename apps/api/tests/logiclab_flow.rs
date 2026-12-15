use app::models::{Challenge, ChallengeVersion, ReviewItem, User, UserChallengeProgress};
use app::seeders;
use app::services::grading::RESULT_MARKER;
use laravel::http::client;
use laravel::testing::prelude::*;

fn app_with_judge0() -> Application {
    app::testing::configure()
        .with_env("JUDGE0_URL", "http://judge0.test")
        .create()
}

fn app_without_judge0() -> Application {
    app::testing::configure().with_env("JUDGE0_URL", "").create()
}

#[laravel::test]
async fn learner_can_register_onboard_and_open_challenges_without_leaking_hidden_fixtures(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;

    let response = app
        .post("/register")
        .form([
            ("name", "Budi Santoso"),
            ("email", "budi@example.com"),
            ("password", "secret1234"),
            ("password_confirmation", "secret1234"),
        ])
        .await;

    response.assert_redirect_to("/onboarding");

    app.post("/onboarding")
        .with_cookies_from(&response)
        .form([
            ("target_role", "backend_developer"),
            ("preferred_language", "javascript"),
            ("daily_budget_minutes", "30"),
            ("experience_level", "beginner"),
            ("timezone", "Asia/Jakarta"),
        ])
        .await
        .assert_redirect_to("/app");

    app.get("/app")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_see("Odd or Even");

    let workspace = app.get("/app/challenges/fizzbuzz").with_cookies_from(&response).await;

    workspace
        .assert_ok()
        .assert_see("FizzBuzz")
        // Hidden test case n=30 expected output & editorial reference must not leak before reveal
        .assert_dont_see("i % 15 === 0")
        .assert_dont_see("combined_divisors")
        .assert_dont_see("[30]");

    Ok(())
}

#[laravel::test]
async fn drafts_detect_stale_revision_conflicts(app: Application) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;
    let user = User::factory().create().await?;
    let challenge = Challenge::first_where(Challenge::slug.eq("fizzbuzz"))
        .await?
        .expect("seeded fizzbuzz");
    let version = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(challenge.id))
        .await?
        .expect("seeded fizzbuzz v1");

    let first = app
        .put(format!("/app/api/drafts/{}/javascript", version.id))
        .acting_as(&user)
        .json(json!({ "source": "function fizzBuzz(n) { return ['1']; }" }))
        .await;
    first.assert_ok().assert_json(json!({ "revision": 1 }));

    let second = app
        .put(format!("/app/api/drafts/{}/javascript", version.id))
        .acting_as(&user)
        .json(json!({
            "source": "function fizzBuzz(n) { return ['1','2']; }",
            "expected_revision": 1
        }))
        .await;
    second.assert_ok().assert_json(json!({ "revision": 2 }));

    // Stale tab still sending expected_revision = 1 gets 409 Conflict
    app.put(format!("/app/api/drafts/{}/javascript", version.id))
        .acting_as(&user)
        .json(json!({
            "source": "stale edit",
            "expected_revision": 1
        }))
        .await
        .assert_status(409)
        .assert_json(json!({ "code": "draft_conflict", "latestRevision": 2 }));

    Ok(())
}

#[laravel::test(app = app_without_judge0)]
async fn unconfigured_runner_reports_service_unavailable_without_penalizing_progress(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;
    let user = User::factory().create().await?;
    let challenge = Challenge::first_where(Challenge::slug.eq("fizzbuzz"))
        .await?
        .expect("seeded fizzbuzz");
    let version = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(challenge.id))
        .await?
        .expect("seeded fizzbuzz v1");

    let submit_res = app
        .post("/app/api/submissions")
        .acting_as(&user)
        .json(json!({
            "challenge_version_id": version.id,
            "language": "javascript",
            "source": "function fizzBuzz(n) { return []; }",
            "idempotency_key": "unavail-key-1"
        }))
        .await;

    submit_res.assert_status(202);
    let submission_id = submit_res.json()["submissionId"].as_u64().unwrap();

    app.get(format!("/app/api/executions/{submission_id}"))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_json(json!({ "status": "service_unavailable" }));

    let progress = UserChallengeProgress::first_where(UserChallengeProgress::user_id.eq(user.id)).await?;
    assert!(progress.is_none(), "infra failure must not record failed solve");

    Ok(())
}

#[laravel::test(app = app_with_judge0)]
async fn submit_grades_deterministically_updates_progress_and_protects_hidden_cases_and_ownership(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;
    let learner_a = User::factory().create().await?;
    let learner_b = User::factory().create().await?;

    let challenge = Challenge::first_where(Challenge::slug.eq("odd-or-even"))
        .await?
        .expect("seeded odd-or-even");
    let version = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(challenge.id))
        .await?
        .expect("seeded odd-or-even v1");

    // Odd or Even has 5 cases: [4]->"even", [-3]->"odd", [0]->"even", [-8]->"even", [999999999]->"odd"
    let _http = client::fake().with(
        "judge0.test/submissions*",
        client::sequence()
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"odd\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"even\"\n"), "time": "0.01", "memory": 4096 }))
            .push(json!({ "status": { "id": 3 }, "stdout": format!("{RESULT_MARKER}\"odd\"\n"), "time": "0.01", "memory": 4096 })),
    );

    let submit_res = app
        .post("/app/api/submissions")
        .acting_as(&learner_a)
        .json(json!({
            "challenge_version_id": version.id,
            "language": "javascript",
            "source": "function oddOrEven(n) { return n % 2 === 0 ? 'even' : 'odd'; }",
            "idempotency_key": "odd-even-ok-1"
        }))
        .await;

    submit_res.assert_status(202);
    let submission_id = submit_res.json()["submissionId"].as_u64().unwrap();

    // Owner sees accepted result, and hidden cases never expose actual/expected values
    let exec_res = app
        .get(format!("/app/api/executions/{submission_id}"))
        .acting_as(&learner_a)
        .await;
    exec_res.assert_ok().assert_json(json!({
        "status": "accepted",
        "passedCount": 5,
        "totalCount": 5,
    }));

    let cases = exec_res.json()["cases"].as_array().cloned().unwrap();
    let hidden_cases: Vec<_> = cases.iter().filter(|c| c["visibility"] == "hidden").collect();
    assert_eq!(hidden_cases.len(), 3);
    for hidden in hidden_cases {
        assert!(hidden["actual"].is_null());
        assert!(hidden["expected"].is_null());
        assert!(hidden["stderr"].is_null());
    }

    // Progress and 3-day spaced-repetition review scheduled
    let progress = UserChallengeProgress::first_where(
        UserChallengeProgress::user_id.eq(learner_a.id) & UserChallengeProgress::challenge_id.eq(challenge.id),
    )
    .await?
    .expect("progress created");
    assert!(progress.first_accepted_at.is_some());
    assert!(progress.independent_first_solve);

    let review =
        ReviewItem::first_where(ReviewItem::user_id.eq(learner_a.id) & ReviewItem::challenge_version_id.eq(version.id))
            .await?
            .expect("review item created");
    assert_eq!(review.interval_days, 3);

    // IDOR check: another user cannot read Learner A's execution
    app.get(format!("/app/api/executions/{submission_id}"))
        .acting_as(&learner_b)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn hints_unlock_sequentially_and_admin_routes_enforce_role(app: Application) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;
    let learner = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;

    let challenge = Challenge::first_where(Challenge::slug.eq("fizzbuzz"))
        .await?
        .expect("seeded fizzbuzz");
    let version = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(challenge.id))
        .await?
        .expect("seeded fizzbuzz v1");

    // Level 2 before level 1 rejected
    app.post(format!("/app/api/challenges/{}/hints/2", version.id))
        .acting_as(&learner)
        .await
        .assert_status(409);

    // Level 1 then level 2 succeeds
    app.post(format!("/app/api/challenges/{}/hints/1", version.id))
        .acting_as(&learner)
        .await
        .assert_ok();
    app.post(format!("/app/api/challenges/{}/hints/2", version.id))
        .acting_as(&learner)
        .await
        .assert_ok();

    // Admin access control
    app.get("/admin/challenges")
        .acting_as(&learner)
        .await
        .assert_forbidden();
    app.get("/admin/challenges").acting_as(&admin).await.assert_ok();

    Ok(())
}

#[laravel::test(app = app_without_judge0)]
async fn learner_dashboard_hides_env_details_keeps_draft_status_consistent_and_paginates(
    app: Application,
) -> laravel::Result<()> {
    app.seed(seeders::curriculum).await;
    let user = User::factory().create().await?;

    // Today page must not leak technical env configuration details when runner is offline.
    app.get("/app")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_see("Odd or Even")
        .assert_dont_see("JUDGE0_URL")
        .assert_dont_see(".env");

    // Challenge list page 1 and page 2 paginate the 40 seeded challenges (15 per page).
    app.get("/app/challenges")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_see("Odd or Even")
        .assert_see("\"totalPages\":3")
        .assert_see("\"totalFiltered\":40");

    app.get("/app/challenges?page=2")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_see("\"currentPage\":2")
        .assert_see("\"from\":16")
        .assert_see("\"to\":30");

    // Saving a draft on fizzbuzz must consistently mark it in_progress on /app/challenges
    // and promote it as the continue-learning nextAction on /app Today.
    let challenge = Challenge::first_where(Challenge::slug.eq("fizzbuzz"))
        .await?
        .expect("seeded fizzbuzz");
    let version = ChallengeVersion::first_where(ChallengeVersion::challenge_id.eq(challenge.id))
        .await?
        .expect("seeded fizzbuzz v1");

    app.put(format!("/app/api/drafts/{}/javascript", version.id))
        .acting_as(&user)
        .json(json!({ "source": "function fizzBuzz(n) { return []; }" }))
        .await
        .assert_ok();

    app.get("/app/challenges?status=in_progress")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_see("FizzBuzz")
        .assert_see("\"has_draft\":true")
        .assert_see("\"totalFiltered\":1");

    app.get("/app")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_see("FizzBuzz")
        .assert_see("\"kind\":\"continue\"")
        .assert_see("\"activeDraftCount\":1");

    Ok(())
}
