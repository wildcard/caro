# v2.0.0 Release State

**Last Updated**: 2026-12-21 (weekly planning agent run)
**Routine ID**: `trig_01KTFtDwFfs4xHiJ2JVbCgEV`
**Schedule**: Every Monday at 09:00 AM PDT (16:00 UTC)
**Manage at**: https://claude.ai/code/routines/trig_01KTFtDwFfs4xHiJ2JVbCgEV

## Current Status

**Completion**: 59.2% (29/49 milestone items: 20 open, 29 closed; prior record 21 open, 50 total).
**Core feature completion**: 0% (0/5 gantt features implemented)
**Open blockers**: 2 (Gate 1 transcripts; target date reset)
**Target release**: June 30, 2026 → **167 DAYS OVERDUE**
**Status**: BLOCKED — requires target date reset (owner input)
**Merges since 2026-11-02**: none. `main` head is aa1b0e6 (#1740), unchanged since 2026-11-02.

## Blockers

1. **Validation discipline (CRITICAL)** — All 5 core features need 20 user interviews each;
   current count is 0/20 across all five features (`docs/discovery/transcripts/` still holds only README.md).
2. **Target date reset pending** — v2.0.0 target (June 30, 2026) has passed. Decision D1
   default is Q4 2026; extend to Q1 2027 if discovery has not started. Owner input needed.

## Core Feature Issues

| Feature | Issue | Gantt Status | Transcripts |
|---------|-------|-------------|-------------|
| Karo Distributed Intelligence | #133 | OVERDUE (Apr 1–May 1) | 0/20 |
| Dogma Rule Engine | #1075 | OVERDUE (Apr 1–Apr 25) | 0/20 |
| Voice Synthesis | #160 | OVERDUE (Apr 15–May 5) | 0/20 |
| Self-Healing | #1151 | OVERDUE (May 1–May 26) | 0/20 |
| Local Context Indexing | #1152 | OVERDUE (May 15–Jun 15) | 0/20 |

## Next 3 Priority Items

1. Begin user discovery for Self-Healing (#1151) — run `caro.discovery` skill, 20 interviews
2. Begin user discovery for Local Context Indexing (#1152)
3. Reset the v2.0.0 target date (D1 default: Q4 2026; extend to Q1 2027 if discovery not started)

## Open Housekeeping

- PR #1769 ("chore(v2.0.0): weekly planning report 2026-11-16") is still open, from the
  pre-state-storage flow (CONTRACT.md §5). Owner to close.
- Eval regression seen 2026-12-14 and 2026-12-21: `cargo test --test evaluation` exit 1, 23 of 101 failed. Not yet investigated.
  Not yet investigated.

## Weekly Reports

| Date | Report | PR |
|------|--------|----|
| 2026-05-25 | `.claude/memory/v200-weekly-report-2026-05-25.md` | #1173 (closed unmerged Jul 12) |
| 2026-07-06 | `.claude/memory/v200-weekly-report-2026-07-06.md` | n/a (direct commit) |
| 2026-09-28 | `.claude/memory/v200-weekly-report-2026-09-28.md` | #1482 (closed unmerged) |
| 2026-10-05 | `state/weekly-planning/2026-10-05-weekly-demo.md` | n/a (state, no PR) |
| 2026-11-02 | `state/weekly-planning/2026-11-02-weekly-demo.md` | n/a (state, no PR) |
| 2026-11-30 | `state/weekly-planning/2026-11-30-weekly-demo.md` | n/a (state, no PR) |
| 2026-12-07 | `state/weekly-planning/2026-12-07-weekly-demo.md` | n/a (state, no PR) |
| 2026-12-14 | `state/weekly-planning/2026-12-14-weekly-demo.md` | n/a (state, no PR) |
| 2026-12-21 | `state/weekly-planning/2026-12-21-weekly-demo.md` | n/a (state, no PR) |

## Notes

- GitHub milestone: "v2.0.0 - Distributed Autonomy" (milestone #3, due Jun 30 2026)
- All 5 core gantt features blocked by `.claude/rules/validation-discipline.md` Gate 1
- discovery-debt-v2.0 epic in beads tracks validation work
- See `docs/discovery/v2.0-validation-audit.md` for per-feature audit status
