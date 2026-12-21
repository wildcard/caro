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
printf '%s\n' '{"generated_command":"synthetic-result"}'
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
    TMPDIR="$tmp/snapshots" CARO_BIN="$tmp/caro-stub" CARO_TEST_CALLS="$tmp/calls" bash "$runner" "$dataset" > "$tmp/output" 2>&1 &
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
printf '%s\n' 'PASS: evaluation counters, nonempty single-read input, and partial extraction failure (synthetic stub)'
