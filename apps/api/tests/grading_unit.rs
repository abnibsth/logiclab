use app::services::curriculum::format_relative_time_id;
use app::services::grading::{
    RESULT_MARKER, build_javascript_harness, build_javascript_harness_with_marker, compare_json_values,
    extract_function_name, next_review_interval_days, parse_harness_output, parse_harness_output_with_marker,
    sanitize_output,
};
use laravel::testing::prelude::*;

#[laravel::test]
fn extracts_function_names_from_signatures() {
    assert_eq!(extract_function_name("fizzBuzz(n)"), "fizzBuzz");
    assert_eq!(
        extract_function_name("function calculateTotal(subtotal, shippingFee)"),
        "calculateTotal"
    );
    assert_eq!(extract_function_name("twoSum(nums, target)"), "twoSum");
}

#[laravel::test]
fn javascript_harness_isolates_input_and_never_embeds_expected_values() {
    let harness = build_javascript_harness("function fizzBuzz(n) { return []; }", "fizzBuzz", "[15]");

    assert!(harness.contains("fizzBuzz"));
    assert!(harness.contains(RESULT_MARKER));
    assert!(!harness.contains("FizzBuzz"));
}

#[laravel::test]
fn parses_harness_output_ignoring_user_console_logs() {
    let stdout = format!("debug line 1\ndebug line 2\n{RESULT_MARKER}[\"1\",\"2\",\"Fizz\"]\n");

    let parsed = parse_harness_output(&stdout).expect("should parse result marker");
    assert_eq!(parsed, json!(["1", "2", "Fizz"]));

    let missing = parse_harness_output("only debug output");
    assert!(missing.is_err());

    let undef = parse_harness_output(&format!("{RESULT_MARKER}undefined\n"));
    assert!(undef.is_err());
}

#[laravel::test]
fn compares_json_values_deterministically() {
    assert!(compare_json_values(
        &json!({"total": 155000, "discount": 15000, "shipping": 20000}),
        &json!({"discount": 15000, "shipping": 20000, "total": 155000}),
        "json_exact"
    ));

    // Type mismatch must fail ("1" != 1)
    assert!(!compare_json_values(&json!(["1"]), &json!([1]), "json_exact"));

    // Unordered comparison only when explicitly requested
    assert!(compare_json_values(
        &json!([2, 1]),
        &json!([1, 2]),
        "json_unordered_array"
    ));
    assert!(!compare_json_values(&json!([2, 1]), &json!([1, 2]), "json_exact"));
}

#[laravel::test]
fn spaced_repetition_intervals_match_prd_contract() {
    assert_eq!(next_review_interval_days(0, false, false), 1);
    assert_eq!(next_review_interval_days(14, false, false), 1);
    assert_eq!(next_review_interval_days(0, true, true), 1);
    assert_eq!(next_review_interval_days(7, true, true), 1);

    assert_eq!(next_review_interval_days(0, true, false), 3);
    assert_eq!(next_review_interval_days(1, true, false), 3);
    assert_eq!(next_review_interval_days(3, true, false), 7);
    assert_eq!(next_review_interval_days(7, true, false), 14);
    assert_eq!(next_review_interval_days(14, true, false), 30);
    assert_eq!(next_review_interval_days(30, true, false), 30);
}

#[laravel::test]
fn sanitizes_and_truncates_output_safely() {
    let raw = "hello\x00world\x07\nok";
    assert_eq!(sanitize_output(raw, 64), "helloworld\nok");

    let long = "a".repeat(100);
    let truncated = sanitize_output(&long, 20);
    assert!(truncated.starts_with(&"a".repeat(20)));
    assert!(truncated.ends_with("...(terpotong)"));
}

#[laravel::test]
fn indonesian_relative_time_formats_past_and_future_consistently() {
    let base = laravel::now();
    let now_ts = base.timestamp();

    assert_eq!(
        format_relative_time_id(base.minus(20.seconds()).timestamp(), now_ts),
        "baru saja"
    );
    assert_eq!(
        format_relative_time_id(base.minus(5.minutes()).timestamp(), now_ts),
        "5 mnt lalu"
    );
    assert_eq!(
        format_relative_time_id(base.minus(3.hours()).timestamp(), now_ts),
        "3 jam lalu"
    );
    assert_eq!(
        format_relative_time_id(base.minus(2.days()).timestamp(), now_ts),
        "2 hari lalu"
    );

    assert_eq!(
        format_relative_time_id(base.plus(20.seconds()).timestamp(), now_ts),
        "sebentar lagi"
    );
    assert_eq!(
        format_relative_time_id(base.plus(15.minutes()).timestamp(), now_ts),
        "dalam 15 mnt"
    );
    assert_eq!(
        format_relative_time_id(base.plus(4.hours()).timestamp(), now_ts),
        "dalam 4 jam"
    );
    assert_eq!(
        format_relative_time_id(base.plus(3.days()).timestamp(), now_ts),
        "dalam 3 hari"
    );
}

#[laravel::test]
fn javascript_harness_freezes_runtime_helpers_and_supports_custom_markers() {
    let custom_marker = "__LL_NONCE_42__:";
    let harness =
        build_javascript_harness_with_marker("function add(a, b) { return a + b; }", "add", "[2,3]", custom_marker);

    assert!(harness.contains("Object.freeze("));
    assert!(harness.contains(custom_marker));

    let stdout = format!("user log\n{custom_marker}5\n");
    assert_eq!(parse_harness_output_with_marker(&stdout, custom_marker), Ok(json!(5)));
    assert!(parse_harness_output(&stdout).is_err());

    // Strict JSON equality treats -0.0 and 0 as numerically equal while rejecting "0" vs 0.
    let neg_zero: serde_json::Value = serde_json::from_str("-0.0").unwrap();
    assert!(compare_json_values(&neg_zero, &json!(0), "json_exact"));
    assert!(!compare_json_values(&json!("0"), &json!(0), "json_exact"));
}
