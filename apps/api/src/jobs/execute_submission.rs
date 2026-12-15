use laravel::config::Section;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::queue::{Queueable, job};

use crate::config::services::Judge0;
use crate::models::{
    CaseResult, ChallengeVersion, LearningEvent, ReviewItem, Submission, TestCase, UserChallengeProgress,
};
use crate::services::assessment::record_assessment_submission_score;
use crate::services::grading::{
    MAX_SANITIZED_BYTES, build_javascript_harness, compare_json_values, extract_function_name,
    next_review_interval_days, parse_harness_output, sanitize_output,
};
use crate::services::runner::{RunnerOutcome, execute_javascript};

#[derive(Queueable)]
pub struct ExecuteSubmission {
    pub submission_id: u64,
}

#[job(name = "logiclab.execute_submission", tries = 1, timeout = 2.minutes())]
impl ExecuteSubmission {
    async fn handle(self, judge0: Section<Judge0>) -> laravel::Result<()> {
        let Some(mut submission) = Submission::find(self.submission_id).await? else {
            return Ok(());
        };

        let Some(version) = ChallengeVersion::find(submission.challenge_version_id).await? else {
            update!(submission {
                status: "system_error",
                error_message: Some("Versi soal tidak ditemukan.".to_owned()),
                completed_at: laravel::now(),
            })
            .await?;
            return Ok(());
        };

        update!(submission { status: "running" }).await?;

        let function_name = extract_function_name(&version.function_signature);

        if submission.mode == "run" && submission.custom_input_json.is_some() {
            let custom_input = submission.custom_input_json.clone().unwrap_or_default();
            let harness = build_javascript_harness(&submission.source, function_name, &custom_input);
            let outcome = execute_javascript(&judge0, &harness).await;

            return finish_custom_run(submission, outcome).await;
        }

        let cases = if submission.mode == "run" {
            TestCase::query()
                .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::visibility.eq("public"))
                .order_by(TestCase::display_order)
                .get()
                .await?
        } else {
            TestCase::query()
                .filter(TestCase::challenge_version_id.eq(version.id) & TestCase::mandatory.eq(true))
                .order_by(TestCase::display_order)
                .get()
                .await?
        };

        if cases.is_empty() {
            update!(submission {
                status: "system_error",
                error_message: Some("Soal belum memiliki test case yang valid.".to_owned()),
                completed_at: laravel::now(),
            })
            .await?;
            return Ok(());
        }

        let total_count = cases.len() as i32;
        let mut passed_count = 0i32;
        let mut max_runtime_ms: Option<i32> = None;
        let mut max_memory_kb: Option<i32> = None;
        let mut final_status = "accepted";
        let mut top_error: Option<String> = None;

