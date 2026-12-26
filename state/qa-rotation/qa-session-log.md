# QA Session Log

Reading order: most recent first.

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

---

## 2026-12-26 — caro-qa-agent (scheduled rotation)

Tested revision: `aa1b0e6` (`caro 1.5.0 (aa1b0e6 2026-11-02)`). origin/main has had no commits since 2026-11-02.

### Preflight

- Checkout on `claude/laughing-cannon-ktx3ms`; `gh api` access OK; cargo, gh, git, python3, jq present; `bin/routine-status` present.
- Restored four QA state files with `state get qa-rotation`, all exit 0.
- Gap: the restored matrix still showed 2026-05-07 dates. The 2026-12-25 status record cites Slot C #28 and "next #33", and #33 is not in the matrix. The matrix state on the branch does not match that record. This run worked from the restored file.

### Slot A — Smoke (embedded-cpu debug build, rc 0 in 55 s)

- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**: 118 lines
- `caro doctor` → **PASS**: rc 0; reports no model cached and no ready backend
- `caro --dry-run "list files in current directory"` → **FLAKE**: no output for 180 s, killed by `timeout` (rc 124). Same symptom family as FLAKE-001 and closed #1440. See the flake log.

### Slot B — Merged diff

**none**: no commits on origin/main since 2026-11-02.

### Slot C — Surface #10 `caro ai --once`

- `caro ai --once --new-session "list files in the current directory"` → **FAIL**, 3 of 3 runs: exit 1, `Error: backend error: Clarification needed: What exactly should be deleted?`
- `caro ai --once --new-session "show the files here"` → **FAIL**: exit 1, no stdout.
- Existing issue: #1760 (open, same revision). Evidence comment posted. #1792 covers the exit-code detail. No new issue filed.

### Findings

- Filed: none (0 new). P0=0, P1=0.
- Comments posted with new evidence:
  - [#1760](https://github.com/wildcard/caro/issues/1760#issuecomment-8095051675): deletion clarification at aa1b0e6, 3 of 3 runs.
  - [#1440](https://github.com/wildcard/caro/issues/1440#issuecomment-8095051902): possible regression of the no-output download hang. Left closed for maintainer triage. Not verified.

### Followups

- Next Slot C candidate: #11 `caro ai --continue-session`. Surface #10 now has a result.
- Retry the dry-run flake with a pre-downloaded model. The run had no model cache.
- The matrix state gap above needs a look at the status branch.
