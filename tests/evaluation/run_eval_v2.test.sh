#!/usr/bin/env bash
# Regression for evaluation summary counters, with no real inference.
set -euo pipefail

runner="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/run_eval_v2.sh"
tmp="$(mktemp -d)"
mkdir "$tmp/snapshots"
result_file=""
cleanup() {
    if [[ -n "$result_file" ]]; then
        rm -f -- "$result_file"
    fi
    rm -rf -- "$tmp"
}
trap cleanup EXIT

cat > "$tmp/caro-stub" <<'STUB'
#!/usr/bin/env bash
printf '%s\n' called >> "$CARO_TEST_CALLS"
case "$CARO_TEST_MODE" in
    missing) printf '%s\n' '{}' ;;
    null) printf '%s\n' '{"generated_command":null}' ;;
    number) printf '%s\n' '{"generated_command":42}' ;;
    array) printf '%s\n' '{"generated_command":[]}' ;;
    empty) printf '%s\n' '{"generated_command":""}' ;;
    blank) printf '%s\n' '{"generated_command":"  "}' ;;
    nul) printf '%s\n' '{"generated_command":"abc\u0000def"}' ;;
    malformed) printf '%s\n' 'not JSON' ;;
    multiple) printf '%s\n' '{"generated_command":"synthetic-result"}' '{"generated_command":"synthetic-result"}' ;;
    no-output) : ;;
    nonzero) printf '%s\n' '{"generated_command":"synthetic-result"}'; exit 7 ;;
    warning)
        printf '%s\n' 'synthetic warning' >&2
        printf '%s\n' '{"generated_command":"synthetic-result"}'
        ;;
    literal-null) printf '%s\n' '{"generated_command":"null"}' ;;
    *) printf '%s\n' '{"generated_command":"synthetic-result"}' ;;
esac
STUB
chmod +x "$tmp/caro-stub"
cat > "$tmp/mixed.json" <<'JSON'
{"test_cases":[{"id":"pass","prompt":"fixture A","expected_command":"synthetic-result"},{"id":"fail","prompt":"fixture B","expected_command":"other-result"}]}
JSON
cat > "$tmp/all-pass.json" <<'JSON'
{"test_cases":[{"id":"pass","prompt":"fixture A","expected_command":"synthetic-result"}]}
JSON
printf '%s\n' '{"test_cases":[]}' > "$tmp/empty.json"
printf '%s\n' '{"unrelated":[]}' > "$tmp/missing-array.json"
printf '%s\n' 'not JSON' > "$tmp/malformed.json"
cat "$tmp/all-pass.json" "$tmp/all-pass.json" > "$tmp/multiple-documents.json"

# Required string fields are validated for every record before any CLI call.
printf '%s\n' '{"test_cases":[{}]}' > "$tmp/empty-record.json"
printf '%s\n' '{"test_cases":[42]}' > "$tmp/nonobject-record.json"
jq -c '.test_cases += [{}]' "$tmp/all-pass.json" > "$tmp/mixed-invalid.json"
for field in id prompt expected_command; do
    jq -c --arg key "$field" 'del(.test_cases[0][$key])' "$tmp/all-pass.json" > "$tmp/$field-missing.json"
    jq -c --arg key "$field" '.test_cases[0][$key] = null' "$tmp/all-pass.json" > "$tmp/$field-null.json"
    jq -c --arg key "$field" '.test_cases[0][$key] = 42' "$tmp/all-pass.json" > "$tmp/$field-number.json"
    jq -c --arg key "$field" '.test_cases[0][$key] = ""' "$tmp/all-pass.json" > "$tmp/$field-empty.json"
    jq -c --arg key "$field" '.test_cases[0][$key] = "  "' "$tmp/all-pass.json" > "$tmp/$field-blank.json"
    jq -c --arg key "$field" '.test_cases[0][$key] = "abc\u0000def"' "$tmp/all-pass.json" > "$tmp/$field-nul.json"
done
jq -c '.test_cases[0].expected_command = "null"' "$tmp/all-pass.json" > "$tmp/expected-null-string.json"
jq -c '.test_cases[0].expected_command = "ERROR"' "$tmp/all-pass.json" > "$tmp/expected-error-string.json"

# Observe dataset opens; in failure mode emit a valid record and then fail
# extraction. Let a legacy separate preflight (-e) succeed so the test also
# exercises the older process-substitution failure.
real_jq="$(command -v jq)"
mkdir "$tmp/mock-jq"
cat > "$tmp/mock-jq/jq" <<'JQ'
#!/usr/bin/env bash
if [[ "${!#}" == "$JQ_TEST_DATASET" ]]; then
    printf '%s\n' read >> "$JQ_TEST_READS"
    if [[ "$JQ_TEST_MODE" == fail ]]; then
        case "$1" in
            -c|-ce|-ec)
                printf '%s\n' '{"id":"partial","prompt":"fixture partial","expected_command":"synthetic-result"}'
                exit 70
                ;;
        esac
    fi
