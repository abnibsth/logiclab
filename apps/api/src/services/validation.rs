use laravel::model::update;
use serde::Serialize;
use serde_json::Value;

use crate::config::services::Judge0;
use crate::models::{Challenge, ChallengeVersion, LanguageTemplate, ReferenceSolution, TestCase};
use crate::services::grading::{
    MAX_SANITIZED_BYTES, build_javascript_harness, compare_json_values, extract_function_name, parse_harness_output,
    sanitize_output,
};
use crate::services::runner::{RunnerOutcome, execute_javascript};

#[derive(Debug, Clone, Serialize)]
pub struct ChallengeValidationReport {
    pub version_id: u64,
    pub slug: String,
    pub title: String,
    pub contract_ok: bool,
    pub contract_errors: Vec<String>,
    pub runner_checked: bool,
    pub reference_passed: usize,
    pub reference_total: usize,
    pub reference_ok: bool,
    pub known_wrong_passed: usize,
    pub known_wrong_total: usize,
    pub known_wrong_rejected: bool,
    pub infra_error: Option<String>,
    pub failure_details: Vec<String>,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct RuntimeIsolationReport {
    pub timeout_enforced: bool,
    pub oversized_output_safe: bool,
    pub syntax_error_isolated: bool,
    pub details: Vec<String>,
    pub passed: bool,
}

pub async fn validate_version_contract(version_id: u64) -> laravel::Result<ChallengeValidationReport> {
    let version = ChallengeVersion::find_or_fail(version_id).await?;
    let slug = Challenge::find(version.challenge_id)
        .await?
        .map(|c| c.slug)
        .unwrap_or_else(|| format!("challenge-{}", version.challenge_id));

    let fn_name = extract_function_name(&version.function_signature);
    let expected_decl = format!("function {fn_name}(");
    let mut errors = Vec::new();

    let template = LanguageTemplate::first_where(
        LanguageTemplate::challenge_version_id.eq(version.id) & LanguageTemplate::language.eq("javascript"),
    )
    .await?;
    match &template {
        Some(tpl) => {
            if !tpl.starter_code.contains(expected_decl.as_str()) {
                errors.push(format!("Starter code tidak mendeklarasikan `{expected_decl}`."));
            }
        }
        None => errors.push("Template bahasa JavaScript belum tersedia.".to_owned()),
    }

    let references = ReferenceSolution::query()
        .filter(ReferenceSolution::challenge_version_id.eq(version.id) & ReferenceSolution::language.eq("javascript"))
        .get()
        .await?;

    let ref_solutions: Vec<&ReferenceSolution> = references.iter().filter(|r| r.kind == "reference").collect();
    if ref_solutions.is_empty() {
        errors.push("Minimal 1 solusi referensi wajib tersedia.".to_owned());
    } else if !ref_solutions.iter().all(|r| r.code.contains(expected_decl.as_str())) {
        errors.push(format!("Solusi referensi tidak mendeklarasikan `{expected_decl}`."));
    }

    let wrong_solutions: Vec<&ReferenceSolution> = references.iter().filter(|r| r.kind == "known_wrong").collect();
    if !wrong_solutions.is_empty() && !wrong_solutions.iter().all(|r| r.code.contains(expected_decl.as_str())) {
        errors.push(format!("Solusi known-wrong tidak mendeklarasikan `{expected_decl}`."));
    }

    let cases = TestCase::query()
        .filter(TestCase::challenge_version_id.eq(version.id))
        .order_by(TestCase::display_order)
        .get()
        .await?;

    let public_count = cases.iter().filter(|c| c.visibility == "public").count();
    let hidden_count = cases.iter().filter(|c| c.visibility == "hidden").count();
    let mandatory_count = cases.iter().filter(|c| c.mandatory).count();

    if public_count == 0 {
        errors.push("Minimal 1 public test case wajib tersedia.".to_owned());
    }
    if hidden_count == 0 {
        errors.push("Minimal 1 hidden test case wajib tersedia.".to_owned());
    }
    if mandatory_count == 0 {
        errors.push("Minimal 1 mandatory test case wajib tersedia.".to_owned());
    }

    for case in &cases {
        match serde_json::from_str::<Value>(&case.input_json) {
            Ok(Value::Array(_)) => {}
            Ok(_) => errors.push(format!(
                "Test case #{} ({}) input_json harus berupa JSON array argumen.",
                case.display_order, case.visibility
            )),
            Err(err) => errors.push(format!(
                "Test case #{} ({}) input_json tidak valid: {err}",
                case.display_order, case.visibility
            )),
        }

        if let Err(err) = serde_json::from_str::<Value>(&case.expected_json) {
            errors.push(format!(
                "Test case #{} ({}) expected_json tidak valid: {err}",
                case.display_order, case.visibility
            ));
        }
    }

    let contract_ok = errors.is_empty();
    Ok(ChallengeValidationReport {
        version_id: version.id,
        slug,
        title: version.title,
        contract_ok,
        contract_errors: errors,
        runner_checked: false,
        reference_passed: 0,
        reference_total: mandatory_count,
        reference_ok: false,
        known_wrong_passed: 0,
        known_wrong_total: mandatory_count,
        known_wrong_rejected: false,
        infra_error: None,
        failure_details: Vec::new(),
        passed: contract_ok,
    })
}

pub async fn validate_version_with_runner(
    judge0: &Judge0,
    version_id: u64,
) -> laravel::Result<ChallengeValidationReport> {
    let mut report = validate_version_contract(version_id).await?;
    if !report.contract_ok {
        report.passed = false;
        return Ok(report);
    }

    if !judge0.is_configured() {
        report.infra_error = Some("JUDGE0_URL belum dikonfigurasi pada server.".to_owned());
        report.passed = false;
        return Ok(report);
    }

    let version = ChallengeVersion::find_or_fail(version_id).await?;
    let fn_name = extract_function_name(&version.function_signature);

    let cases = TestCase::query()
        .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::mandatory.eq(true))
        .order_by(TestCase::display_order)
        .get()
        .await?;