        for (index, case) in cases.iter().enumerate() {
            let harness = build_javascript_harness(&submission.source, function_name, &case.input_json);
            let outcome = execute_javascript(&judge0, &harness).await;
            let is_public = case.visibility == "public";

            match outcome {
                RunnerOutcome::ServiceUnavailable { message } => {
                    update!(submission {
                        status: "service_unavailable",
                        total_count,
                        error_message: Some(message),
                        completed_at: laravel::now(),
                    })
                    .await?;
                    if submission.mode == "submit" && submission.assessment_session_id.is_some() {
                        record_assessment_submission_score(&submission).await?;
                    }
                    return Ok(());
                }
                RunnerOutcome::SystemError { message } => {
                    update!(submission {
                        status: "system_error",
                        total_count,
                        error_message: Some(message),
                        completed_at: laravel::now(),
                    })
                    .await?;
                    if submission.mode == "submit" && submission.assessment_session_id.is_some() {
                        record_assessment_submission_score(&submission).await?;
                    }
                    return Ok(());
                }
                RunnerOutcome::CompilationError { message } => {
                    create!(CaseResult {
                        submission_id: submission.id,
                        test_case_id: Some(case.id),
                        visibility: &case.visibility,
                        category: &case.category,
                        outcome: "compilation_error",
                        sanitized_stderr: is_public.then_some(message.clone()),
                        display_order: (index + 1) as i32,
                    })
                    .await?;

                    final_status = "compilation_error";
                    top_error = Some(message);
                    break;
                }
                RunnerOutcome::TimeLimitExceeded { runtime_ms } => {
                    max_runtime_ms = merge_max(max_runtime_ms, runtime_ms);
                    create!(CaseResult {
                        submission_id: submission.id,
                        test_case_id: Some(case.id),
                        visibility: &case.visibility,
                        category: &case.category,
                        outcome: "time_limit",
                        runtime_ms,
                        display_order: (index + 1) as i32,
                    })
                    .await?;

                    if final_status == "accepted" {
                        final_status = "time_limit";
                        top_error = Some("Batas waktu eksekusi terlampaui.".to_owned());
                    }
                }
                RunnerOutcome::MemoryLimitExceeded { memory_kb } => {
                    max_memory_kb = merge_max(max_memory_kb, memory_kb);
                    create!(CaseResult {
                        submission_id: submission.id,
                        test_case_id: Some(case.id),
                        visibility: &case.visibility,
                        category: &case.category,
                        outcome: "memory_limit",
                        memory_kb,
                        display_order: (index + 1) as i32,
                    })
                    .await?;

                    if final_status == "accepted" {
                        final_status = "memory_limit";
                        top_error = Some("Batas memori terlampaui.".to_owned());
                    }
                }
                RunnerOutcome::RuntimeError {
                    stderr,
                    runtime_ms,
                    memory_kb,
                } => {
                    max_runtime_ms = merge_max(max_runtime_ms, runtime_ms);
                    max_memory_kb = merge_max(max_memory_kb, memory_kb);
                    create!(CaseResult {
                        submission_id: submission.id,
                        test_case_id: Some(case.id),
                        visibility: &case.visibility,
                        category: &case.category,
                        outcome: "runtime_error",
                        runtime_ms,
                        memory_kb,
                        sanitized_stderr: is_public.then_some(stderr.clone()),
                        display_order: (index + 1) as i32,
                    })
                    .await?;

                    if final_status == "accepted" {
                        final_status = "runtime_error";
                        top_error = if is_public {
                            Some(stderr)
                        } else {
                            Some("Terjadi runtime error pada hidden test case.".to_owned())
                        };
                    }
                }
                RunnerOutcome::Executed {
                    stdout,
                    stderr,
                    runtime_ms,
                    memory_kb,
                } => {
                    max_runtime_ms = merge_max(max_runtime_ms, runtime_ms);
                    max_memory_kb = merge_max(max_memory_kb, memory_kb);

                    let expected_value = serde_json::from_str(&case.expected_json).unwrap_or(serde_json::Value::Null);

                    match parse_harness_output(&stdout) {
                        Ok(actual_value) => {
                            let passed = compare_json_values(&actual_value, &expected_value, &version.comparison_mode);

                            if passed {
                                passed_count += 1;
                            } else if final_status == "accepted" {
                                final_status = "wrong_answer";
                            }

                            create!(CaseResult {
                                submission_id: submission.id,
                                test_case_id: Some(case.id),
                                visibility: &case.visibility,
                                category: &case.category,
                                outcome: if passed { "passed" } else { "wrong_answer" },
                                runtime_ms,
                                memory_kb,
                                sanitized_actual: is_public.then(|| {
                                    sanitize_output(
                                        &serde_json::to_string(&actual_value).unwrap_or_default(),
                                        MAX_SANITIZED_BYTES,
                                    )
                                }),
                                sanitized_expected: is_public
                                    .then(|| sanitize_output(&case.expected_json, MAX_SANITIZED_BYTES)),
                                sanitized_stderr: (is_public && !stderr.is_empty()).then_some(stderr),
                                display_order: (index + 1) as i32,
                            })
                            .await?;
                        }
                        Err(parse_error) => {
                            if final_status == "accepted" {
                                final_status = "wrong_answer";
                                top_error = Some(parse_error.clone());
                            }

                            create!(CaseResult {
                                submission_id: submission.id,
                                test_case_id: Some(case.id),
                                visibility: &case.visibility,
                                category: &case.category,
                                outcome: "wrong_answer",
                                runtime_ms,
                                memory_kb,
                                sanitized_stderr: is_public.then_some(parse_error),
                                display_order: (index + 1) as i32,
                            })
                            .await?;
                        }
                    }
                }
            }
        }

