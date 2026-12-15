use serde_json::Value;

pub const RESULT_MARKER: &str = "__LOGICLAB_RESULT__:";
pub const MAX_SANITIZED_BYTES: usize = 2048;

pub fn extract_function_name(signature: &str) -> &str {
    let trimmed = signature.trim();
    let without_fn = trimmed.strip_prefix("function ").unwrap_or(trimmed).trim();

    without_fn
        .split('(')
        .next()
        .map(str::trim)
        .filter(|name| !name.is_empty())
        .unwrap_or("solution")
}

pub fn build_javascript_harness(user_source: &str, function_name: &str, input_json: &str) -> String {
    build_javascript_harness_with_marker(user_source, function_name, input_json, RESULT_MARKER)
}

pub fn build_javascript_harness_with_marker(
    user_source: &str,
    function_name: &str,
    input_json: &str,
    marker: &str,
) -> String {
    let encoded_args = serde_json::to_string(input_json).unwrap_or_else(|_| "\"[]\"".to_owned());
    let encoded_marker = serde_json::to_string(marker).unwrap_or_else(|_| "\"__LOGICLAB_RESULT__:\"".to_owned());

    // Capture stdout writer and JSON helpers before executing untrusted learner code so
    // monkey-patching JSON.stringify or process.stdout.write cannot corrupt result framing.
    format!(
        "const __llRuntime = (() => {{\n\
  const write = process.stdout.write.bind(process.stdout);\n\
  const parse = JSON.parse;\n\
  const stringify = JSON.stringify;\n\
  const isArray = Array.isArray;\n\
  return Object.freeze({{ write, parse, stringify, isArray }});\n\
}})();\n\n\
{user_source}\n\n\
;(() => {{\n\
  const __args = __llRuntime.parse({encoded_args});\n\
  if (typeof {function_name} !== 'function') {{\n\
    throw new Error('Fungsi {function_name} tidak ditemukan.');\n\
  }}\n\
  const __result = __llRuntime.isArray(__args) ? {function_name}(...__args) : {function_name}(__args);\n\
  __llRuntime.write('\\n' + {encoded_marker} + __llRuntime.stringify(__result) + '\\n');\n\
}})();\n"
    )
}

pub fn parse_harness_output(stdout: &str) -> Result<Value, String> {
    parse_harness_output_with_marker(stdout, RESULT_MARKER)
}

pub fn parse_harness_output_with_marker(stdout: &str, marker: &str) -> Result<Value, String> {
    let line = stdout
        .lines()
        .rev()
        .find_map(|line| line.strip_prefix(marker))
        .ok_or_else(|| "Output fungsi tidak valid atau tidak mengembalikan nilai.".to_owned())?;

    if line.trim() == "undefined" || line.trim().is_empty() {
        return Err("Fungsi mengembalikan undefined. Pastikan kamu menggunakan return.".to_owned());
    }

    serde_json::from_str::<Value>(line).map_err(|_| "Output fungsi tidak dapat diserialisasi sebagai JSON.".to_owned())
}

pub fn compare_json_values(actual: &Value, expected: &Value, comparison_mode: &str) -> bool {
    match comparison_mode {
        "json_unordered_array" => match (actual, expected) {
            (Value::Array(a), Value::Array(b)) if a.len() == b.len() => {
                let mut a_sorted: Vec<String> = a.iter().map(canonical_json).collect();
                let mut b_sorted: Vec<String> = b.iter().map(canonical_json).collect();
                a_sorted.sort();
                b_sorted.sort();
                a_sorted == b_sorted
            }
            _ => strict_json_eq(actual, expected),
        },
        _ => strict_json_eq(actual, expected),
    }
}

fn strict_json_eq(actual: &Value, expected: &Value) -> bool {
    match (actual, expected) {
        (Value::Null, Value::Null) => true,
        (Value::Bool(a), Value::Bool(b)) => a == b,
        (Value::String(a), Value::String(b)) => a == b,
        (Value::Number(a), Value::Number(b)) => {
            if a == b {
                return true;
            }
            match (a.as_f64(), b.as_f64()) {
                (Some(af), Some(bf)) => af == bf,
                _ => false,
            }
        }
        (Value::Array(a), Value::Array(b)) => {
            a.len() == b.len() && a.iter().zip(b.iter()).all(|(x, y)| strict_json_eq(x, y))
        }
        (Value::Object(a), Value::Object(b)) => {
            a.len() == b.len() && a.iter().all(|(k, v)| b.get(k).is_some_and(|bv| strict_json_eq(v, bv)))
        }
        _ => false,
    }
}

pub fn next_review_interval_days(current_interval: i32, accepted: bool, assisted: bool) -> i32 {
    if !accepted || assisted {
        return 1;
    }

    match current_interval {
        0 | 1 => 3,
        3 => 7,
        7 => 14,
        _ => 30,
    }
}

pub fn sanitize_output(raw: &str, max_bytes: usize) -> String {
    let cleaned: String = raw
        .chars()
        .filter(|ch| *ch == '\n' || *ch == '\t' || !ch.is_control())
        .collect();

    if cleaned.len() <= max_bytes {
        return cleaned;
    }

    let mut end = max_bytes;
    while end > 0 && !cleaned.is_char_boundary(end) {
        end -= 1;
    }

    format!("{}...(terpotong)", &cleaned[..end])
}

fn canonical_json(value: &Value) -> String {
    serde_json::to_string(value).unwrap_or_default()
}
