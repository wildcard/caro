# QA Session Log

Reading order: most recent first.

---

## 2026-11-30 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C. Gap since the last run is 207 days (2026-05-07); 199 PRs merged since then, so Slot B covered the 5 most recent feature/fix PRs only.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 35s)
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)` (matches CHANGELOG top release 1.5.0)
- `caro --help` → **PASS**: lists the new `guard` (experimental) and `export` subcommands
- `caro doctor` → **PASS**: reports proxy, no model, guard hook not installed, no ready backend
- `caro -p 'list files in current directory' --dry-run` → **PASS** (static matcher, `ls -la`, 0.6 s)
- Follow-up: `--backend embedded -p 'show the 3 largest files under /var/log sorted by size'` → static matcher answers `du -ah . | sort -rh | head -10` with `Confidence: 1.00`. It drops the path and the count → **#1797** (P2).

### Slot B — Recent diff

| PR | Surface | Check | Result |
|---|---|---|---|
| #1740 | `caro config reset <key>` | set safety strict + log_level debug, `reset safety` → safety Moderate, log_level stays Debug; `reset bogus` → Unknown key error | PASS |
| #1737 | `caro test --help` backends | help lists `[possible values: static, embedded]`; `--backend ollama` → exit 2 | PASS |
| #1710 | `caro ai --once` no-prompt error | text names `caro ai --once "list files"` / stdin, no `-p` | PASS |
| #1683/#1687 | `caro guard test` | `rm -rf /` → critical/deny/floor, exit 2; `curl … \| sh` → critical/deny; `ls -la` → safe/none | PASS |
| #1706 | platform `ls --version` timeout | not exercised (needs a hung `ls`) | skipped |

Added surface #33 (`caro guard`) to the coverage matrix.

### Slot C — `caro ai --once` (surface #10, first test)

- Help text is clear. Session store at `$XDG_DATA_HOME/caro/ai_sessions.json` is created.
- The model now downloads (1.1 GB GGUF), but every prompt (`list files in current directory`, `show disk usage`, `find all .log files…`, stdin) returns `Error: backend error: Clarification needed: What exactly should be deleted?`, exit 1. `--new-session` and a clean HOME give the same result.
- The main path has the same root cause: `caro -p 'rename every jpeg in this folder to lowercase' --dry-run` prints `What exactly should be deleted?`.
- Root cause: `src/backends/embedded/cpu.rs:59-70` is a placeholder. It sleeps 800 ms and returns canned JSON keyed on `prompt.contains("rm")`/`"delete"`; the system prompt contains those words, so every query hits the first branch. On Linux x86_64 this is the only embedded backend (`embedded-cpu` = candle; llama_cpp is MLX-only).
- Already tracked: **#1760** (open, P1, same commit aa1b0e6) and **#1792** (exit code / "backend error" framing). No new filing. Note: 7 earlier issues for this defect were closed without a fix (#1277, #1355, #1473, #1500, #1523, #1673, #1735).

### Findings

- [#1797](https://github.com/wildcard/caro/issues/1797) — `cli: static matcher "largest files" pattern drops the target directory and count` (P2)
- Reproduced, not refiled: #1760 (P1, Linux embedded backend is a stub), #1792.

### Followups

- FLAKE-001 (model download) did not reproduce — marked candidate for resolution.
- #1044 (CLAUDE.md version banner) is now closed; watch list updated.
- Branch drift: the routine prompt asks for `claude/qa-rotation-<DATE>`, but this session's harness restricts pushes to `claude/peaceful-hopper-ju4jus`. The run used the harness branch.
- `.claude/memory/qa_agent_role.md` still does not exist; no prompt drift to reconcile.
- The routine prompt says website surfaces are #10/#11/#12; in the matrix they are #25/#26/#31. The matrix numbering was followed.
- Next Slot C candidates (never tested, lowest #): #11 `caro ai --continue-session`, #12 `caro assess` (already reported as stubbed in #1763).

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
