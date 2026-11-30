# v2.0.0 Release State

**Last Updated**: 2026-11-30 (weekly planning agent run)
**Routine ID**: `trig_01KTFtDwFfs4xHiJ2JVbCgEV` (slug `v200-weekly-planning`)
**Schedule**: Every Monday at 16:00 UTC

## Current Status

**Completion**: 58% (29/50 milestone #3 items; issues only: 2/23 = 8.7%)
**Core feature completion**: 0% (0/5; each 0/20 transcripts)
**Open blockers**: 5
**Target release**: June 30, 2026 (153 days overdue; not reset)
**Status**: BLOCKED

## Blockers
1. Gate 1: 0/20 transcripts on all five research lines.
2. Target date not reset on milestone #3.
3. Five stale planning PRs open: #1694, #1725, #1745, #1757, #1769. Owner should close them.
4. ROADMAP.md v2.0.0 counts are stale (says 13 open / 8 closed).
5. No commits on `main` since 2026-11-02 (four weeks).

## Next 3 Priority Items
1. Discovery for Self-Healing (#1151)
2. Discovery for Local Context Indexing (#1152)
3. Reset milestone #3 date; close the stale planning PRs

## Reports
| Date | Location |
|------|----------|
| 2026-10-12 | `state/v200-weekly-planning/2026-10-12-weekly-report.md` |
| 2026-10-19 … 2026-11-16 | Only in open PRs #1694, #1725, #1745, #1757, #1769 |
| 2026-11-23 | `state/v200-weekly-planning/2026-11-23-weekly-report.md` |
| 2026-11-30 | `state/v200-weekly-planning/2026-11-30-weekly-report.md` |

## Notes
- Milestone: "v2.0.0 - Distributed Autonomy" (#3). No `milestone:v2.0.0` label exists; query the milestone.
- Store state with `bin/routine-status state put v200-weekly-planning <file>`. Do not open a PR (CONTRACT.md section 5).
- Weekly demo report (feature-evidence.md) goes to `state/weekly-planning/<date>-weekly-demo.md`.