        update!(submission {
            status: final_status,
            passed_count,
            total_count,
            runtime_ms: max_runtime_ms,
            memory_kb: max_memory_kb,
            error_message: top_error,
            completed_at: laravel::now(),
        })
        .await?;

        if submission.mode == "submit" {
            if submission.assessment_session_id.is_some() {
                record_assessment_submission_score(&submission).await?;
            } else {
                record_learning_progress(&submission, &version, final_status == "accepted").await?;
            }
        }

        Ok(())
    }
}

async fn finish_custom_run(mut submission: Submission, outcome: RunnerOutcome) -> laravel::Result<()> {
    match outcome {
        RunnerOutcome::ServiceUnavailable { message } => {
            update!(submission {
                status: "service_unavailable",
                total_count: 1,
                error_message: Some(message),
                completed_at: laravel::now(),
            })
            .await?;
        }
        RunnerOutcome::SystemError { message } => {
            update!(submission {
                status: "system_error",
                total_count: 1,
                error_message: Some(message),
                completed_at: laravel::now(),
            })
            .await?;
        }
        RunnerOutcome::CompilationError { message } => {
            update!(submission {
                status: "compilation_error",
                total_count: 1,
                error_message: Some(message),
                completed_at: laravel::now(),
            })
            .await?;
        }
        RunnerOutcome::TimeLimitExceeded { runtime_ms } => {
            update!(submission {
                status: "time_limit",
                total_count: 1,
                runtime_ms,
                error_message: Some("Batas waktu eksekusi terlampaui.".to_owned()),
                completed_at: laravel::now(),
            })
            .await?;
        }
        RunnerOutcome::MemoryLimitExceeded { memory_kb } => {
            update!(submission {
                status: "memory_limit",
                total_count: 1,
                memory_kb,
                error_message: Some("Batas memori terlampaui.".to_owned()),
                completed_at: laravel::now(),
            })
            .await?;
        }
        RunnerOutcome::RuntimeError {
            stderr,
            runtime_ms,
            memory_kb,
        } => {
            update!(submission {
                status: "runtime_error",
                total_count: 1,
                runtime_ms,
                memory_kb,
                error_message: Some(stderr),
                completed_at: laravel::now(),
            })
            .await?;
        }
        RunnerOutcome::Executed {
            stdout,
            stderr,
            runtime_ms,
            memory_kb,
        } => {
            let parsed = parse_harness_output(&stdout);
            let actual_text = match &parsed {
                Ok(value) => Some(sanitize_output(
                    &serde_json::to_string(value).unwrap_or_default(),
                    MAX_SANITIZED_BYTES,
                )),
                Err(_) => None,
            };
            let error_text = parsed.err().or_else(|| (!stderr.is_empty()).then_some(stderr));

            create!(CaseResult {
                submission_id: submission.id,
                test_case_id: None::<u64>,
                visibility: "public",
                category: "custom",
                outcome: if actual_text.is_some() {
                    "executed"
                } else {
                    "runtime_error"
                },
                runtime_ms,
                memory_kb,
                sanitized_actual: actual_text.clone(),
                sanitized_stderr: error_text.clone(),
                display_order: 1,
            })
            .await?;

            update!(submission {
                status: if actual_text.is_some() {
                    "accepted"
                } else {
                    "runtime_error"
                },
                passed_count: i32::from(actual_text.is_some()),
                total_count: 1,
                runtime_ms,
                memory_kb,
                error_message: error_text,
                completed_at: laravel::now(),
            })
            .await?;
        }
    }

    Ok(())
}

