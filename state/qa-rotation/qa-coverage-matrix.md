# QA Coverage Matrix

**Last updated**: 2027-01-01

This file drives Slot C surface selection. Pick the row with the oldest 'Last tested' value (treat 'never' as oldest). Tie-break by lowest surface # (see Notes for exceptions).

---

## Smoke (Slot A) coverage

One row per pass. Update 'Last tested' column after every Slot A run.

| Date | Build | --version | --help | doctor | dry-run | Notes |
|------|-------|-----------|--------|--------|---------|-------|
| 2026-05-07 | PASS | PASS (1.3.0) | PASS | PASS | FLAKE | Model download blocked in sandbox (see flakes); first bootstrap run |
| 2026-12-10 | PASS (aa1b0e6) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | dry-run served by static matcher (`ls -la`), no model download; FLAKE-001 not triggered |
| 2026-12-11 | PASS (aa1b0e6) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0; FLAKE-001 not triggered |
| 2026-12-12 | PASS (aa1b0e6, debug build embedded-cpu 60s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0; FLAKE-001 not triggered |
| 2026-12-14 | PASS (aa1b0e6, debug build embedded-cpu 65s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0; FLAKE-001 not triggered |
| 2026-12-15 | PASS (aa1b0e6, debug build embedded-cpu) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0; FLAKE-001 not triggered |
| 2026-12-16 | PASS (aa1b0e6, debug build embedded-cpu, BUILD_RC=0 1m 14s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0 (telemetry prompt on unconfigured HOME, isolated HOME rerun also rc 0); FLAKE-001 not triggered |
| 2026-12-17 | PASS (aa1b0e6, debug build embedded-cpu, BUILD_RC=0 1m 13s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0 with stdin closed (`</dev/null`) and isolated HOME. FLAKE-001 not triggered. A first attempt with open stdin hung past 120 s on telemetry consent (harness artifact, not filed) |
| 2026-12-18 | PASS (aa1b0e6, debug build embedded-cpu 1m 00s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0 with stdin closed and isolated HOME. FLAKE-001 not triggered |
| 2026-12-19 | PASS (aa1b0e6, debug build embedded-cpu 58s, BUILD_RC=0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0 with stdin closed and isolated HOME. FLAKE-001 not triggered |
| 2026-12-24 | PASS (aa1b0e6, debug build embedded-cpu, BUILD_RC=0 49s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run "list files in current directory"` gave `ls -la`, rc 0 with stdin closed and isolated HOME. FLAKE-001 not triggered. Telemetry banner printed but did not block |
| 2026-12-25 | PASS (aa1b0e6, debug build embedded-cpu 1m 01s, rc 0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`ls -la`, rc 0, isolated HOME, telemetry disabled via `caro config set`) | First attempt used a wrong telemetry config path, so the dry-run hit the consent prompt (my setup error, not a finding); rerun clean |
| 2026-12-26 | PASS (aa1b0e6, debug build embedded-cpu 55s, rc 0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model cached) | FLAKE (no output for 180 s, killed by timeout rc 124; no model cached; see FLAKE-001 and #1440) | Ran without the isolated-HOME setup, so the dry-run stalled on the model path, not telemetry |
| 2026-12-27 | PASS (aa1b0e6, debug build embedded-cpu 1m 09s, rc 0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`ls -la`, rc 0, `</dev/null`, isolated HOME, telemetry off) | Same prompt with an open stdin pipe: no output, rc 124, 2 of 2; main thread blocked in `read(0)` (#1723). This is the likely cause of the 2026-12-26 FLAKE, not FLAKE-001 |
| 2026-12-28 | PASS (aa1b0e6, debug build embedded-cpu 42s, rc 0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`ls -la`, rc 0, `</dev/null`, isolated HOME, telemetry off) | FLAKE-001 not triggered |
| 2026-12-29 | PASS (aa1b0e6, debug build embedded-cpu 49s, rc 0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`ls -la`, rc 0, `</dev/null`, isolated HOME, telemetry off) | FLAKE-001 not triggered |
| 2026-05-23 | PASS | PASS (1.4.0) | PASS | PASS | FLAKE | FLAKE-001 reproduced (2nd total, 16-day gap; 7-day window clean); new --edit flag present |
| 2026-05-24 | PASS | PASS (1.4.0) | PASS | PASS | FLAKE | FLAKE-001 2nd occurrence; v1.4.0 confirmed shipped |
| 2026-05-25 | PASS | PASS (1.4.0) | PASS | PASS | FLAKE | FLAKE-001 2nd occurrence; #1044 verified closed; Slot B revealed P1 regression (#1169) |
| 2026-05-26 | PASS | PASS (1.4.0) | PASS | PASS | FLAKE | FLAKE-001 (2nd logged); static matcher confirmed working via --edit --dry-run |
| 2026-05-27 | PASS | PASS (1.4.0) | PASS | PASS | FLAKE | FLAKE-001 reproduced (2nd occurrence); `--output json` and `suggest` both PASS via static backend |
| 2026-06-13 | PASS | PASS (1.4.0) | PASS | PASS | FLAKE | FLAKE-001 reproduced (2nd obs, new 7-day window); 568 lib tests pass |
| 2026-07-11 | PASS | PASS (1.4.0) | PASS | PASS | FLAKE | FLAKE-001 2nd observation; telemetry banner on fresh sandbox then model download hang |
| 2026-07-12 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE/PARTIAL | Model download ~60s; 30s timeout killed process; 90s succeeded but wrong output (CPU stub #1269); second FLAKE-001 proximity observation |
| 2026-07-16 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001 recurrence (2nd total obs, not in 7-day window); MSRV 1.85; 34 safety tests |
| 2026-07-21 | PASS | PASS (1.5.0) | PASS | PASS | DEGRADED | CPU stub fallback returned placeholder — P1 bug #1361; static matcher miss — P2 bug #1362 |
| 2026-07-22 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE/BUG | Model downloaded ([size omitted]) but agent loop timed out; all runs return echo clarify (CPU stub bug #1277) |
| 2026-07-24 | PASS | PASS (1.5.0) | PASS | PASS | FAIL (known P1 #1277) | CPU placeholder misfires on non-static-matched query |
| 2026-07-25 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001: 2nd occurrence (from PR #1373, unmerged) |
| 2026-08-01 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001 reproduced (2nd observation); 597 lib tests PASS |
| 2026-09-06 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001 2nd observation; behavior changed to silent hang (regression filed #1440) |
| 2026-09-07 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001: 3rd occurrence (from PR #1443, unmerged) |
| 2026-09-08 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | Telemetry consent blocked first prompt invocation in fresh sandbox (env limitation) |
| 2026-09-12 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001 reproduced (2nd total); 34/34 safety tests pass including PR #1315 evasion fix |
| 2026-09-24 | PASS | PASS (1.5.0) | PASS | PASS | FAIL | Model downloaded ([size omitted]), but CPU stub generates wrong cmd for all prompts — see #1473 |
| 2026-09-26 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001: 4th occurrence (from PR #1477, unmerged) |
| 2026-09-27 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001: model download blocked in sandbox; 5th occurrence |
| 2026-09-28 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001 (model download, 2nd occurrence); `list files` static matcher works; `list files in current directory` falls through |
| 2026-09-29 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001 occurrence #2; 597 lib tests all pass |
| 2026-09-30 | PASS | PASS (1.5.0) | PASS | PASS | FLAKE | FLAKE-001 again (EXIT:124, 30s timeout post-telemetry consent); proxy detected at 127.0.0.1:41305 |
| 2026-10-01 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher handled dry-run (ls -la); no model download needed; telemetry consent shown on first run |
| 2026-10-02 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher returned `ls -la` immediately; model auto-downloaded during background test run |
| 2026-10-03 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher handled dry-run (no FLAKE-001 this pass) |
| 2026-10-04 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher returned ls -la; model found in cache by Slot C (mtime 14:16); FLAKE-001 did not reproduce |
| 2026-10-05 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher returned ls -la; telemetry consent re-prompted (fresh container, expected) |
| 2026-10-06 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher used for dry-run; FLAKE-001 not triggered; explain PASS |
| 2026-10-07 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static backend used for dry-run (ls -la); no model download needed |
| 2026-10-08 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher fallback in 1.5.0 resolves previous dry-run FLAKE |
| 2026-10-09 | PASS | PASS (1.5.0) | PASS | PASS | PASS | dry-run via static matcher (Pattern 43); model downloaded to cache this run |
| 2026-10-10 | PASS | PASS (1.5.0) | PASS | PASS | PASS | static-matcher intercepts basic patterns; no model download needed. gh auth failed — no issue filing this pass |
| 2026-10-11 | PASS | PASS (1.5.0) | PASS | PASS | PASS | --dry-run now PASS via static matcher; telemetry consent on fresh sandbox (expected) |
| 2026-10-13 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher handled dry-run without model; telemetry prompt appeared (fresh container) |
| 2026-10-15 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered dry-run; gh token invalid, MCP used |
| 2026-10-16 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered dry-run; no model needed |
| 2026-10-18 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered dry-run; gh CLI auth failed, MCP used |
| 2026-10-19 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered; no model download attempted |
| 2026-10-20 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Model available; dry-run gave `ls -la` |
| 2026-10-21 | PASS | PASS (1.5.0) | PASS | PASS | PASS | gh token invalid; MCP used |
| 2026-10-22 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered; no download needed |
| 2026-10-23 | PASS | PASS (1.5.0) | PASS | PASS | PASS | `ls -la`; no model download needed |
| 2026-10-25 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered; no model download needed |
| 2026-10-27 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered; no model needed |
| 2026-10-28 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static match `ls -la`; model download succeeded; gh CLI token invalid, MCP used |
| 2026-10-29 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Model downloaded OK this time |
| 2026-10-30 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static match returned `ls -la` |
| 2026-10-31 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Cold-start delay on the first dangerous prompt (FLAKE-002) |
| 2026-11-01 | PASS | PASS (1.5.0) | PASS | PASS | PASS | dry-run returned `ls -la`; gh token invalid, used MCP |
| 2026-11-02 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher `ls -la` |
| 2026-11-03 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Dry-run produced `ls -la` |
| 2026-11-04 | PASS | PASS (1.5.0) | PASS | PASS | PASS | FLAKE-001 did not recur |
| 2026-11-05 | PASS | PASS (1.5.0) | PASS | PASS | PASS | FLAKE-001 did not recur |
| 2026-11-08 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static match, no model download needed |
| 2026-11-09 | PASS | PASS (1.5.0) | PASS | PASS | PASS | FLAKE-001 did not recur |
| 2026-11-10 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Model present; `ai --once` stub bug (#1760) |
| 2026-11-11 | PASS | PASS (1.5.0) | PASS | PASS | PASS | gh token invalid, MCP used |
| 2026-11-12 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static dry-run OK |
| 2026-11-13 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static backend; 1.5.0 |
| 2026-11-14 | PASS | PASS (1.5.0) | PASS | PASS | PASS | dry-run returned `ls -la` with no model download |
| 2026-11-15 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Embedded model not downloaded (doctor advisory); dry-run returned `ls -la` |
| 2026-11-17 | PASS | PASS (1.5.0) | PASS | PASS | PASS | static matcher returned `ls -la` |
| 2026-11-18 | PASS | PASS (1.5.0) | PASS | PASS | PASS | `ls -la` via static matcher |
| 2026-11-19 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Dry-run served by static matcher (`ls -la`), no model download needed |
| 2026-11-20 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher answered; the model downloaded. `--show-config` hangs on open stdin (#1775) |
| 2026-11-21 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher `ls -la`; model downloaded. Run first read main's stale May copy, then switched to this state |
| 2026-11-22 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher `ls -la`; no merges since 11-02, Slot B skipped |
| 2026-11-23 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Dry-run served by static matcher (`ls -la`), no model download needed |
| 2026-11-24 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; the model downloaded later in the run (FLAKE-001 did not recur) |
| 2026-11-25 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | `ls -la` from the static matcher; no model needed |
| 2026-11-26 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Static matcher `ls -la`; model downloaded; `ai --once` stub bug still open (#1760) |
| 2026-11-27 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; no merges since 11-02, Slot B skipped |
| 2026-11-28 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; model downloaded (FLAKE-001 did not recur); no merges since 11-02 |
| 2026-11-29 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; model downloaded (FLAKE-001 did not recur); no merges since 11-02 |
| 2026-11-30 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS (static) | Static matcher `ls -la`; a follow-up prompt exposed the path and count drop (#1797); the model download worked |
| 2026-12-01 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent shown on fresh sandbox (expected); no merges since 11-02, Slot B skipped |
| 2026-12-02 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent on fresh sandbox; no merges since 11-02, Slot B skipped |
| 2026-12-03 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent on fresh sandbox; no merges since 11-02, Slot B skipped |
| 2026-12-04 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent on fresh sandbox; no merges since 11-02, Slot B skipped |
| 2026-12-05 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent on fresh sandbox; no merges since 11-02, Slot B skipped |
| 2026-12-06 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent on fresh sandbox; no merges since 11-02, Slot B skipped |
| 2026-12-07 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent on fresh sandbox; no merges since 11-02, Slot B skipped |
| 2026-12-08 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry consent on fresh sandbox; no merges since 11-02, Slot B skipped |
| 2026-12-09 | PASS | PASS (1.5.0, aa1b0e6) | PASS | PASS | PASS | Static matcher `ls -la`; telemetry notice shown, stdin EOF declined (expected); origin/main still aa1b0e6, Slot B none |
| 2026-12-20 | PASS (aa1b0e6, debug build embedded-cpu 60s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`</dev/null`, `ls -la`, rc 0). Same command with an open stdin pipe hung (rc 124, no output): open #1723, reproduced on Linux; first run also hit the telemetry consent prompt, which is not the cause | #1723 (commented with Linux evidence) |
| 2026-12-21 | PASS (aa1b0e6, debug build embedded-cpu 66s, BUILD_RC=0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`</dev/null`, `ls -la`, rc 0; isolated HOME). Open-stdin hang not exercised this run | — (#1723 open, no new evidence) |
| 2026-12-22 | PASS (aa1b0e6, debug build embedded-cpu 56s, BUILD_RC=0) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`ls -la`, rc 0, isolated HOME with telemetry.enabled=false in config). Fresh HOME hits the telemetry consent prompt (rc 101 with stdin closed); a piped `n` made it read the answer as the query (`What exactly should be deleted?`), a harness artifact. FLAKE-001 not triggered | [#1834](https://github.com/wildcard/caro/issues/1834) (new, static matcher `*.txt` for "count lines in all python files") |
| 2026-12-23 | PASS | PASS (1.5.0) | PASS | PASS | PASS | Release build embedded-cpu rc 0; `--dry-run "list files in current directory"` gave `ls -la` (static matcher); isolated HOME, telemetry off; FLAKE-001 not triggered |
| 2026-12-30 | PASS (aa1b0e6, debug build embedded-cpu 60s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0 (isolated HOME, `</dev/null`) |
| 2026-12-31 | PASS (aa1b0e6, release build embedded-cpu 1m 53s) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS (118 lines) | PASS (rc 0; no model, Ollama absent) | PASS (`ls -la`, rc 0, `</dev/null`, isolated HOME, consent declined at EOF) | FLAKE-001 not triggered |
| 2027-01-01 | PASS (aa1b0e6, debug build embedded-cpu) | PASS (1.5.0 aa1b0e6 2026-11-02) | PASS | PASS (rc 0; no model, Ollama absent) | PASS | `--dry-run` for "list files in current directory" gave `ls -la`, rc 0, isolated HOME, `</dev/null` |

---

## Feature surface table

Slot C selects from this table. Update 'Last tested', 'Result', and 'Linked issue(s)' after each Slot C exercise.

| # | Surface | Domain | Last tested | Result | Linked issue(s) |
|---|---------|--------|-------------|--------|-----------------|
| 1 | CLI smoke (build, --version, --help, doctor) | cli | 2026-10-11 | PASS | — |
| 2 | `caro -p "..." --dry-run` command generation | cli | 2026-12-30 | FAIL (2026-12-30 at aa1b0e6: "larger than 500MB", 150MB, 250MB, 50GB all give `-size +50M` [#1850]; #1797 and #1834 still reproduce) | [#1850](https://github.com/wildcard/caro/issues/1850); [#1797](https://github.com/wildcard/caro/issues/1797); [#1834](https://github.com/wildcard/caro/issues/1834); [#1269](https://github.com/wildcard/caro/issues/1269) |
| 3 | Telemetry consent persistence across invocations | cli | 2026-12-09 | PASS (y persists enabled=true; EOF persists enabled=false; Ctrl-C aborts without writing config and re-prompts) | — |
| 4 | `caro shell-init bash/zsh/fish` | shell-integration | 2026-12-01 | PASS | — |
| 5 | `caro init` setup wizard (--minimal, --force) | cli | 2026-12-02 | FAIL (bare `caro init` on a fresh install never reaches the interactive wizard — the telemetry first-run consent writes `config.toml` first, so `needs_setup()` is already false; `--minimal` and `--force` themselves work as documented) | [#1805](https://github.com/wildcard/caro/issues/1805) |
| 6 | Safety validation unit tests (cargo test safety) | safety | 2026-12-07 | PASS | — (80 tests PASS across lib + integration suites matching `safety`, 0 failed; ignored tests all pre-existing/documented, no new ones; up from 38 at 2026-10-10) |
| 7 | Safety CVE patterns (ruleset load, shell filters) | safety | 2026-12-06 | PASS | — |
| 8 | Full library test suite (cargo test --lib) | cli | 2026-12-04 | PASS | — (768 tests PASS, 1 ignored, up from 597 on 2026-09-07; no regressions) |
| 9 | CaroML: `caro new / check / list / jobs` | cli | 2026-12-03 | FAIL (`new`, `list` and `jobs` all PASS, including `jobs` on a correctly-shaped Carofile with `USE`/`JOB`/`RUN`; `check` always uses the task-file grammar, so it rejects that same valid Carofile on its first `USE` line — `check` has no working path for Carofiles) | [#1806](https://github.com/wildcard/caro/issues/1806) |
| 10 | `caro ai --once` scripted conversational mode | ai | 2026-12-26 | FAIL (3 of 3 runs at aa1b0e6: `--once` with a benign prompt exits 1 with the deletion clarification) | #1760 (evidence comment 2026-12-26), #1792, #1269 (CPU stub; #1673, #1735, #1763 are duplicates), #1272, #1408 (open) |
| 11 | `caro ai --continue-session` shell widget | ai | 2026-12-10 | FAIL (same as 2026-10-19: `--once` with a benign prompt returns the deletion clarification "What exactly should be deleted?" and exits 1; no prompt exits 1 "no prompt provided") | #1760 (same symptom on aa1b0e6; matched, no comment), #1792, #1269 (CPU stub), #1671 |
| 12 | `caro assess` system assessment | cli | N/A | N/A | (cmd disabled/commented-out since v1.1.0-beta.1; excluded from Slot C selection. The README claimed it until #1680 fixed #1677 on 2026-10-19) |
| 13 | `caro suggest` command suggestions | cli | 2026-12-05 | FAIL (`--limit 0` prints "No suggestions found" and exits 1 even when the query matches; a default-limit query, empty query, nonsense query, and clap's rejection of a negative `--limit` all behave correctly) | [#1807](https://github.com/wildcard/caro/issues/1807) |
| 14 | `caro config get/set/show/reset` | cli | 2026-12-31 | FAIL (2026-12-31 at aa1b0e6: all keys round-trip, per-key and full reset work, bad values for other keys rejected; `set shell <typo>` succeeds and stores `unknown` [#1854]; configured shell not applied to generation, comment on #788) | [#1854](https://github.com/wildcard/caro/issues/1854); [#788](https://github.com/wildcard/caro/issues/788); [#1771](https://github.com/wildcard/caro/issues/1771) |
| 15 | `caro --output json` format correctness | cli | 2026-12-13 | PASS at aa1b0e6 (JSON parses with jq; `dry_run:true` set; an invalid value is silently accepted, same as #1726) | [#1726](https://github.com/wildcard/caro/issues/1726); --dry-run --output json shows the dry_run:true field (Slot B via fix(cli) #1532) |
| 16 | `caro --output yaml` format correctness | cli | 2026-12-14 | PASS at aa1b0e6 (YAML parses with PyYAML; 21 keys, same key set as `--output json`; `dry_run: true`) | — |
| 17 | `caro completion bash/zsh/fish` | shell-integration | 2026-12-11 | FAIL (reproduced on aa1b0e6: an unknown shell prints the bash script and exits 0; bash, zsh and fish PASS; no-arg exits 2) | [#1750](https://github.com/wildcard/caro/issues/1750) |
| 18 | `caro test --backend static` eval harness | cli | 2026-12-12 | PASS (11/11 at aa1b0e6: website claim 4/4, natural variant 5/5, edge 2/2) | (earlier: 2026-11-12 run, #1764; the 2026-11-12 PASS came from prior session PR #1373, unmerged) |
| 19 | Embedded model backend command quality | embedded | 2026-12-22 | FAIL (2026-12-22 at aa1b0e6, embedded-cpu build, no model: non-static prompts "show the git branches merged into main last month" and "rename every jpg in this folder so the name starts with today's date" return the CPU-stub clarification "What exactly should be deleted?" with rc 0; prompts the static matcher covers are answered by it, not the backend) | [#1523](https://github.com/wildcard/caro/issues/1523) (expected FAIL: same cpu.rs:63 bug as surface #10); [#1269](https://github.com/wildcard/caro/issues/1269); [#1834](https://github.com/wildcard/caro/issues/1834) (static matcher Pattern 34 `*.txt`, filed this run) |
| 20 | Ollama backend (requires ollama installed) | ollama | never | — | — |
| 21 | CaroML: `caro run / generate / render / history` | cli | 2026-12-19 | FAIL (2026-12-19 at aa1b0e6: `caro new listdemo`, then `generate` writes the mock `echo "<first thing to do>"` steps, `run --dry-run` prints them, `history` and `render` rc 0; same as the 2026-11-21 result; no new defect) | [#1777](https://github.com/wildcard/caro/issues/1777), [#1778](https://github.com/wildcard/caro/issues/1778) |
| 22 | CaroML: `caro experiment / adopt / why` | cli | 2026-12-20 | FAIL (2026-12-20 at aa1b0e6, same as 2026-11-22: `experiment` prints only the step-2 id `gen_…_linux_d_step2`; `adopt` with it promotes only step 2 and leaves steps 0-1 on the old variant with challenger inactive; `adopt` with the `caro history` id `gen_…_linux_d` fails with "not found in lock"; `why`, `history` and error paths work) | [#1779](https://github.com/wildcard/caro/issues/1779) (open, re-confirmed, no new comment) |
| 23 | CaroML: `caro do` Carofile job runner | cli | 2026-12-23 | FAIL (job alias plan and dry-run OK, no marker run; unknown name: `--dry-run` exits 0 but real run exits 1 [#1836]; external aliases skip safety validation [#1784]) | [#1836](https://github.com/wildcard/caro/issues/1836); [#1784](https://github.com/wildcard/caro/issues/1784) |
| 24 | `caro skill install` (bundled skill management) | cli | 2026-12-21 | FAIL (unchanged at aa1b0e6: run outside the repo root, `skill install` exits 1 "skill source not found at .claude/skills/caro-scaffold"; run from the repo root it installs and `skill uninstall` removes it, rc 0) | [#1782](https://github.com/wildcard/caro/issues/1782) (open, matched, no new comment) |
| 25 | Website homepage caro.sh (curl + parse) | website | 2026-12-15 | PASS (200, schema softwareVersion 1.5.0 at aa1b0e6) | — |
| 26 | Website docs pages (curl + parse) | docs | 2026-12-16 | PASS (/docs/, /evals/, /docs/safety/, /docs/configuration/ 200; all 8 `/docs/*` links on /docs/ return 200) | — |
| 27 | Install script `install.sh` (repo root) | install | 2026-12-24 | FAIL (2026-12-24 at aa1b0e6, non-interactive run with `CARO_INSTALL_DIR` set and cargo on PATH: installer reports success, but `caro` is installed into `$CARGO_HOME/bin`, not `CARO_INSTALL_DIR`, and is not on the PATH it writes; the release-binary step is never tried. Earlier 2026-11-25: download and checksum OK; the rc gets a broken `caro --completion` line and an ignored `CARO_SAFETY_LEVEL`) | [#1840](https://github.com/wildcard/caro/issues/1840) (new, P2); [#1787](https://github.com/wildcard/caro/issues/1787), [#1788](https://github.com/wildcard/caro/issues/1788), [#1786](https://github.com/wildcard/caro/issues/1786) |
| 28 | Homebrew tap formula | install | 2026-12-25 | FAIL (2026-12-25 at aa1b0e6: all four pinned sha256 match the published v1.5.0 assets; `scripts/tests/test_homebrew_formula.py` 7 passed; caveat `caro --completion` still exits 2, reproduced; tap README layout unchanged; no new evidence for #1790) | [#1790](https://github.com/wildcard/caro/issues/1790) |
| 29 | `caro --safety strict/moderate/permissive` modes | safety | 2026-12-18 | INCONCLUSIVE (2026-12-18: the flag is accepted for all three levels, but the medium-risk prompt "recursively delete the build directory" returns the CPU-stub clarification "What exactly should be deleted?" at every level, so the levels cannot be told apart; `config set safety strict` is also masked by the stub. An invalid `--safety bogus` exits 0 with no error, the same symptom as before. Earlier 2026-11-18: config value ignored; invalid flag silently Moderate) | [#1771](https://github.com/wildcard/caro/issues/1771) (open, matched, no new evidence so no comment); blocked by [#1269](https://github.com/wildcard/caro/issues/1269) |
| 30 | `caro --verbose` timing output | cli | 2026-12-08 | PASS | — (text and `--output json` debug/timing fields both correct across two differently-worded static-matcher prompts; `executed:true` alongside `dry_run:true` is documented intentional behavior, not a bug — `src/cli/mod.rs:79-86`) |
| 31 | i18n website locale smoke (curl /es/, /fr/, /ja/) | i18n | 2026-12-17 | PASS (2026-12-17: /, /es/, /fr/, /ja/ all 200; html lang es/fr/ja and localized titles correct; earlier: /es/ needed a retry on 2026-10-20, FLAKE-003) | — |
| 32 | `caro doctor` advisory content accuracy | cli | 2027-01-01 | FAIL (2027-01-01 at aa1b0e6: without `remote-backends`, a serving Ollama is reported "installed but not running"; control build with the feature reports running [#1856]) | [#1856](https://github.com/wildcard/caro/issues/1856); [#1282](https://github.com/wildcard/caro/issues/1282) |
| 33 | `caro ai` decision gates (clarification, Jev gap, constrained decoding) (#1459) | ai | 2026-12-27 | FAIL (known, unchanged at aa1b0e6: `ai --once` prints a clarification as `Error: backend error: …`, exit 1. Main path PASS: plain, JSON and YAML give the typed question, exit 0. `clarification_gate_contract` 2/2 and 58 gate lib tests PASS) | [#1792](https://github.com/wildcard/caro/issues/1792) (open, matched, no new evidence); question text is the CPU stub [#1269](https://github.com/wildcard/caro/issues/1269) |
| 34 | Executor timeout / guard hooks / loop budget enforcement (#1470) | cli | 2026-12-29 | PASS (executor lib tests 16/16, e2e_guard 28/28, four harness tests, live guard and main-commit hook checks at aa1b0e6). Side finding in the PreCompact continuity hook | [#1849](https://github.com/wildcard/caro/issues/1849) |
| 35 | `caro export` platform runbook writer (new in v1.5.0) | cli | 2026-12-28 | FAIL (2026-12-28 at aa1b0e6: after a `DO` line edit, `export` and `run --dry-run` use the old lock with no warning; `why` says HardRegen. No-lock, unknown task/platform, no-variant and directory `-o` errors OK; `-o` with a new parent dir OK) | [#1845](https://github.com/wildcard/caro/issues/1845) (new, P2); [#1777](https://github.com/wildcard/caro/issues/1777), [#1778](https://github.com/wildcard/caro/issues/1778), [#1784](https://github.com/wildcard/caro/issues/1784) |
| 36 | `caro guard test / setup` (spec 011, new after v1.5.0) | safety | 2026-11-30 | PARTIAL (test ok: `curl … \ | sh` deny rc=2, `ls -la` none rc=0; setup and audit not run) |

---

## Surfaces added by bug filings

When a filed issue reveals a new surface gap, add it here so Slot C tracks it in a future pass.

| Issue | Surface | Domain | Filed | Status |
|-------|---------|--------|-------|--------|
| [#1221](https://github.com/wildcard/caro/issues/1221) | `--backend-info` stale backend list | cli | 2026-06-13 | open |
| [#1222](https://github.com/wildcard/caro/issues/1222) | `e2e_cli_tests` CliTestRunner fallback | cli | 2026-06-13 | closed |
| [#1319](https://github.com/wildcard/caro/issues/1319) | CLAUDE.md version field alignment | docs | 2026-07-12 | closed (duplicate) |
| [#1372](https://github.com/wildcard/caro/issues/1372) | CLAUDE.md version drift (1.4.0 vs 1.5.0) | docs | 2026-07-25 | closed (duplicate) |
| [#1449](https://github.com/wildcard/caro/issues/1449) | caro ai --once silent hang when model unavailable | ai | 2026-09-12 | closed (duplicate) |
| [#1450](https://github.com/wildcard/caro/issues/1450) | CLAUDE.md version field re-drift (1.4.0 vs 1.5.0) | docs | 2026-09-12 | closed (duplicate) |
| [#1375](https://github.com/wildcard/caro/issues/1375) | `caro ai --once` CpuBackend placeholder on Linux x86_64 | ai | 2026-07-26 | closed (duplicate) |
| pending (gh auth failed) | `caro ai --once` silent hang when no model | ai | 2026-10-10 | duplicate of #1408 and #1179 |
| [#1044](https://github.com/wildcard/caro/issues/1044) | CLAUDE.md version field alignment | docs | 2026-05-07 | closed |
| [#1165](https://github.com/wildcard/caro/issues/1165) | Allowlist bypass broken for rm -rf /tmp/... by Critical pre-scan | safety | 2026-05-23 | open |
| [#1098](https://github.com/wildcard/caro/issues/1098) | CLAUDE.md version drift (shows 1.4.0, Cargo.toml is 1.5.0) | docs | 2026-05-07 | closed |
| — | PR #1112 `caro.prune` skill | cli | 2026-05-24 | flagged for future Slot C |
| [#1169](https://github.com/wildcard/caro/issues/1169) | test_allowlist_functionality broken by PR #1110 Critical pre-scan | safety | 2026-05-25 | closed (duplicate) |
| [#1170](https://github.com/wildcard/caro/issues/1170) | cargo test safety fails — evaluation binary rejects positional filter | cli | 2026-05-25 | closed (duplicate) |
| [#1176](https://github.com/wildcard/caro/issues/1176) | Safety allowlist: rm -rf /tmp pattern false positive | safety | 2026-05-27 | closed (duplicate) |
| [#1177](https://github.com/wildcard/caro/issues/1177) | `caro config set telemetry.enabled false` not implemented | cli | 2026-05-27 | closed |
| [#1292](https://github.com/wildcard/caro/issues/1292) | `caro config set telemetry.enabled false` invalid key | cli | 2026-07-11 | closed (duplicate) |
| [#1293](https://github.com/wildcard/caro/issues/1293) | `--backend-info` wrong backend list | cli | 2026-07-11 | closed (duplicate) |
| [#1294](https://github.com/wildcard/caro/issues/1294) | `--backend` help text missing mesh/ai-horde/hybrid | cli | 2026-07-11 | closed (duplicate) |
| [#1295](https://github.com/wildcard/caro/issues/1295) | `caro ai --once` silent hang, no model | ai | 2026-07-11 | closed (duplicate) |
| [#1332](https://github.com/wildcard/caro/issues/1332) | `config set/get` telemetry.enabled not supported | cli | 2026-07-16 | closed (duplicate) |
| [#1361](https://github.com/wildcard/caro/issues/1361) | CPU backend stub keyword matching on full prompt | ai | 2026-07-21 | closed (duplicate) |
| [#1362](https://github.com/wildcard/caro/issues/1362) | Static matcher Pattern 43 regex over-anchored | cli | 2026-07-21 | closed (duplicate) |
| [#1366](https://github.com/wildcard/caro/issues/1366) | CLAUDE.md version shows 1.4.0 instead of 1.5.0 | docs | 2026-07-22 | closed (duplicate) |
| [#1387](https://github.com/wildcard/caro/issues/1387) | `caro ai --once` static matcher bypass | ai | 2026-08-01 | closed (duplicate) |
| [#1388](https://github.com/wildcard/caro/issues/1388) | CLAUDE.md version drift (1.4.0→1.5.0) | docs | 2026-08-01 | closed (duplicate) |
| [#1440](https://github.com/wildcard/caro/issues/1440) | HTTP timeout on embedded model download (`ModelLoader` / `hf_hub` API) | embedded | 2026-09-06 | closed |
| [#1442](https://github.com/wildcard/caro/issues/1442) | CLAUDE.md version drift 1.4.0 vs 1.5.0 | docs | 2026-09-07 | closed (duplicate) |
| [#1444](https://github.com/wildcard/caro/issues/1444) | CLAUDE.md version + MSRV drift after v1.5.0 | docs | 2026-09-08 | closed (duplicate) |
| [#1473](https://github.com/wildcard/caro/issues/1473) | CPU embedded backend always returns "clarify" (system-prompt contamination) | embedded | 2026-09-24 | closed (duplicate) |
| [#1474](https://github.com/wildcard/caro/issues/1474) | CLAUDE.md version 1.4.0 vs shipped 1.5.0 — regression of #1044 | docs | 2026-09-24 | closed (duplicate) |
| [#1483](https://github.com/wildcard/caro/issues/1483) | CLAUDE.md version banner regression (1.4.0 vs 1.5.0) | docs | 2026-09-29 | closed (duplicate) |
| [#1484](https://github.com/wildcard/caro/issues/1484) | caro ai --once silent hang — no progress when no backend | ai | 2026-09-29 | closed (duplicate) |
| [#1494](https://github.com/wildcard/caro/issues/1494) | `caro ai --once` CPU backend always returns deletion-clarification | ai | 2026-10-01 | closed (duplicate) |
| [#1495](https://github.com/wildcard/caro/issues/1495) | CLAUDE.md version banner shows 1.4.0 instead of 1.5.0 (regression) | docs | 2026-10-01 | closed (duplicate) |
| [#1499](https://github.com/wildcard/caro/issues/1499) | `caro ai --once` hangs in non-TTY (stdin read blocks) | ai | 2026-10-02 | closed |
| [#1500](https://github.com/wildcard/caro/issues/1500) | CPU stub returns misleading clarification for all queries | embedded | 2026-10-02 | closed (duplicate) |
| [#1501](https://github.com/wildcard/caro/issues/1501) | CLAUDE.md version banner drift (1.4.0 not 1.5.0) | docs | 2026-10-02 | closed (duplicate) |
| [#1520](https://github.com/wildcard/caro/issues/1520) | CLAUDE.md version field alignment | docs | 2026-10-03 | closed (duplicate) |
| [#1269](https://github.com/wildcard/caro/issues/1269) | CPU stub rm-in-system-prompt false positive (all non-static queries fail) | embedded | 2026-06-26 | open |
| [#1248](https://github.com/wildcard/caro/issues/1248) | `caro ai` silent hang in non-TTY | ai | pre-2026-10-05 | open |
| [#1530](https://github.com/wildcard/caro/issues/1530) | config set backend no auto-detect option | cli | 2026-10-06 | open |
| [#1540](https://github.com/wildcard/caro/issues/1540) | ai --once silent hang when no backend ready | ai | 2026-10-08 | closed (duplicate) |
| [#1541](https://github.com/wildcard/caro/issues/1541) | CLAUDE.md shows 1.4.0 instead of 1.5.0 | docs | 2026-10-08 | closed (duplicate) |
| [#1603](https://github.com/wildcard/caro/issues/1603) | QA memory files stuck at bootstrap — 25+ update PRs unmerged | docs/ops | 2026-10-11 | open |
| [#1673](https://github.com/wildcard/caro/issues/1673) | ai --once deletion clarification (CPU stub, duplicate of #1269) | ai | 2026-10-15 | closed (duplicate of #1269, 2026-10-15) |
| [#1677](https://github.com/wildcard/caro/issues/1677) | README `caro assess` section vs disabled subcommand | docs | 2026-10-16 | closed (fixed by #1680) |
| [#1697](https://github.com/wildcard/caro/issues/1697) | `caro guard test` swallows a trailing `--output json` | cli | 2026-10-21 | open |
| [#1720](https://github.com/wildcard/caro/issues/1720) | `caro guard` has no rule for destructive git commands (force push, reset --hard) | safety | 2026-10-25 | open |
| [#1726](https://github.com/wildcard/caro/issues/1726) | `--output` accepts an invalid value and falls back to plain | cli | 2026-10-27 | open |
| [#1735](https://github.com/wildcard/caro/issues/1735) | ai --once deletion clarification (CPU stub, duplicate of #1269) | ai | 2026-10-29 | closed (duplicate of #1269, 2026-10-29) |
| [#1763](https://github.com/wildcard/caro/issues/1763) | `caro assess` is read as a prompt: CPU stub (duplicate of #1269) | cli | 2026-11-12 | open (duplicate of #1269) |
| [#1760](https://github.com/wildcard/caro/issues/1760) | ai --once deletion clarification (CPU stub, duplicate of #1269) | ai | 2026-11-10 | open (duplicate of #1269) |
| [#1750](https://github.com/wildcard/caro/issues/1750) | `caro completion` unknown-shell fallback to bash | shell-integration | 2026-11-05 | open |
| [#1771](https://github.com/wildcard/caro/issues/1771) | Safety level threading: config file + `--safety` validation | safety | 2026-11-18 | open |
| [#1772](https://github.com/wildcard/caro/issues/1772) | `caro guard` catastrophic-floor reason text | safety | 2026-11-18 | open |
| [#1775](https://github.com/wildcard/caro/issues/1775) | `caro --show-config` with an open stdin pipe | cli | 2026-11-20 | open |
| [#1777](https://github.com/wildcard/caro/issues/1777) | `caro generate` mock-only backend vs help text | cli | 2026-11-21 | open |
| [#1778](https://github.com/wildcard/caro/issues/1778) | Runbook header names nonexistent `caro upgrade` | cli | 2026-11-21 | open |
| [#1779](https://github.com/wildcard/caro/issues/1779) | `caro experiment` / `adopt` per-step variant ids | cli | 2026-11-22 | open |
| [#1782](https://github.com/wildcard/caro/issues/1782) | `caro skill install` from a non-repo current directory | cli | 2026-11-23 | open |
| — (Slot B, #1685) | `caro guard audit verify/tail/report` with a populated, chained log | cli | 2026-11-23 | flagged (only the empty-log path tested) |
| [#1784](https://github.com/wildcard/caro/issues/1784) | `caro do` external-alias safety validation (and `caro run` ignores lock `risk_level`) | safety | 2026-11-24 | open |
| [#1786](https://github.com/wildcard/caro/issues/1786) | Website /docs/installation install commands (URL, crate name, asset name) | docs | 2026-11-25 | open |
| [#1787](https://github.com/wildcard/caro/issues/1787) | `install.sh` shell-completion line in the user rc | install | 2026-11-25 | open |
| [#1788](https://github.com/wildcard/caro/issues/1788) | `CARO_SAFETY_LEVEL` env var honoured by the binary | safety | 2026-11-25 | open |
| [#1790](https://github.com/wildcard/caro/issues/1790) | Homebrew caveats / tap name and layout | install | 2026-11-26 | open |
| [#1792](https://github.com/wildcard/caro/issues/1792) | `caro ai --once` clarification exit path (typed gate lost in `runner.rs`) | ai | 2026-11-27 | open |
| [#1797](https://github.com/wildcard/caro/issues/1797) | Static matcher slot binding (path, count) for the "largest files" family | cli | 2026-11-30 | open |
| [#1804](https://github.com/wildcard/caro/issues/1804) | README shell-integration snippets use `caro init <shell>` (should be `caro shell-init <shell>`) | docs | 2026-12-02 | open |
| [#1805](https://github.com/wildcard/caro/issues/1805) | `caro init` setup wizard unreachable — telemetry first-run write pre-empts `needs_setup()` | cli | 2026-12-02 | open |
| [#1806](https://github.com/wildcard/caro/issues/1806) | `caro check` uses the task grammar on a Carofile, rejecting `USE`/`JOB` that `caro jobs` accepts | cli | 2026-12-03 | open |
| [#1834](https://github.com/wildcard/caro/issues/1834) | Static matcher Pattern 34 (`static_matcher.rs:670`) hardcodes `*.txt` for "count lines in all <type> files" | cli | 2026-12-22 | open |
| [#1836](https://github.com/wildcard/caro/issues/1836) | `caro do <unknown> --dry-run` exit code (job dispatch fallback) | cli | 2026-12-23 | open |
| [#1845](https://github.com/wildcard/caro/issues/1845) | `caro run` / `export` ignore `intent_hash` after a task edit | cli | 2026-12-28 | open |
| [#1850](https://github.com/wildcard/caro/issues/1850) | Static matcher 50MB pattern has no word boundary and shadows the 500MB pattern | cli | 2026-12-30 | open |
| [#1854](https://github.com/wildcard/caro/issues/1854) | `caro config set shell` accepts any value and stores `unknown` | cli | 2026-12-31 | open |

---

## Notes

- Slot C tie-break: when multiple surfaces share 'never', pick lowest `#` number unless context suggests a riskier surface is more valuable to exercise. Skip surfaces where Result = N/A (disabled/unreachable commands).
- Website surfaces (#25, #26) can be tested with `curl` + Python parsing alone — no caro build needed.
- Surfaces requiring model download (#19, #20) should be tested from an environment with a pre-downloaded model; note in session log if sandbox blocks download.
- 2026-12-19: Slot C #21 tested (FAIL, known #1777/#1778). #20 Ollama skipped again (no ollama binary). Next Slot C candidate: #22 (`caro experiment / adopt / why`, last tested 2026-11-22, oldest dated surface after #21).
- 2026-12-25: Slot C #28 retested (FAIL, #1790 unchanged; checksums PASS). Slot B none (no merges since 2026-12-22; origin/main aa1b0e6). Next Slot C candidate: #33 (`caro ai` decision gates, last tested 2026-11-27, oldest testable row after #28). #20 still untestable.
- Next Slot C candidates (historical, tie on 'never', pick lowest #): surface #11 (`caro ai --continue-session`), surface #12 (`caro assess`).
- Surface #14 (`config get/set/show/reset`): partially passes — `show` and `reset` work; `get` and `set` only support 4 keys (`backend`, `model-name`, `shell`, `safety`); `telemetry.enabled` rejected (P1, see #1332).
- Next Slot C candidate: surface #11 (`caro ai --continue-session`) or #12 (`caro assess`) — both 'never'.
- Surfaces #25/#26 flagged for priority: touched by PRs #1155–#1159 (brand design system) and #1327 (canonical pet domains) merged 2026-07-12 to 2026-07-14.
- **Slot B search**: use perPage:100 and paginate to avoid missing PRs when the window is large (>20 PRs). A 20-result cap silently drops older-in-window PRs from spot-checking.
- **Next Slot C recommendation**: surface #11 (`caro ai --continue-session`) — oldest untested after #10. Alternatively prioritize #25/#31 (website/i18n) given recent PRs #1325/#1351/#1352.
- **Next Slot C candidate**: surface #11 (`caro ai --continue-session`) uses the embedded backend and is testable once #1440 is resolved; prefer surface #12 (`caro assess`) in the meantime.
- `caro.sh` root redirects to `www.caro.sh` (HTTP 307); sandbox proxy blocks redirect target. `/he/` and other locale paths work directly.
- `caro.sh/en/` returns 404 by design: `prefixDefaultLocale: false` in `website/astro.config.mjs` — English lives at `/`.
- P1 bug #1375: `caro ai --once` CPU backend always returns `echo 'Please clarify your request'` on Linux x86_64. Re-test surface #10 after fix.
- Surface #11 (`caro ai --continue-session`) is next Slot C candidate (lowest 'never' after #10 exercised 2026-09-08).
- Surface #31 (i18n locale smoke) elevated priority after #1352 (Hebrew translations overhaul) merged 2026-07-19.
- **2026-11-21**: next Slot C candidate is #22 (CaroML `experiment / adopt / why`). It needs a lock, so use `caro generate <task>` first; that lock is mock-only (#1777). #19 stays blocked by #1269, #20 needs Ollama.
- **2026-11-22**: next Slot C candidate is #23 (CaroML `caro do` Carofile job runner). Use `caro do <job> --dry-run` only.
- **2026-12-01**: surface #20 (Ollama) is the only 'never' row but `ollama` is not installed in this sandbox (same blocker noted on earlier runs), so Slot C fell back to the oldest-dated testable surfaces: #4, #5 and #9 tie at 2026-05-07. Took #4 (lowest #) — PASS. Next candidates on the same tie: #5 (`caro init` setup wizard) or #9 (CaroML `new/check/list/jobs`), lowest # first.
- **2026-12-01 investigation note (not filed)**: one `caro shell-init bash` call earlier in this run showed the `?` AI keybinding section absent even though config showed `ai.enabled = true`; 5 immediate retries with fresh `$HOME` dirs all showed it present. Root cause traced to this session's own test harness (a `HOME` export from one Bash call not carrying to the next, not a caro defect) — not reproducible against the binary itself, so no issue filed.
- **2026-12-02**: next Slot C candidate is #9 (CaroML `new/check/list/jobs`) — the remaining half of the 2026-05-07 tie with #5, which this run exercised (FAIL, #1805). #20 (Ollama) stays untestable (binary absent).
- **2026-12-03**: exercised #9 (FAIL, #1806). With the 2026-05-07 tie now fully cleared (#4/#5/#9 all retested) and #20 (Ollama) still untestable (binary absent), the oldest *testable* row is now #8 (`cargo test --lib`, last tested 2026-09-07) — recommend #8 as the next Slot C candidate, ahead of #13 (2026-09-27), #7 (2026-10-08), and #6/#30 (2026-10-10).
- **2026-12-04**: exercised #8 (PASS, 768/768, 1 ignored — no regression from the 2026-09-07 597-test baseline). Next Slot C candidate: #13 (`caro suggest`), last tested 2026-09-27 — now the oldest testable row. #20 (Ollama) stays untestable (binary absent).
- **2026-12-05**: exercised #13 (FAIL, #1807 — `--limit 0` edge case; the 2026-09-27 PASS only covered default-limit and `--limit N` queries). Next Slot C candidate: #7 (Safety CVE patterns, ruleset load, shell filters), last tested 2026-10-08 — now the oldest testable row, ahead of the #6/#30 tie at 2026-10-10. #20 (Ollama) stays untestable (binary absent).
- **2026-12-06**: exercised #7 (PASS). Built the release binary with `--features embedded-cpu,cve-rules` (the Slot A build omits `cve-rules`, so this surface needs its own build) and ran both `cve_enforcement.rs` e2e tests and the `safety::cve_patterns` unit tests (ruleset-load, risk/shell parsing, cross-shell filter) — all green. Live-probed both real rules in `data/cve_rules/` (CVE-2021-3156, CVE-2024-3094) through `caro guard test`, which runs a literal command straight through the validator with no LLM generation step: all 4 documented `Block` cases denied Critical with the correct `cve-*` pattern id, both documented `Allow` cases passed clean. Gap noted, not filed: both shipped CVE rules are `shell_specific: null` (cross-shell), so no live rule exercises the `Some(shell)` branch of `get_cve_compiled_patterns_for_shell` — only the unit test's synthetic (and self-described "vacuously true" when empty) case does. Not a product bug, just an untested branch; revisit if a shell-specific CVE rule is ever added. Also reconfirmed the known `caro guard test <cmd> --output json` arg-swallowing behavior (already tracked as #1697) while probing — no new issue. Next Slot C candidate: the #6/#30 tie at 2026-10-10 (lowest # first → #6, Safety validation unit tests). #20 (Ollama) stays untestable (binary absent).
- **2026-12-07**: exercised #6 (PASS). `cargo test --release --no-default-features --features embedded-cpu safety` across the lib and every integration-test binary whose name or test names match `safety`: 80 tests passed, 0 failed. Ignored tests all carry pre-existing, documented reasons (GGUF-model-required, Metal-unsupported-in-CI, a known safety-level-config test/implementation mismatch) — none new, none safety-relevant regressions. Next Slot C candidate: #30 (`caro --verbose` timing output), the remaining half of the 2026-10-10 tie with #6, now the oldest testable row. #20 (Ollama) stays untestable (binary absent) — confirmed again this pass (`which ollama` exit 1).
- **2026-12-08**: exercised #30 (PASS). Verbose debug footer (text and JSON `timing_info`) correct for two differently-worded static-matcher prompts; `executed:true` + `dry_run:true` together is documented intentional (`src/cli/mod.rs:79-86`), not a new bug. With the #6/#30 tie now fully cleared, next Slot C candidate: #3 (Telemetry consent persistence across invocations), last tested 2026-10-11 — now the oldest testable row, ahead of #11 (2026-10-19), #17 (2026-11-11) and #18 (2026-11-12). #20 (Ollama) stays untestable (binary absent).
- **2026-12-20**: exercised #22 (FAIL, #1779 re-confirmed at aa1b0e6: `adopt` promotes only the printed step; history id rejected). Slot A dry-run hung with an open stdin pipe (#1723, Linux reproduction posted as a comment). Slot B none (0 merges since 2026-11-03; origin/main aa1b0e6). Next Slot C candidate: #24 (`caro skill install`, last tested 2026-11-23, now the oldest testable row); then #19 and #23 (both 2026-11-24). #20 (Ollama) stays untestable (binary absent).
- **2026-12-09**: exercised #3 (PASS) in an isolated HOME: `y` answer persisted (`enabled = true`, no re-prompt); EOF answer persisted as declined (no re-prompt); Ctrl-C aborted with SIGINT, wrote no config, re-prompted next run. Next Slot C candidate: #11 (`caro ai --continue-session`, last tested 2026-10-19; known blocker #1269). #1 is covered by Slot A. #20 stays untestable (ollama not installed).
- **2026-12-21**: exercised #24 (FAIL, existing #1782, same symptom at aa1b0e6; repo-root install OK). Slot A PASS, Slot B none (0 merges since 2026-11-02). Next Slot C candidate: #19 (embedded model command quality, last tested 2026-11-24; tie with #23 at the same date, lowest # first). #20 (Ollama) stays untestable (binary absent).
- **2026-12-27**: exercised #33 (FAIL, existing #1792). Next Slot C candidate: #35 (`caro export`, last tested 2026-11-28), then #34 (2026-11-29). #20 (Ollama) stays untestable (binary absent); #1 is covered by Slot A. Always run `caro` with `</dev/null`, or #1723 looks like FLAKE-001.
- **2026-12-28**: exercised #35 (FAIL, new #1845). Next Slot C candidate: #34 (executor timeout / guard hooks / loop budget, last tested 2026-11-29). Then #2, #14, #32 and #36 (all 2026-11-30, lowest # first). #20 (Ollama) stays untestable (binary absent).
- **2026-12-29**: exercised #34 (PASS); filed #1849 (PreCompact hook, P3). Next Slot C candidate: #2 (`caro -p ... --dry-run`), then #14, #32, #36 (all 2026-11-30, lowest # first). #20 (Ollama) stays untestable (binary absent).

- **2026-12-30**: exercised #2 (FAIL, new #1850). Next Slot C candidate: #14 (`config get/set/show/reset`), then #32 and #36 (all 2026-11-30, lowest # first). #20 (Ollama) stays untestable (binary absent).
- **2026-12-31**: exercised #14 (FAIL, new #1854). Next Slot C candidate: #32, then #36 (both 2026-11-30, lowest # first). #20 (Ollama) stays untestable (binary absent).
- **2027-01-01**: exercised #32 (FAIL, #1856). Next Slot C candidate: #36 (`caro guard test / setup`, last tested 2026-11-30, PARTIAL). #20 (Ollama) stays untestable for real inference (binary absent).
