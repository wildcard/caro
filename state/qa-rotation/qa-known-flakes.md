# QA Known Flakes

Document flaky behaviours observed during QA runs. A flake observed 3+ times in 7 days should be reclassified as a regression and filed as a GitHub issue. A behavior change between versions is also grounds for immediate reclassification regardless of observation count.

---

## Active flakes

### FLAKE-001: Model download failure / hang in remote sandbox

**First observed**: 2026-05-07
**Last observed**: 2026-09-06  
**Symptom (2026-05-07)**: `caro -p "..." --dry-run` fails with `Backend is not available: Failed to download model after 3 attempts` after 3 retries (2s, 4s backoff).  
**Symptom (2026-07-21)**: `caro -p "..." --dry-run` and `caro ai --once "..."` return `echo 'Please clarify your request'` silently with exit code 0. No explicit download error shown. Model still not downloaded per `caro doctor`. WARN `Timeout approaching, skipping refinement` visible in agent output.  
**Symptom (v1.3.0, 2026-05-07)**: `caro -p "..." --dry-run` fails with `Backend is not available: Failed to download model after 3 attempts` after 3 retries (2s, 4s backoff).  
**Symptom (v1.5.0, 2026-09-06)**: `caro -p "..." --dry-run` and `caro ai --once` hang **indefinitely** with ZERO output. No error, no retry, no progress bar (indicatif suppressed in non-TTY env). Process enters sleeping state (6 threads) blocked on model binary download.  
**Behavior change**: The v1.3.0 retry-with-backoff path is gone in v1.5.0. The root cause is `ModelLoader::download_model_attempt` (`src/model_loader.rs:214-240`) calling `hf_hub::api::tokio::Api::new()` with no timeout configured. The `hf_hub` API constructs its own reqwest client internally; when the blob download stalls at the proxy layer, `repo.get().await` never returns and the retry loop in `download_model_with_retry` (lines 167-211) can never advance. Filed as [#1440](https://github.com/wildcard/caro/issues/1440) (P1 regression).  
**Symptom**: `caro ai --once <query>` hangs indefinitely with zero stdout/stderr output when no backend model is downloaded; exit only via SIGTERM. (`--dry-run` is no longer affected — static matcher fallback added in v1.5.0.)  
**Context**: Remote CI/QA sandbox where `https://huggingface.co/` returns HTTP 200 but binary blob downloads time out or are blocked at a lower network layer. Additionally, `www.caro.sh` (redirect target from apex `caro.sh`) is unreachable from sandbox.  
**Note on behavior change**: The 2026-07-21 manifestation is caused by two confirmed bugs filed as GitHub issues (#1361, #1362). The CPU backend stub's `prompt.contains("rm")` matches substring "rm" in system-prompt words like "format"; Pattern 43 static matcher regex is over-anchored. These are bugs, not environment flakes — FLAKE-001 is now partially reclassified: the environment limitation (model download blocked) remains a flake, but the degraded output is a code bug.  
**Impact**: `caro ai --once` cannot complete in this environment — backend init blocks on model download with no timeout and no fallback. Use `caro --version`, `--help`, `doctor`, and `--dry-run` as proxy for binary health; use `cargo test --lib` for functional coverage.  
**Occurrence log**:
- 2026-05-07: observed once
- 2026-12-27: not triggered (`--dry-run </dev/null` rc 0 with no model). The 2026-12-26 entry is probably FLAKE-004 (#1723), not this flake
- 2026-12-22: not triggered (static matcher answered `--dry-run`; no model download attempted). Telemetry consent on a fresh HOME is a harness artifact, not FLAKE-001.
- 2026-12-16: not triggered (`--dry-run` served by static matcher, rc 0)
- 2026-12-10: not observed (`--dry-run` served by static matcher; no model download attempted) on `caro -p ... --dry-run` (pre-v1.5.0; static matcher fallback not yet present)
- 2026-12-11: not observed (`--dry-run` on aa1b0e6 served by static matcher, rc 0; no model download)
- 2026-12-14: not observed (`--dry-run` served by the static matcher, `ls -la`, rc 0; no model download attempted)
- 2026-05-23: observed again (16-day gap; separate 7-day windows, threshold not triggered)
- 2026-05-24: observed twice (Slot A dry-run + Slot C `caro ai --once`)
- 2026-05-25: observed twice more (Slot A dry-run + Slot C caro ai --once). Total: 3 observations but spread across 2 dates; check 7-day window on next run.
- 2026-05-26: observed again (2nd logged occurrence; also triggered in all intermediate QA runs 2026-05-15 through 2026-05-25 that did not update memory files — pattern is consistent across all runs)
- 2026-05-27: observed again (2nd occurrence; 20 days after first — NOT within 7-day promotion window)
- 2026-06-13: observed again (2nd total; new 7-day window — first was 2026-05-07, >30 days prior)
- 2026-07-11: observed again (fresh sandbox, same symptom — hang after telemetry banner)
- 2026-07-12: observed (second proximity) — model download slow ~60s+ in sandbox; 30s timeout killed process; 90s timeout succeeded but CPU stub bug (#1269) produced wrong output
- 2026-07-16: observed once (command hung 30s, terminated by timeout; same root cause)
- 2026-07-21: silent CPU-stub fallback (different manifestation; bugs filed #1361, #1362)
- 2026-07-22: model download succeeded ([size omitted]) but took >60s; agent loop timed out before completion; first invocation returned wrong output; model was available on second invocation but CPU stub bug (#1277) dominated
- 2026-07-24: download-failure error not reproduced (dry-run failed for different reason: P1 #1277)
- 2026-07-25: 2nd occurrence (PR #1373, unmerged)
- 2026-08-01: reproduced (second observation; 85-day gap, not within 7-day promotion window)
- 2026-09-06: v1.5.0 — silent hang, no retries, no error (regression filed as #1440)
- 2026-09-07: 3rd occurrence (PR #1443, unmerged)
- 2026-09-08: observed again on `caro ai --once 'list files'` (exit 143 after 25s timeout); also on `caro -p 'list files' --dry-run` (blocked at telemetry consent in fresh sandbox — different surface, same environment limitation)
- 2026-09-12: observed again (2nd total; 128 days since first; NOT within 7-day window; no reclassification)
- 2026-09-24: NOT observed — model downloaded successfully ([size omitted] GGUF); prior observation is 140 days old, outside 7-day window; streak reset
- 2026-09-26: 4th occurrence (PR #1477, unmerged)
- 2026-09-27: 5th occurrence (this PR)
- 2026-09-28: observed again (2nd occurrence; dates far apart, does NOT trigger 3×/7-day reclassification)
- 2026-09-29: observed (occurrence #2); `caro -p 'list files' --dry-run` timed out after 30s with exit code 124; same sandbox environment
- 2026-09-30: observed again (Slot A dry-run + Slot C `caro ai --once`); EXIT:124 (30s timeout, no error surfaced) — note: signature differs from documented symptom (silent hang vs. error after 3 retries); session log also maps this to hang issues #1404/#1393/#1455/#1468. Proxy at 127.0.0.1:41305 detected; HuggingFace HTTP 200 reachable but binary download still blocked.
- 2026-10-01: not exercised (inconclusive) — Slot A dry-run used the static matcher and skipped model download, so the download-failure path from 2026-05-07 was not retested this pass
- 2026-10-02: NOT reproduced — model downloaded successfully (qwen2.5-coder-1.5b-instruct-q4_k_m.gguf) during background test invocation; dry-run smoke used static matcher and did not trigger a download
- 2026-10-03: `caro ai --once` hung ~100s waiting for model download before falling back to CPU stub (distinct from previous — `--dry-run` did NOT trigger FLAKE-001 this pass; static matcher resolved it)
- 2026-10-04: did NOT reproduce — model qwen2.5-coder-1.5b-instruct-q4_k_m.gguf was downloaded successfully to /root/.cache/caro/models/. Sandbox network policy may have changed, or the model was pre-seeded.
- 2026-10-05: observed (`caro ai --once list files` — process terminated after external timeout with no output; confirmed NOT stdin blocking per #1503 fix — model download timeout confirmed in fresh sandbox)
- 2026-10-06: **not triggered** — static matcher handled `ls` query; FLAKE-001 not observed this pass
- 2026-10-07: observed again (Slot C `caro ai --once`; hang >45s; code defect — no download timeout (#1440), no static fallback (#1179), no init feedback (#1408), distinct from the sandbox download stall)
- 2026-10-08: observed again on `caro ai --once "list files"` — hangs silently when no backend is ready (filed as [#1540](https://github.com/wildcard/caro/issues/1540); `--dry-run` no longer flakes in v1.5.0 — static matcher fallback added; `ai --once` has no static-matcher fallback so model-download path is still affected)
- 2026-10-09: NOT reproduced — model downloaded successfully to `~/.cache/caro/models/qwen2.5-coder-1.5b-instruct-q4_k_m.gguf` during session; FLAKE-001 not active this run
- 2026-10-11: not triggered — `--dry-run` passed through the static-matcher fallback (`ls -la`). The 2026-10-11 run (#1604) marked FLAKE-001 resolved for `--dry-run`; prompts that need the LLM were not retested. Confirm on the next pass.
- 2026-10-13: not triggered — `--dry-run` passed through the static-matcher fallback (`ls -la`). The run (#1653) logged its `caro ai --once` hang under #1408; that hang is FLAKE-002.
- 2026-10-15: not triggered — `--dry-run` passed through the static-matcher fallback (`ls -la`), and the model download finished during Slot C (#1674).
- 2026-10-20: not triggered — the model was available, and `--dry-run` gave `ls -la` (#1695).
- 2026-10-21: not triggered — `--dry-run` succeeded (#1698).
- 2026-10-22: not triggered — the static matcher served `--dry-run`, so no download ran (#1705).
- 2026-10-23: not triggered — `--dry-run` gave `ls -la` without a download (#1709).
- 2026-10-25: not triggered — the static matcher answered `--dry-run` without a download (#1721).
- 2026-10-27: not triggered — the static matcher answered `--dry-run` without a download (#1727).
- 2026-10-28: not triggered — the model download from Hugging Face succeeded (#1733).
- 2026-10-29: not triggered — the model download succeeded, and `--dry-run` gave `ls -la` (#1736).
- 2026-10-30: not triggered — the static matcher answered `--dry-run` with `ls -la` (#1739).
- 2026-10-31: not triggered — `--dry-run` gave `ls -la`; the cold-start delay is logged under FLAKE-002 (#1741).
- 2026-11-01: not triggered — `--dry-run` gave `ls -la` (#1743).
- 2026-11-02: not triggered — the static matcher answered `--dry-run` with `ls -la` (#1744).
- 2026-11-03: not triggered — `--dry-run` gave `ls -la` (#1746).
- 2026-11-04: not triggered — `--dry-run` gave `ls -la` (#1749).
- 2026-11-05: not triggered — `--dry-run` gave `ls -la` (#1751).
- 2026-11-08: not triggered — `--dry-run` gave `ls -la` (#1755).
- 2026-11-09: not triggered — `--dry-run` gave `ls -la` (#1756).
- 2026-11-10: not triggered — `--dry-run` gave `ls -la`; the model was cached (#1761).
- 2026-11-11: not triggered — `--dry-run` gave `ls -la` (#1762).
- 2026-11-12: not triggered — `--dry-run` gave `ls -la` (#1764).
- 2026-11-13: not triggered — `--dry-run` gave `ls -la` (#1765).
- 2026-11-14: not triggered — `--dry-run` gave `ls -la` (#1766).
- 2026-11-15: not triggered — `--dry-run` gave `ls -la` (#1768).
- 2026-11-17: not triggered — `--dry-run` gave `ls -la` (#1770).
- 2026-11-18: not triggered — `--dry-run` gave `ls -la` (#1773).
- 2026-11-19: not triggered — `--dry-run` gave `ls -la` (#1774).
- 2026-11-20: not triggered — `--dry-run` gave `ls -la`; the run's model download worked (#1776).
- 2026-11-21: not triggered — `--dry-run` gave `ls -la`; the model download worked.
- 2026-11-22: not triggered — `--dry-run` gave `ls -la` (#1780).
- 2026-11-23: not triggered — `--dry-run` gave `ls -la` (#1783).
- 2026-11-24: not triggered — `--dry-run` gave `ls -la` (#1785).
- 2026-11-25: not triggered — `--dry-run` gave `ls -la` (#1789).
- 2026-11-26: not triggered — `--dry-run` gave `ls -la` (#1791).
- 2026-11-27: not triggered — `--dry-run` gave `ls -la` (#1793).
- 2026-11-28: not triggered — `--dry-run` gave `ls -la` (#1794).
- 2026-11-29: not triggered — `--dry-run` gave `ls -la` (#1795).
- 2026-11-30: not triggered — `--dry-run` gave `ls -la`; the run's model download worked (#1798).
- 2026-12-03: not triggered — `--dry-run` gave `ls -la` via the static matcher; no model download attempted.
- 2026-12-04: not triggered — `--dry-run` gave `ls -la` via the static matcher; no model download attempted.
- 2026-12-08: not triggered — `--dry-run` gave `ls -la` via the static matcher; no model download attempted.

**Promotion threshold**: File regression issue if explicit download failure observed 3 times in 7 days OR if it reproduces on a known-good environment with a pre-downloaded model.  
**Status**: Promoted to regression (behavior change constitutes a regression even under 3-in-7-days threshold). Filed as #1440.  
**Fix (2026-10-11)**: [#1561](https://github.com/wildcard/caro/pull/1561) merged and closed #1440. A stalled model download now fails instead of hanging, and the 3-attempt retry ends with the troubleshooting error. #1179 (no static fallback) and #1408 (no init feedback) are separate and stay open. Next run: re-test `caro ai --once` before marking this flake resolved.  
**Workaround**: Run `caro ai --once <query>` from an environment with `~/.cache/caro/models/` pre-populated, or with Ollama installed as fallback backend.
**Note**: The `caro ai --once` variant of this flake is separately tracked as open issue #1440 (no download timeout) + #1179 (no static fallback) + #1408 (no init feedback). In the main `caro -p` path, the static matcher handles common commands without LLM, so FLAKE-001 surfaces only for queries that need LLM.

---
- 2026-12-31: not triggered — `--dry-run` gave `ls -la`, rc 0.
- 2026-12-26: `--dry-run` printed no output for 180 s and was killed by `timeout` (rc 124). No model cached. Possible regression of closed #1440 (comment posted, left closed for triage).

### FLAKE-002: `caro ai --once` silent hang when no model available
**First observed**: 2026-10-10 (documented in PR #1560 body)  
**Duplicate of**: FLAKE-001's `caro ai --once` variant (observed 2026-10-05, 10-07 and 10-08) and #1540 (closed as a duplicate). The 2026-10-10 run could not see those entries. Open causes: #1408 (no init feedback) and #1179 (no static fallback). #1561 fixed #1440 (stalled download) on 2026-10-11.  
**Symptom**: `caro ai --once '<prompt>'` produces zero output and silently waits when no model is downloaded. Exit code 124 when killed by a 15-second QA timeout. No error message, no stderr, no progress indicator.  
**Context**: Remote sandbox with no pre-downloaded model. `caro doctor` shows "No ready backend available" but the `ai` subcommand does not check backend availability before blocking on `generate_command`.  
**Root cause**: `src/main.rs:1152-1161` — `run_ai_once` calls `backend.generate_command().await` without checking model-download readiness. `src/ai/runner.rs:117` — generation blocks waiting for the embedded backend to download a missing model (blocked by sandbox networking). Note: `embedded_backend.is_available()` always returns `true`, so a pre-flight check on that method would not prevent the hang; the fix requires checking model-file readiness or adding a download timeout.  
**Stall watchdog caveat** (per Codex review): `src/model_loader.rs:337-338` defines `DOWNLOAD_STALL_TIMEOUT = 60s`. The QA 15-second timeout is shorter than this watchdog, so the observation does not prove an indefinite hang — the process may terminate naturally after its three 60-second attempts and retry backoffs with an error (the #1561 fix). Verify with a ≥200-second timeout in a future pass; if exit 1 with an error message is observed, reclassify as "slow/silent download" and close this flake as resolved.  
**Impact**: Slot C testing of `ai` surfaces is blocked in sandbox. Use `--dry-run` for prompt-generation coverage; use unit tests for `ai` session logic.  
**Occurrence log**:
- 2026-10-10: `caro ai --once 'show me the current date'` — hung silently until 20s external timeout; stdin `/dev/null` made no difference (Slot C surface #10).
- 2026-10-11: observed (confirmed this run, exit 124 after 15s timeout)
- 2026-10-13: observed again (`caro ai --once "show disk usage"`: no stdout or stderr before the 5-second timeout; #1653). The timeout is shorter than the 60-second stall watchdog, so this run does not test the #1561 fix.
- 2026-10-15: not triggered — the model download finished, so `caro ai --once` returned the CPU stub's "What exactly should be deleted?" clarification instead of hanging (#1674 filed it as #1673; root cause #1269).
- 2026-10-16, 10-18, 10-19 and 10-21: not triggered — the download finished, so `caro ai --once` reached the CPU stub of #1269 (#1678, #1679, #1690, #1698).
- 2026-10-22: not triggered — `caro ai --once` returned the CPU stub's clarification of #1269 at once, without a hang (#1705).
- 2026-10-28: observed — on a cold start, `caro ai --once` and `-b embedded -p` timed out while the model downloaded, with no progress output (#1733). Tracked in #1408; #1415 is the open fix.
- 2026-10-29: not triggered — `caro ai --once` returned the CPU stub's clarification of #1269 (#1736).
- 2026-10-30: not triggered — `caro ai --once` returned the CPU stub's clarification of #1269 for 3 of 3 prompts, with exit code 1 (#1739).
- 2026-10-31: observed — on a cold start, the first dangerous prompt was slow and one earlier attempt hit the run's timeout; the repeat was fast (#1741). The run logged it as a new "cold-start latency" flake. It matches the cold-start case of 2026-10-28: tracked in #1408, with #1415 as the open fix.
- 2026-11-01: not triggered — `caro ai --once` returned the CPU stub's clarification of #1269, with exit code 1 (#1743).
- 2026-11-10: observed once — the first `caro ai --once` under the run's time limit gave no output while the model loaded; it did not recur, and later calls returned the CPU stub's clarification of #1269 (#1761). It matches the cold-start case of 2026-10-28: tracked in #1408, with #1415 as the open fix.
- 2026-11-25: observed — `caro ai --once` printed nothing while the model download started (#1408, #1272; #1789).
- 2026-11-12: note — #1415, named above as the open fix for #1408, was closed unmerged by its author on 2026-11-11. #1408 stays open with no open fix PR.
**Promotion threshold**: Not applicable — known root cause, tracked in open issues #1272 and #1408. File a separate regression issue only if behavior changes (e.g. starts producing an error message, or starts hanging on a different backend).  
**Workaround**: Test `caro ai --once` only in an environment with a pre-downloaded model or Ollama available.
---

### FLAKE-003: caro.sh first request fails with curl code 000
**First observed**: 2026-10-20 (#1695, which numbered it FLAKE-002 in main's May copy)
**Symptom**: the first `curl https://caro.sh/es/` returned code 000 after [duration omitted]; retries returned 200.
**Occurrence log**:
- 2026-10-20: observed once (#1695)
**Promotion threshold**: the routine's rule: 3 observations in 7 days make it a regression to file.

### FLAKE-004: `caro -p` blocks on an open stdin pipe
**First observed**: 2026-11-11 (#1762, which numbered it FLAKE-002 in main's May copy)
**Symptom**: `caro -p 'list files' --dry-run -o json | python3 ...` hung, with stdin inherited from a non-terminal pipe; the same call with `</dev/null` finished at once.
**Cause**: known, tracked in the open #1723: the top-level path reads stdin whenever it is not a terminal, even when `-p` gives the prompt (`src/main.rs`, checked on main). PR #1043 gates the read; it is open and held.
**Occurrence log**:
- 2026-11-11: observed once (#1762); not reproduced with `</dev/null`
- 2026-12-26: likely this, first logged as FLAKE-001 (180 s, no output, rc 124; stdin state not recorded)
- 2026-12-27: reproduced on purpose at aa1b0e6, 2 of 2 (open pipe rc 124; `</dev/null` rc 0). Main thread blocked in `read(0)`. PR #1754 (open) also targets it
**Promotion threshold**: not applicable: the cause is known. Run `caro` with `</dev/null` in scripts until #1043 lands.
## Resolved flakes

_(none yet)_

---

## Classification guide

| Observations in 7 days | Action |
|------------------------|--------|
| 1-2 | Log here as flake, note in session-log Followups |
| 3+ | Reclassify as regression, file GitHub issue with `bug` + `qa` labels, link from this file |
**Note**: A behavior change between versions (same symptom that previously errored now silently hangs, or vice versa) is grounds for immediate reclassification as a regression regardless of observation count — behavior changes are not flukes.