    let mut solutions = ReferenceSolution::query()
        .filter(ReferenceSolution::challenge_version_id.eq(version.id) & ReferenceSolution::language.eq("javascript"))
        .get()
        .await?;

    let ref_code = solutions
        .iter()
        .find(|s| s.kind == "reference")
        .map(|s| s.code.clone())
        .unwrap_or_default();

    let wrong_code = solutions
        .iter()
        .find(|s| s.kind == "known_wrong")
        .map(|s| s.code.clone());

    report.runner_checked = true;
    report.reference_total = cases.len();

    let ref_run = run_suite_against_source(judge0, &ref_code, fn_name, &version.comparison_mode, &cases).await;
    if let Some(infra) = ref_run.infra_error {
        report.infra_error = Some(infra);
        report.passed = false;
        return Ok(report);
    }

    report.reference_passed = ref_run.passed_count;
    report.reference_ok = ref_run.passed_count == cases.len();
    if !report.reference_ok {
        for detail in ref_run.failures {
            report.failure_details.push(format!("[reference] {detail}"));
        }
    }

    if let Some(wrong_src) = wrong_code {
        report.known_wrong_total = cases.len();
        let wrong_run = run_suite_against_source(judge0, &wrong_src, fn_name, &version.comparison_mode, &cases).await;
        if let Some(infra) = wrong_run.infra_error {
            report.infra_error = Some(infra);
            report.passed = false;
            return Ok(report);
        }
        report.known_wrong_passed = wrong_run.passed_count;
        report.known_wrong_rejected = wrong_run.passed_count < cases.len();
        if !report.known_wrong_rejected {
            report.failure_details.push(
                "[known_wrong] Solusi salah yang disengaja lolos semua test case — tambahkan kasus uji yang menangkap bug tersebut."
                    .to_owned(),
            );
        }
    } else {
        report.known_wrong_total = 0;
        report.known_wrong_rejected = true;
    }

    report.passed = report.contract_ok && report.reference_ok && report.known_wrong_rejected;

    if report.passed {
        let now = laravel::now();
        for sol in &mut solutions {
            update!(sol {
                validated_at: now.clone()
            })
            .await?;
        }
    }

    Ok(report)
}