fi
exec "$JQ_TEST_REAL" "$@"
JQ
chmod +x "$tmp/mock-jq/jq"

run_case() {
    local dataset="$1"
    local pid rc=0
    rm -f -- "$tmp/calls"
    TMPDIR="$tmp/snapshots" CARO_BIN="$tmp/caro-stub" CARO_TEST_CALLS="$tmp/calls" CARO_TEST_MODE="${CARO_TEST_MODE:-normal}" bash "$runner" "$dataset" > "$tmp/output" 2>&1 &
    pid=$!
    result_file="/tmp/caro_eval_results_${pid}.txt"
    wait "$pid" || rc=$?
    rm -f -- "$result_file"
    result_file=""
    if compgen -G "$tmp/snapshots/caro-eval-cases.*" >/dev/null; then
        printf 'Temporary extraction snapshot leaked\n' >&2
        exit 1
    fi
    return "$rc"
}
assert_count() {
    local label="$1" count="$2"
    if ! grep -Eq "^ *${label}: *${count}$" "$tmp/output"; then
        cat "$tmp/output" >&2
        printf 'Expected %s: %s\n' "$label" "$count" >&2
        exit 1
    fi
}

# The existing runner reports mixed command results without failing the
# invocation. This test checks truthful totals, not a new exit-code policy.
run_case "$tmp/mixed.json"
assert_count Total 2
assert_count Passed 1
assert_count Failed 1
run_case "$tmp/all-pass.json"
assert_count Total 1
assert_count Passed 1
assert_count Failed 0
assert_rejected() {
    local dataset="$1"
    if run_case "$dataset"; then
        cat "$tmp/output" >&2
        printf 'Invalid or unreadable dataset unexpectedly succeeded: %s\n' "$dataset" >&2
        exit 1
    fi
    if grep -Eq '^(Summary:|Results saved to:)' "$tmp/output" || [[ -e "$tmp/calls" ]]; then
        cat "$tmp/output" >&2
        printf 'Rejected input must not evaluate records or emit a completed summary\n' >&2
        exit 1
    fi
}

for dataset in "$tmp/empty.json" "$tmp/missing-array.json" "$tmp/malformed.json" \
    "$tmp/not-found.json" "$tmp/multiple-documents.json"; do
    assert_rejected "$dataset"
done

for dataset in "$tmp/empty-record.json" "$tmp/nonobject-record.json" "$tmp/mixed-invalid.json"; do
    assert_rejected "$dataset"
done
for field in id prompt expected_command; do
    for invalid in missing null number empty blank nul; do
        assert_rejected "$tmp/$field-$invalid.json"
    done
done

# Invalid output is a counted failure, even if an old error or null
# placeholder would have matched the expected string. Preserve report-only
# exit status for completed evaluations, independently of case success.
assert_failed_output() {
    local mode="$1" dataset="$2"
    CARO_TEST_MODE="$mode" run_case "$dataset"
    assert_count Total 1
    assert_count Passed 0
    assert_count Failed 1
    [[ "$(grep -c '^called$' "$tmp/calls")" == 1 ]]
}
for mode in missing null; do
    assert_failed_output "$mode" "$tmp/expected-null-string.json"
done
for mode in number array empty blank nul multiple no-output nonzero; do
    assert_failed_output "$mode" "$tmp/all-pass.json"
done
assert_failed_output malformed "$tmp/expected-error-string.json"

# Literal "null" is a legitimate string, unlike a missing/null JSON field.
CARO_TEST_MODE=literal-null run_case "$tmp/expected-null-string.json"
assert_count Total 1
assert_count Passed 1
assert_count Failed 0
# A diagnostic on stderr must not corrupt otherwise valid stdout JSON.
CARO_TEST_MODE=warning run_case "$tmp/all-pass.json"
assert_count Total 1
assert_count Passed 1
assert_count Failed 0

# The successful path opens the dataset once and evaluates the snapshot.
PATH="$tmp/mock-jq:$PATH" JQ_TEST_MODE=count JQ_TEST_REAL="$real_jq" \
    JQ_TEST_DATASET="$tmp/mixed.json" JQ_TEST_READS="$tmp/reads" run_case "$tmp/mixed.json"
assert_count Total 2
assert_count Passed 1
assert_count Failed 1
[[ "$(grep -c '^read$' "$tmp/reads")" == 1 ]]
rm -f -- "$tmp/reads"

# If jq emits a valid record but fails, no part of that extraction is usable.
PATH="$tmp/mock-jq:$PATH" JQ_TEST_MODE=fail JQ_TEST_REAL="$real_jq" \
    JQ_TEST_DATASET="$tmp/mixed.json" JQ_TEST_READS="$tmp/reads" assert_rejected "$tmp/mixed.json"
[[ "$(grep -c '^read$' "$tmp/reads")" == 1 ]]
printf '%s\n' 'PASS: evaluation counters, single-read schema validation, and valid CLI output (synthetic stub)'
