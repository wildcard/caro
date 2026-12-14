# Weekly Demo Report — 2026-12-14

**Needs you:** Reset the v2.0.0 target date (decision D1). Default: Q4 2026. Extend to Q1 2027 if discovery has not started.

**Result:** No feature merges this week (2026-12-07 to 2026-12-14). Demo count 0, rehearsal count 0. Last commit on `main`: aa1b0e6 (#1740, 2026-11-02). No commit has landed on `main` since then.

**Gaps:** 6 (listed below).

## Shipped features

No feature merged in the last 7 days. Nothing to demo or rehearse.

## v2.0.0 milestone

- Milestone 3: 21 open, 29 closed (58%). Unchanged since 2026-12-07.
- Core features (gantt): Karo #133, Dogma #1075, Voice #160, Self-Healing #1151, Local Context Indexing #1152. All five have open issues. No new tracking issues were needed.
- Open PRs with the v2.0.0 milestone: none. No `[agent]` CI comments were posted.
- Discovery (Gate 1): 0 of 20 transcripts in `docs/discovery/transcripts/` (only README.md present).
- Target date: 2026-06-30, now 167 days overdue.

## Pareto table (cargo test --test evaluation)

Run at checkout SHA aa1b0e6 on 2026-12-14 16:05 UTC. The harness prints "Branch: unknown, Commit: unknown", so the SHA comes from the checkout.

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Pareto View by Backend (pass ↑, ECE ↓, cost ↓, p95 ↓, agree ↑)            │
├─────────────────┬────────┬────────┬────────────┬─────────┬────────────────┤
│ Backend         │  pass  │    ECE │ $/pass     │  p95 ms │ risk agreement │
├─────────────────┼────────┼────────┼────────────┼─────────┼────────────────┤
│ static_matcher  │  77.2% │  0.153 │     0.0000 │       5 │            n/a │
└─────────────────┴────────┴────────┴────────────┴─────────┴────────────────┘
```

Only `static_matcher` ran. No LLM backend was in this run, so there is no comparison to make.

## Gaps

1. **Eval exit 1: "Regressions detected".** 23 of 101 cases failed. MultiBackend passed 4 of 25 (16.0%). Cause not investigated this run.
2. **Eval provenance.** The harness does not record branch or commit. The SHA here is the checkout HEAD.
3. **Risk agreement is n/a.** The reference labeller produced no agreement value for this backend.
4. **Stale PR #1769** ("weekly planning report 2026-11-16", open since 2026-11-17) still uses the old report flow. Not closed: this routine has no authority to close it. Owner to close.
5. **Gate 1 blocked.** 0 of 20 transcripts. No v2.0.0 feature can clear validation-discipline gates.
6. **Target date unreset.** Owner input needed (see Needs you).

## Next priority items

1. Start discovery for Self-Healing (#1151): run `caro.discovery`, target 20 interviews.
2. Start discovery for Local Context Indexing (#1152).
3. Investigate the eval regression (gap 1) before the next weekly Pareto run.
