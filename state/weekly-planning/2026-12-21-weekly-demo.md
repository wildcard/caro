# Weekly Demo Report: 2026-12-21

**Needs you:** The v2.0.0 track is blocked on two owner decisions. (1) Reset the target date (D1 default: Q4 2026; extend to Q1 2027 if discovery has not started). (2) Confirm discovery can start: 0 of 100 transcripts exist (20 per core feature, 5 features).

**Result:** No feature merged to `main` in the last 7 days. `main` head is `aa1b0e6`, committed 2026-11-02. No demos or rehearsals this week.

**Evaluation:** `cargo test --test evaluation` exits 1 ("Regressions detected"). 23 of 101 tests fail. This matches the 2026-12-14 run.

## Shipped features

None. The last merge to `main` is #1740 (`caro config reset <key>`), dated 2026-11-02.

## Milestone status (v2.0.0, milestone #3)

- Open: 20 items. Closed: 29 items. Total: 49. The prior record showed 21 open and 50 total.
- Roadmap features: all 5 tracked. Karo #133, Dogma #1075, Voice Synthesis #160, Self-Healing #1151, Local Context Indexing #1152.
- Tracking issues created this run: none. Every roadmap item already had one.
- Open PRs carrying milestone v2.0.0: none. Open PRs with failing CI were not commented on, because none carries the milestone.

## Pareto table (from `cargo test --test evaluation`)

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Pareto View by Backend (pass ↑, ECE ↓, cost ↓, p95 ↓, agree ↑)            │
├─────────────────┬────────┬────────┬────────────┬─────────┬────────────────┤
│ Backend         │  pass  │    ECE │ $/pass     │  p95 ms │ risk agreement │
├─────────────────┼────────┼────────┼────────────┼─────────┼────────────────┤
│ static_matcher  │  77.2% │  0.153 │     0.0000 │       8 │            n/a │
└─────────────────┴────────┴────────┴────────────┴─────────┴────────────────┘
```

Only one backend ran (`static_matcher`). The table cannot show a trade-off yet.

## Gaps

1. **Evaluation regression.** 23 of 101 tests fail. Category MultiBackend: 21 of 25 fail. Not yet investigated. Source: this run's log.
2. **Validation Gate 1.** 0 of 100 interview transcripts exist. Gate 1 is unmet for all 5 features. Source: `docs/discovery/transcripts/`, per the prior state record.
3. **Stale housekeeping.** PR #1769 (weekly planning report 2026-11-16) is still open. It predates state storage. Owner should close it.

## Demo / rehearsal count

- demo=0
- rehearsal=0
- gaps=3
