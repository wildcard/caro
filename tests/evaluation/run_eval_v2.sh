#!/usr/bin/env bash
# Evaluation harness v2 - simpler and more robust
set -euo pipefail

CARO="${CARO_BIN:-../../target/release/caro}"
DATASET="${1:-datasets/correctness/file_operations.json}"
BACKEND="${2:-embedded}"

echo "Caro Evaluation Harness v2"
echo "Dataset: $DATASET"
echo "Backend: $BACKEND"
echo "================================"
echo

TOTAL=0
PASSED=0
FAILED=0
RESULTS_FILE="/tmp/caro_eval_results_$$.txt"

# Read and validate exactly one nonempty dataset before evaluating anything.
# Materialize the JSON lines first: process substitution hides jq's status
# and a second read can observe a changed dataset or leave partial output.
CASES_FILE="$(mktemp "${TMPDIR:-/tmp}/caro-eval-cases.XXXXXX")"
trap 'rm -f -- "$CASES_FILE"' EXIT
if ! jq -ce -s '
    def command_string:
        if type == "string" then test("[^[:space:]]") and index("\u0000") == null
        else false end;
    def valid_case:
        if type == "object" then
            (.id | command_string) and (.prompt | command_string)
            and (.expected_command | command_string)
        else false end;
    if length == 1 and (.[0].test_cases |
        (type == "array" and length > 0 and all(.[]; valid_case)))
    then .[0].test_cases[]
    else error("expected a nonempty .test_cases array with valid id, prompt, and expected_command strings")
    end
' "$DATASET" > "$CASES_FILE"; then
    echo "Cannot read valid nonempty .test_cases array from $DATASET; no cases evaluated" >&2
    exit 1
fi

# Process only the successfully extracted snapshot.
while read -r test_case; do
    TOTAL=$((TOTAL + 1))

    ID=$(printf '%s\n' "$test_case" | jq -r '.id')
    PROMPT=$(printf '%s\n' "$test_case" | jq -r '.prompt')
    EXPECTED=$(printf '%s\n' "$test_case" | jq -r '.expected_command')

    # Only a successful CLI invocation with one valid JSON result can pass.
    # Keep stderr separate from stdout; pipefail preserves a failing CLI.
    OUTPUT_OK=0
    if ACTUAL=$("$CARO" --backend "$BACKEND" --output json "$PROMPT" 2>/dev/null |
        jq -ers '
            if length == 1 and (.[0].generated_command |
                (type == "string" and test("[^[:space:]]") and index("\u0000") == null))
            then .[0].generated_command
            else error("expected one JSON result with a valid generated_command string")
            end
        ' 2>/dev/null); then
        OUTPUT_OK=1
    else
        ACTUAL="<CLI failed or returned invalid generated_command>"
    fi

    # Compare only valid outputs, never an error placeholder.
    if [ "$OUTPUT_OK" -eq 1 ] && [ "$ACTUAL" = "$EXPECTED" ]; then
        echo "✓ $ID: PASS"
        PASSED=$((PASSED + 1))
    else
        echo "✗ $ID: FAIL"
        echo "  Expected: $EXPECTED"
        echo "  Actual:   $ACTUAL"
        FAILED=$((FAILED + 1))
    fi

    # Save result
    echo "$ID|$PROMPT|$EXPECTED|$ACTUAL" >> "$RESULTS_FILE"
done < "$CASES_FILE"

echo
echo "================================"
echo "Summary:"
echo "  Total:  $TOTAL"
echo "  Passed: $PASSED"
echo "  Failed: $FAILED"
if [ $TOTAL -gt 0 ]; then
    PASS_RATE=$(echo "scale=1; $PASSED * 100 / $TOTAL" | bc)
    echo "  Pass Rate: $PASS_RATE%"
fi
echo "================================"
echo
echo "Results saved to: $RESULTS_FILE"
