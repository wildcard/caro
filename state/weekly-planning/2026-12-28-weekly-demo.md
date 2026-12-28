# Weekly Demo Report: 2026-12-28

**Needs you:**
1. Set the new v2.0.0 target date. Default: Q1 2027, because discovery has not started and Q4 2026 ends in 3 days.
2. Start discovery, or park v2.0.0. Default: park it until one interview exists. 0 of 100 transcripts exist.

**Result:** No feature merged to `main` in the last 7 days (`main` is `aa1b0e6`, unchanged since 2026-11-02).

**Correction:** The 2026-12-14 and 2026-12-21 reports recorded an evaluation "regression". No regression is shown. Filed #1846.

## Shipped features

None. No demos, no rehearsals.

## Milestone v2.0.0 (milestone #3)

- Open: 21. Closed: 29. Total: 50. The 2026-12-21 report said 20 open and 49 total.
- Days past the 2026-06-30 due date: 181.
- The 5 core features have tracking issues: #133, #1075, #160, #1151, #1152.
- Roadmap deliverables from unmerged PRs have open issues: #134, #149, #168.
- Tracking issues created: none.
- Open PRs on the milestone: none.

## Open PRs titled v2.0.0 (old report PRs)

| PR | Failing checks | Action this run |
|----|----------------|-----------------|
| #1694 | cla-check | `[agent]` comment posted |
| #1725 | cla-check, Unit Tests (ubuntu), Security Audit | already commented 2026-11-02 |
| #1745 | cla-check, Security Audit | already commented 2026-11-09 |
| #1769 | check-labels, Security Audit | no comment: it would reset the stale timer |

All four are superseded by state-branch reports. Recommendation: close them.

## Evaluation (`cargo test --test evaluation` at `aa1b0e6`)

- Exit 1. 78 of 101 passed (77.2%), 23 failed.
- Failures: MultiBackend 21, Correctness 1, POSIX 1, Safety 0.
- "Regressions detected" means the pass rate is under a fixed 95%. No baseline was compared (#1846).
- CI Evaluation passed on this commit: https://github.com/wildcard/caro/actions/runs/41403902639
- MultiBackend runs with one backend only (TODO at `tests/evaluation/main.rs:201`).

## Pareto table

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Pareto View by Backend (pass ↑, ECE ↓, cost ↓, p95 ↓, agree ↑)            │
├─────────────────┬────────┬────────┬────────────┬─────────┬────────────────┤
│ Backend         │  pass  │    ECE │ $/pass     │  p95 ms │ risk agreement │
├─────────────────┼────────┼────────┼────────────┼─────────┼────────────────┤
│ static_matcher  │  77.2% │  0.153 │     0.0000 │      15 │            n/a │
└─────────────────┴────────┴────────┴────────────┴─────────┴────────────────┘
```

## Gaps

1. Validation Gate 1: 0 of 100 transcripts (`docs/discovery/transcripts/` holds only README.md).
2. v2.0.0 target date is not reset.
3. 23 evaluation cases fail. The individual cases were not investigated.
4. Report PRs #1694, #1725, #1745 and #1769 are still open.

demo=0 rehearsal=0 gaps=4
