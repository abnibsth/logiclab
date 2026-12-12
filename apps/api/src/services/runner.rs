use laravel::http::client;
use laravel::prelude::*;
use serde::Deserialize;
use serde_json::json;

use crate::config::services::Judge0;
use crate::services::grading::{MAX_SANITIZED_BYTES, sanitize_output};

#[derive(Debug, Clone)]
pub enum RunnerOutcome {
    Executed {
        stdout: String,
        stderr: String,
        runtime_ms: Option<i32>,
        memory_kb: Option<i32>,
    },
    CompilationError {
        message: String,
    },
    RuntimeError {
        stderr: String,
        runtime_ms: Option<i32>,
        memory_kb: Option<i32>,
    },
    TimeLimitExceeded {
        runtime_ms: Option<i32>,
    },
    MemoryLimitExceeded {
        memory_kb: Option<i32>,
    },
    ServiceUnavailable {
        message: String,
    },
    SystemError {
        message: String,
    },
}

#[derive(Debug, Deserialize)]
struct Judge0Status {
    id: u32,
    description: Option<String>,
}

#[derive(Debug, Deserialize)]
struct Judge0Response {
    stdout: Option<String>,
    stderr: Option<String>,
    compile_output: Option<String>,
    message: Option<String>,
    time: Option<String>,
    memory: Option<i32>,
    status: Judge0Status,
}

pub async fn execute_javascript(config: &Judge0, harness_source: &str) -> RunnerOutcome {
    let Some(base_url) = config
        .url
        .as_deref()
        .map(str::trim)
        .filter(|url| !url.is_empty())
    else {
        return RunnerOutcome::ServiceUnavailable {
            message: "Layanan eksekusi kode terisolasi (Judge0) belum dikonfigurasi pada server ini. Draft kode kamu tetap tersimpan."
                .to_owned(),
        };
    };

    let endpoint = format!(
        "{}/submissions?base64_encoded=false&wait=true",
        base_url.trim_end_matches('/')
    );

    let mut request = client::post(&endpoint)
        .accept_json()
        .timeout(12.seconds())
        .json(json!({
            "source_code": harness_source,
            "language_id": config.js_language_id,
            "cpu_time_limit": 2.0,
            "wall_time_limit": 5.0,
            "memory_limit": 262144,
            "enable_network": false,
        }));

    if let Some(api_key) = config.api_key.as_deref().filter(|key| !key.is_empty()) {
        request = request.header("X-Auth-Token", api_key);
        if config.api_host.as_deref().is_some_and(|h| !h.is_empty()) {
            request = request.header("X-RapidAPI-Key", api_key);
        }
    }

    if let Some(api_host) = config.api_host.as_deref().filter(|host| !host.is_empty()) {
        request = request.header("X-RapidAPI-Host", api_host);
    }

    let response = match request.await {
        Ok(response) => response,
        Err(error) => {
            tracing::warn!(%error, "judge0 runner request failed");
            return RunnerOutcome::ServiceUnavailable {
                message: "Kode belum berhasil dijalankan karena layanan eksekusi tidak dapat dijangkau. Draft tetap tersimpan."
                    .to_owned(),
            };
        }
    };

    if !response.successful() {
        tracing::warn!(status = %response.status(), "judge0 runner returned non-2xx");
        return RunnerOutcome::SystemError {
            message: format!(
                "Layanan eksekusi mengembalikan status {}. Coba ulangi beberapa saat lagi.",
                response.status().as_u16()
            ),
        };
    }

    let payload: Judge0Response = match response.json() {
        Ok(payload) => payload,
        Err(error) => {
            tracing::warn!(%error, "judge0 runner payload decode failed");
            return RunnerOutcome::SystemError {
                message: "Respons layanan eksekusi tidak dapat diproses.".to_owned(),
            };
        }
    };

    let runtime_ms = payload
        .time
        .as_deref()
        .and_then(|s| s.parse::<f64>().ok())
        .map(|seconds| (seconds * 1000.0).round() as i32);

    match payload.status.id {
        3 | 4 => RunnerOutcome::Executed {
            stdout: payload.stdout.unwrap_or_default(),
            stderr: sanitize_output(payload.stderr.as_deref().unwrap_or_default(), MAX_SANITIZED_BYTES),
            runtime_ms,
            memory_kb: payload.memory,
        },
        5 => RunnerOutcome::TimeLimitExceeded { runtime_ms },
        6 => RunnerOutcome::CompilationError {
            message: sanitize_output(
                payload
                    .compile_output
                    .as_deref()
                    .or(payload.stderr.as_deref())
                    .unwrap_or("Kesalahan sintaks."),
                MAX_SANITIZED_BYTES,
            ),
        },
        7..=12 => {
            let desc = payload.status.description.unwrap_or_else(|| "Runtime error".to_owned());
            let detail = payload
                .stderr
                .as_deref()
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(&desc);

            if desc.to_lowercase().contains("memory") {
                RunnerOutcome::MemoryLimitExceeded {
                    memory_kb: payload.memory,
                }
            } else {
                RunnerOutcome::RuntimeError {
                    stderr: sanitize_output(detail, MAX_SANITIZED_BYTES),
                    runtime_ms,
                    memory_kb: payload.memory,
                }
            }
        }
        _ => RunnerOutcome::SystemError {
            message: sanitize_output(
                payload
                    .message
                    .as_deref()
                    .or(payload.status.description.as_deref())
                    .unwrap_or("Terjadi gangguan internal pada runner."),
                MAX_SANITIZED_BYTES,
            ),
        },
    }
}