pub async fn run_runtime_isolation_checks(judge0: &Judge0) -> RuntimeIsolationReport {
    let mut details = Vec::new();

    // 1) Infinite loop must time out safely
    let loop_harness = build_javascript_harness("function loopForever() { while (true) {} }", "loopForever", "[]");
    let timeout_enforced = match execute_javascript(judge0, &loop_harness).await {
        RunnerOutcome::TimeLimitExceeded { .. } | RunnerOutcome::MemoryLimitExceeded { .. } => true,
        other => {
            details.push(format!("Probe infinite loop gagal: hasil {:?}", other));
            false
        }
    };

    // 2) Oversized stdout must stay bounded and never break result extraction
    let noisy_harness = build_javascript_harness(
        "function noisy() { console.log('a'.repeat(120000)); return 42; }",
        "noisy",
        "[]",
    );
    let oversized_output_safe = match execute_javascript(judge0, &noisy_harness).await {
        RunnerOutcome::Executed { stdout, .. } => {
            let bounded = sanitize_output(&stdout, MAX_SANITIZED_BYTES);
            let parsed_ok = parse_harness_output(&stdout).ok() == Some(serde_json::json!(42));
            let ok = bounded.len() <= MAX_SANITIZED_BYTES + 24 && parsed_ok;
            if !ok {
                details.push("Probe oversized output tidak terpotong atau gagal mem-parsing hasil 42.".to_owned());
            }
            ok
        }
        RunnerOutcome::RuntimeError { .. } | RunnerOutcome::MemoryLimitExceeded { .. } => {
            // Runner actively killed oversized stdout (e.g. SIGXFSZ) — also acceptable isolation.
            true
        }
        other => {
            details.push(format!("Probe oversized output gagal: hasil {:?}", other));
            false
        }
    };

    // 3) Syntax error must be isolated as CompilationError/RuntimeError
    let syntax_harness = build_javascript_harness("function broken( {", "broken", "[]");
    let syntax_error_isolated = match execute_javascript(judge0, &syntax_harness).await {
        RunnerOutcome::CompilationError { .. } | RunnerOutcome::RuntimeError { .. } => true,
        other => {
            details.push(format!("Probe syntax error gagal: hasil {:?}", other));
            false
        }
    };

    let passed = timeout_enforced && oversized_output_safe && syntax_error_isolated;
    RuntimeIsolationReport {
        timeout_enforced,
        oversized_output_safe,
        syntax_error_isolated,
        details,
        passed,
    }
}

struct SuiteRunResult {
    passed_count: usize,
    failures: Vec<String>,
    infra_error: Option<String>,
}

async fn run_suite_against_source(
    judge0: &Judge0,
    source: &str,
    fn_name: &str,
    comparison_mode: &str,
    cases: &[TestCase],
) -> SuiteRunResult {
    let mut passed_count = 0usize;
    let mut failures = Vec::new();

    for case in cases {
        let harness = build_javascript_harness(source, fn_name, &case.input_json);
        match execute_javascript(judge0, &harness).await {
            RunnerOutcome::ServiceUnavailable { message } | RunnerOutcome::SystemError { message } => {
                return SuiteRunResult {
                    passed_count,
                    failures,
                    infra_error: Some(message),
                };
            }
            RunnerOutcome::Executed { stdout, .. } => {
                let expected = serde_json::from_str::<Value>(&case.expected_json).unwrap_or(Value::Null);
                match parse_harness_output(&stdout) {
                    Ok(actual) => {
                        if compare_json_values(&actual, &expected, comparison_mode) {
                            passed_count += 1;
                        } else {
                            failures.push(format!(
                                "Kasus #{} ({}) mismatch: expected {}, actual {}",
                                case.display_order, case.category, case.expected_json, actual
                            ));
                        }
                    }
                    Err(err) => {
                        failures.push(format!(
                            "Kasus #{} ({}) parse error: {err}",
                            case.display_order, case.category
                        ));
                    }
                }
            }
            RunnerOutcome::CompilationError { message } => {
                failures.push(format!("Compilation error: {message}"));
                break;
            }
            RunnerOutcome::RuntimeError { stderr, .. } => {
                failures.push(format!(
                    "Kasus #{} ({}) runtime error: {stderr}",
                    case.display_order, case.category
                ));
            }
            RunnerOutcome::TimeLimitExceeded { .. } => {
                failures.push(format!(
                    "Kasus #{} ({}) time limit exceeded",
                    case.display_order, case.category
                ));
            }
            RunnerOutcome::MemoryLimitExceeded { .. } => {
                failures.push(format!(
                    "Kasus #{} ({}) memory limit exceeded",
                    case.display_order, case.category
                ));
            }
        }
    }

    SuiteRunResult {
        passed_count,
        failures,
        infra_error: None,
    }
}
