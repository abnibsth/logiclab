use laravel::config::Section;
use laravel::console::{Console, command};

use crate::config::services::Judge0;
use crate::services::curriculum::load_ordered_curriculum;
use crate::services::runner::check_runner_health;
use crate::services::validation::{
    run_runtime_isolation_checks, validate_version_contract, validate_version_with_runner,
};

/// Audit and validate published challenges against their contract and isolated Judge0 runner.
#[command("challenges:validate")]
pub async fn validate_challenges(
    /// Validate only a single challenge by slug.
    #[arg(long)]
    slug: Option<String>,
    /// Validate static contracts and JSON test cases without invoking Judge0.
    #[arg(long)]
    contract_only: bool,
    /// Skip runtime timeout/output isolation probes before running challenge suites.
    #[arg(long)]
    skip_isolation: bool,
    judge0: Section<Judge0>,
    console: &mut Console,
) -> laravel::Result<u8> {
    let curriculum = load_ordered_curriculum().await?;
    let targets: Vec<_> = curriculum
        .items
        .into_iter()
        .filter(|item| slug.as_deref().is_none_or(|wanted| item.challenge.slug == wanted))
        .collect();

    if targets.is_empty() {
        console.error("Tidak ada soal terbit yang cocok untuk divalidasi.");
        return Ok(1);
    }

    if !contract_only {
        let health = check_runner_health(&judge0).await;
        if !health.reachable || !health.language_valid {
            console.error(format!("Runner belum siap: {}", health.message));
            return Ok(1);
        }
        console.info(format!(
            "Runner aktif: {} (versi {})",
            health.message,
            health.version.as_deref().unwrap_or("unknown")
        ));

        if !skip_isolation {
            let iso = run_runtime_isolation_checks(&judge0).await;
            if !iso.passed {
                console.error("Probe isolasi runtime gagal:");
                for detail in iso.details {
                    console.error(format!("  - {detail}"));
                }
                return Ok(1);
            }
            console.success("Probe isolasi runtime lolos (timeout, batas output, isolasi sintaks).");
        }
    }

    let mut passed_total = 0usize;
    let mut failed_slugs = Vec::new();

    for item in &targets {
        let report = if contract_only {
            validate_version_contract(item.version.id).await?
        } else {
            validate_version_with_runner(&judge0, item.version.id).await?
        };

        if report.passed {
            passed_total += 1;
            if contract_only {
                console.line(format!(
                    "[PASS] #{:02} {} | kontrak & {} test case valid",
                    item.number, report.slug, report.reference_total
                ));
            } else {
                console.line(format!(
                    "[PASS] #{:02} {} | ref {}/{} | known_wrong ditolak ({}/{})",
                    item.number,
                    report.slug,
                    report.reference_passed,
                    report.reference_total,
                    report.known_wrong_passed,
                    report.known_wrong_total
                ));
            }
        } else {
            failed_slugs.push(report.slug.clone());
            console.error(format!("[FAIL] #{:02} {}", item.number, report.slug));
            for err in report.contract_errors {
                console.error(format!("  - kontrak: {err}"));
            }
            if let Some(infra) = report.infra_error {
                console.error(format!("  - runner: {infra}"));
            }
            for detail in report.failure_details {
                console.error(format!("  - {detail}"));
            }
        }
    }

    let total = targets.len();
    if failed_slugs.is_empty() {
        console.success(format!("Seluruh {passed_total}/{total} soal lolos validasi."));
        Ok(0)
    } else {
        console.error(format!(
            "{passed_total}/{total} lolos; {} gagal: {}",
            failed_slugs.len(),
            failed_slugs.join(", ")
        ));
        Ok(1)
    }
}
