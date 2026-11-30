# Flaky test report — 2026-11-30 (window 2026-11-23 → 2026-11-30, default branch)

Scanned: caro 139 runs (8 nightly CI, 24 Extended Tests jobs, ~37 tests each); kobi.kadosh.me 84 runs (no test workflows on main); staystead 16 runs (core-and-m0-mock, 16/16 success). No re-runs (all run_attempt=1).

| # | Repo | Test | File | Job | Flake rate | Status |
|---|---|---|---|---|---|---|
| 1 | caro | e2e_yaml_output_format | tests/e2e_cli_tests.rs | Extended Tests (TinyLlama 1.1B) | 2/8 | new; fix PR #1799 |
| 2 | caro | e2e_embedded_operator_preserved | tests/e2e_cli_tests.rs | Extended Tests (TinyLlama 1.1B) | 1/8 | new |
| 3 | caro | e2e_special_characters_handling | tests/e2e_cli_tests.rs | Extended Tests (TinyLlama 1.1B) | 1/8 | new |

Pattern: "Initial command failed validation: Tool '<x>' is not in the allowed list" + "Timeout approaching, skipping repair".
Consistent (not flaky) failures, 8/8 on all 3 models: e2e_multiple_commands_performance (#1654), e2e_shell_operator_truncation, e2e_smoke_test_suite, e2e_unquoted_prompt_basic (#1550). Security Audit red 8/8 (#1730/#1752/#1753).
