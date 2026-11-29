# QA Session Log

Reading order: most recent first.

---

## 2026-11-29 — Scheduled run (Slot A + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (no Slot B: no PRs merged since the 2026-11-28 run; last merge is still #1740, 2026-11-02).
**State source**: `state/qa-rotation/` on `automation/routine-status` (per `.claude/automation/CONTRACT.md` section 5), read with `bin/routine-status state get`. This file on `main` is the May bootstrap copy. This entry holds only this run's rows, for folding into the status branch.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS** (exit 0; `guard` and `export` listed)
- `caro doctor` → **PASS** (exit 0; advisory: no model at start, no Ollama, guard hook not installed)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` from the static matcher. The embedded model downloaded later in the run (FLAKE-001 did not recur).

### Slot B — Recent diff
Skipped: no merges since 2026-11-28. The run first read main's stale May copy, so it re-checked the newest merges before it found the state branch. All PASS, nothing new:
- #1740 `config reset telemetry.enabled` → default (false); unknown key exits 1 and lists the valid keys.
- #1737 `caro test --help` → `[possible values: static, embedded]`.
- #1710 `caro ai` with no prompt → suggests `caro ai --once "list files"`, exit 1.
- #1687 / #1683 `caro guard test` → `$'rm -rf /'` and `eval "$(… | base64 -d)"` deny rc=2 (floor), `bash <(curl …)` ask rc=3, a decode-and-print literal and `ls -la` none rc=0. `guard audit verify` with no log prints a clear message.
- #1588 website → `/` and `/es/` carry `og:image`, `twitter:card` and a `text/markdown` alternate link; `/index.md`, `/es.md`, `/og/index.png` and `/og/es.png` are 200 with the correct content type.

### Slot C — #34 Executor timeout / guard hooks / loop budget enforcement (#1470) (never tested before)
Lowest live "never" row. #20 needs Ollama.
- **PASS**: `cargo test --lib execution::executor` → 9 passed, including `test_timeout_kills_hung_command`, `test_timeout_kills_background_descendant_holding_pipes` and `test_timeout_gives_command_no_stdin`.
- **PASS**: `.claude/hooks/tests/guard-hooks.test.sh` → 22 passed with jq, and 22 passed with `CARO_HOOKS_NO_JQ=1` (python3 parser).
- **PASS**: `tests/harness/loop.test.sh` → 11 passed (stub `claude`; no real agent ran).
- **PASS (live)**: `block-main-commits.sh` with a real PreToolUse payload on `main` → exit 2 for a commit, exit 0 for `git status`. The session's own installed hook also fired.
- Observation, not filed: the installed hook blocked two Bash calls that only carried the commit verb inside a string (an `echo` of a JSON payload, and a Python heredoc that wrote this log) while on `main`. The hook matches the text anywhere in the command, not only a real commit. Harness friction only; it fails closed.

### Findings
None this pass. Re-observed known bugs only: `caro ai --once` and `caro -p '<non-static prompt>' --dry-run` give "What exactly should be deleted?" for every prompt (CPU stub, #1269 / #1760), and `ai --once` reports it as an error with exit 1 (#1792). The static matcher gives `wc $(find . -name '*.txt')` for "count lines in all rust files under src" at confidence 1.0 (same class as #1662 and the 11-27 observation).

### Followups
- Prompt drift (as on 11-23 to 11-28): the stored prompt says to read and write memory in `.claude/memory/qa-*.md` via a PR. `CONTRACT.md` section 5 says `bin/routine-status state get/put`. This session may push only to `claude/peaceful-hopper-dsiq3h`, so the state branch was not written. The owner must fold this entry.
- Next "never" row: #20 (needs Ollama, still blocked). After that, the oldest dated rows are #4 `shell-init`, #5 `init` and #9 CaroML `new/check/list/jobs` (2026-05-07).

---

## 2026-05-07 — Scheduled run (Slot A + Slot C) [BOOTSTRAP]

**Trigger**: manual invocation; first-ever run of caro-qa-agent (bootstrap pass).
**Rotation**: A + C (no Slot B — no prior session log entry to compute last-run date from).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 46s, no errors)
- `caro --version` → **PASS**: `caro 1.3.0 (f8028ed 2026-05-05)`
- `caro --help` → **PASS**: all subcommands listed including new CaroML verbs (`check`, `new`, `list`, `jobs`, `run`, `generate`, `experiment`, `adopt`, `history`, `why`, `do`, `render`, `skill`)
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: model download failed after 3 retries (HuggingFace HTTP 200 reachable but binary download blocked in sandbox; env limitation, not a code bug — see qa-known-flakes.md)
- Telemetry consent on first invocation → **PASS**: shown once, persisted; second invocation showed no consent prompt
- `caro shell-init bash` → **PASS**: emits correct bash wrapper function with readline edit mode
- `caro init --minimal` → **PASS**: `caro is already configured!` (config persisted after first run)

### Slot B — Recent diff

Skipped — no prior session log entry. First-ever run.

### Slot C — Safety Validation

Surface chosen: **Safety validation module** (oldest = never tested; first-ever run, all surfaces tie at 'never').

- `cargo test --lib -- safety` → **PASS**: 19/19 safety unit tests (including CVE patterns, pattern compilation, risk filtering, shell-type filtering, CaroML safety validator, evaluation safety evaluators)
- `cargo test --lib` → **PASS**: 513 passed, 0 failed, 1 ignored
- `caro new test-task` → **PASS**: scaffolds `tasks/test-task.caro` correctly
- `caro check tasks/test-task.caro` → **PASS**: `ok (2 steps, 0 pragmas, 0 params)`
- `caro list` → **PASS**: `(no tasks in ./tasks/ or ~/.caro/library/)`
- `caro jobs` → **PASS**: `(no Carofile in current directory; create one to define jobs)`

### Findings

- [#1044](https://github.com/wildcard/caro/issues/1044) — `docs: CLAUDE.md version banner shows 1.1.0 (GA) instead of 1.3.0` (P2)

### Followups

- Model download FLAKE observed once. Sandbox network appears to block HuggingFace binary downloads despite HTTP reachability. Track in qa-known-flakes.md; if reproduced 3×/7 days, promote to regression.
- Next Slot C candidate: `caro ai` conversational mode (surface #9 in matrix, never tested).
- Consider adding `CLAUDE.md` to the release-version-alignment 6-file checklist so version drift can't recur (noted in #1044 fix direction).

---
