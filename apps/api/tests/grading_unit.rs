use app::services::grading::{
    RESULT_MARKER, build_javascript_harness, compare_json_values, extract_function_name,
    next_review_interval_days, parse_harness_output, sanitize_output,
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
    let harness = build_javascript_harness(
        "function fizzBuzz(n) { return []; }",
        "fizzBuzz",
        "[15]",
    );

    assert!(harness.contains("fizzBuzz"));
    assert!(harness.contains(RESULT_MARKER));
    assert!(!harness.contains("FizzBuzz"));
}

#[laravel::test]
fn parses_harness_output_ignoring_user_console_logs() {
    let stdout = format!(
        "debug line 1\ndebug line 2\n{RESULT_MARKER}[\"1\",\"2\",\"Fizz\"]\n"
    );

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