async fn record_learning_progress(
    submission: &Submission,
    version: &ChallengeVersion,
    accepted: bool,
) -> laravel::Result<()> {
    let assisted = LearningEvent::query()
        .filter(
            LearningEvent::user_id.eq(submission.user_id)
                & LearningEvent::challenge_version_id.eq(version.id)
                & LearningEvent::event_type.is_in(["hint_unlocked", "editorial_revealed"]),
        )
        .exists()
        .await?;

    let existing_progress = UserChallengeProgress::query()
        .filter(
            UserChallengeProgress::user_id.eq(submission.user_id)
                & UserChallengeProgress::challenge_id.eq(version.challenge_id),
        )
        .first()
        .await?;

    match existing_progress {
        Some(mut progress) => {
            let next_attempts = progress.attempt_count + 1;
            let needs_first_accept = accepted && progress.first_accepted_at.is_none();
            let needs_version_link = accepted && progress.accepted_version_id.is_none();

            let mut updater = progress
                .update()
                .attempt_count(next_attempts)
                .last_status(&submission.status)
                .last_attempt_at(laravel::now());

            if needs_first_accept {
                updater = updater
                    .accepted_version_id(version.id)
                    .first_accepted_at(laravel::now())
                    .independent_first_solve(!assisted);
            } else if needs_version_link {
                updater = updater.accepted_version_id(version.id);
            }

            updater.await?;
        }
        None => {
            let mut builder = UserChallengeProgress::create()
                .user_id(submission.user_id)
                .challenge_id(version.challenge_id)
                .attempt_count(1)
                .last_status(&submission.status)
                .last_attempt_at(laravel::now());

            if accepted {
                builder = builder
                    .accepted_version_id(version.id)
                    .first_accepted_at(laravel::now())
                    .independent_first_solve(!assisted);
            }

            builder.await?;
        }
    }

    let existing_review = ReviewItem::query()
        .filter(ReviewItem::user_id.eq(submission.user_id) & ReviewItem::challenge_version_id.eq(version.id))
        .first()
        .await?;

    let reason = if !accepted {
        "Percobaan terakhir belum lolos"
    } else if assisted {
        "Selesai dengan bantuan hint/editorial"
    } else {
        "Jadwal pengulangan mandiri"
    };

    let now = laravel::now();
    let now_ts = now.timestamp();

    match existing_review {
        Some(mut item) => {
            let was_due = item.due_at <= now_ts;

            if !accepted || assisted {
                let next_days = next_review_interval_days(item.interval_days, accepted, assisted);
                let next_due = now.plus(next_days.days()).timestamp();
                update!(item {
                    due_at: next_due,
                    interval_days: next_days,
                    last_result: &submission.status,
                    reason,
                })
                .await?;
            } else if was_due {
                let next_days = next_review_interval_days(item.interval_days, true, false);
                let next_due = now.plus(next_days.days()).timestamp();
                let next_count = item.review_count + 1;
                update!(item {
                    due_at: next_due,
                    interval_days: next_days,
                    review_count: next_count,
                    last_result: &submission.status,
                    reason,
                })
                .await?;
            } else if item.last_result != "accepted" || item.interval_days <= 1 {
                let next_days = next_review_interval_days(item.interval_days, true, false);
                let next_due = now.plus(next_days.days()).timestamp();
                update!(item {
                    due_at: next_due,
                    interval_days: next_days,
                    last_result: &submission.status,
                    reason,
                })
                .await?;
            } else {
                // Already accepted independently and not yet due: preserve schedule & review_count.
                update!(item {
                    last_result: &submission.status,
                })
                .await?;
            }
        }
        None => {
            let next_days = next_review_interval_days(0, accepted, assisted);
            let next_due = now.plus(next_days.days()).timestamp();

            create!(ReviewItem {
                user_id: submission.user_id,
                challenge_version_id: version.id,
                due_at: next_due,
                interval_days: next_days,
                review_count: 0,
                last_result: &submission.status,
                reason,
            })
            .await?;
        }
    }

    Ok(())
}

fn merge_max(current: Option<i32>, next: Option<i32>) -> Option<i32> {
    match (current, next) {
        (Some(a), Some(b)) => Some(a.max(b)),
        (Some(a), None) => Some(a),
        (None, Some(b)) => Some(b),
        (None, None) => None,
    }
}
