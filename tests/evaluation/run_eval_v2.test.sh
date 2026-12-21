#!/usr/bin/env bash
# Regression for evaluation summary counters, with no real inference.
set -euo pipefail

runner="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/run_eval_v2.sh"
tmp="$(mktemp -d)"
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

run_case() {
    local dataset="$1"
    local pid rc=0
    CARO_BIN="$tmp/caro-stub" bash "$runner" "$dataset" > "$tmp/output" 2>&1 &
    pid=$!
    result_file="/tmp/caro_eval_results_${pid}.txt"
    wait "$pid" || rc=$?
    rm -f -- "$result_file"
    result_file=""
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
run_case "$tmp/empty.json"
assert_count Total 0
assert_count Passed 0
assert_count Failed 0

for dataset in "$tmp/missing-array.json" "$tmp/malformed.json" "$tmp/not-found.json"; do
    if run_case "$dataset"; then
        printf 'Invalid dataset unexpectedly succeeded: %s\n' "$dataset" >&2
        exit 1
    fi
    if grep -q '^Summary:' "$tmp/output"; then
        cat "$tmp/output" >&2
        printf 'Invalid dataset must not emit a completed summary\n' >&2
        exit 1
    fi
done
printf '%s\n' 'PASS: evaluation summary and input validation (synthetic stub)'
