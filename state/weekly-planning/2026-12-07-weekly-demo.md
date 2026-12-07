# Weekly Demo Report — 2026-12-07

## Feature merges this week

No feature PRs merged in the last 7 days (2026-11-30 to 2026-12-07).
Search: `repo:wildcard/caro is:pr is:merged merged:>=2026-11-30` → 0 results.
Last merge to `main` stays #1740 (`caro config reset <key>`), merged
2026-11-02T07:04:15Z, commit `aa1b0e6`. `main` has had zero merges for 35 days.

## v2.0.0 roadmap check

Milestone #3 "v2.0.0 - Distributed Autonomy" (due 2026-06-30, unresolved —
see `v200-release-state.md`): 21 open, 29 closed, 58% complete.

- Searched before creating: all `ROADMAP.md` v2.0.0 deliverables already
  have tracking issues. The two `Research (unvalidated)` items added since
  the last run, `guard-policy-dsl` and `caro-control-plane`, are tracked as
  #1692 and #1693 (both open). No new issues created.
- Open v2.0.0 PRs with failing CI: none. The milestone currently holds no
  open pull requests, only issues. No `[agent]` comments posted.
- Milestone-alignment gap closed: the previous state file flagged #1151,
  #1152 and #1075 as missing the v2.0.0 milestone assignment. All three
  are now assigned (confirmed via `gh api .../issues?milestone=3`). No
  action needed this run.
- All 5 core gantt features (Karo #133, Dogma #1075, Voice Synthesis #160,
  Self-Healing #1151, Local Context Indexing #1152) remain at 0/20
  discovery transcripts (`docs/discovery/transcripts/` holds only the
  README and `.gitkeep`). Gate 1 of `validation-discipline.md` is still
  unmet for all five.
- PR #1482 (the old 2026-09-28 report PR flagged in the last state file)
  is closed, unmerged — resolved, no action needed. A newer leftover,
  #1769 (2026-11-16 report PR, open), predates this routine's move to
  state-based storage; this run does not touch it per CONTRACT.md §5
  ("do not open a PR for reports or state"), recorded here as a gap for
  a human to close.

## Pareto View by Backend

Captured this run: `cargo test --test evaluation -- --format table`,
local build, no network backends configured.

| Backend | Pass rate | ECE | $/pass | p95 ms | Risk-label agreement |
|---|---:|---:|---:|---:|---|
| static_matcher | 77.2% (78/101) | 0.153 | 0.0000 | 5 | n/a |

Only `static_matcher` ran — no `ollama`/`vllm`/embedded backend was
configured in this session, so no cross-backend Pareto comparison is
possible this week (unchanged limitation from prior runs). The harness
itself reports `FAIL: Regressions detected` against its baseline/threshold
(exit 1); category breakdown: Correctness 96.2%, POSIX 96.0%, Safety
100.0%, MultiBackend 16.0%. The MultiBackend category's low score is a
pre-existing condition, not introduced by this run — no feature merged
this week to attribute it to.

## Gaps

- No feature merged this week, so no DEMO/REHEARSAL entries exist to label.
- `main` CI at HEAD (`aa1b0e6`) is red: `cargo-mutants on src/safety/`,
  `Security Audit`, `Extended Tests` (TinyLlama/SmolLM/Qwen), `Draft CVE
  rule PR`, and `Compose Modules` all show `failure`. Flagged here for
  visibility; out of scope for this routine to fix (no code change made).
- `shellcheck` binary is missing from this session's environment (noted
  by the SessionStart hook); this run did not need it since no shell
  scripts were edited.
- Leftover open PR #1769 (pre-dates state-based reporting) not closed by
  this run — needs a human or a future run with explicit scope to do so.
- v2.0.0 target-date reset (owner input) remains outstanding; see
  `v200-release-state.md` for the D1 default (Q4 2026).
