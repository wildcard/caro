# v2.0.0 Release State

**Last Updated**: 2026-12-07 (weekly planning agent run)
**Routine ID**: `trig_01KTFtDwFfs4xHiJ2JVbCgEV`
**Schedule**: Every Monday at 09:00 AM PDT (16:00 UTC)
**Manage at**: https://claude.ai/code/routines/trig_01KTFtDwFfs4xHiJ2JVbCgEV

## Current Status

**Completion**: 58.0% (29/50 GitHub milestone items: 21 open, 29 closed)
**Core feature completion**: 0% (0/5 gantt features implemented)
**Open blockers**: 3 identified (milestone-alignment gap resolved this run)
**Target release**: June 30, 2026 → **160 DAYS OVERDUE**
**Status**: BLOCKED — requires target date reset (owner input)

## Blockers

1. **Validation discipline (CRITICAL)** — All 5 core features need 20 user interviews each;
   current count is 0/20 across all five features (`docs/discovery/transcripts/` still empty)
2. **Release date passed** — June 30, 2026 target; now December 7, 2026 (160 days overdue)
3. **Target date reset deferred** — D1 (July 12) settled scope (v1.5.0 shipped; v2.0.0 stays
   gated for the 5 features; Option B rejected). Only date reset outstanding; D1 default is Q4 2026.

Resolved since last run: PR #1482 (Sept-28 planning PR) is now closed, no action needed.
Milestone-alignment gap (below) is also resolved — #1151/#1152/#1075 all carry the v2.0.0
milestone now.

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
2. Begin user discovery for Local Context Indexing (#1152) — ChromaDB phases 1–3 already done
3. Reset the v2.0.0 target date (D1 default: Q4 2026; extend to Q1 2027 if discovery not started)

## Target Date Reset (owner input needed)

Decision D1 (`docs/decisions/2026-07-12-autonomous-mode-release-scope.md`, accepted 2026-07-12)
resolved the scope question: v1.5.0 shipped the unreleased work; v2.0.0 remains gated pending validation of the
5 distributed-autonomy features. Shipping the 29 items as v2.0.0 was **rejected**
(semver violation; misleading release name for a "Distributed Autonomy" milestone containing zero
distributed-autonomy features).

**Only outstanding**: reset the v2.0.0 milestone target date.
- **D1 default**: Q4 2026 (absent owner input).
- **Extend to Q1 2027** if the first two discovery sprints (Self-Healing #1151, Local Context
  Indexing #1152) have not produced 20 transcripts each by Q4 2026.

## Milestone Alignment Gaps

**Resolved 2026-12-07**: #1151, #1152, and #1075 are now all confirmed assigned to
GitHub milestone #3 (`gh api repos/wildcard/caro/issues?milestone=3` lists all three
as open). No alignment gap remains.

New research-only items tracked since the last run: `guard-policy-dsl` (#1692, open)
and `caro-control-plane` (#1693, open) — both already have tracking issues, so no
new issues were created this run.

## Weekly Reports

| Date | Report | PR |
|------|--------|----|
| 2026-05-25 | `.claude/memory/v200-weekly-report-2026-05-25.md` | #1173 (closed unmerged Jul 12) |
| 2026-07-06 | `.claude/memory/v200-weekly-report-2026-07-06.md` | n/a (direct commit) |
| 2026-09-28 | `.claude/memory/v200-weekly-report-2026-09-28.md` | #1482 (closed unmerged) |
| 2026-10-05 | `state/weekly-planning/2026-10-05-weekly-demo.md` | n/a (state, no PR) |
| 2026-11-02 | `state/weekly-planning/2026-11-02-weekly-demo.md` | n/a (state, no PR) |
| 2026-11-30 | `state/weekly-planning/2026-11-30-weekly-demo.md` | n/a (state, no PR) |
| 2026-12-07 | `state/weekly-planning/2026-12-07-weekly-demo.md` | This run |

Note: #1769 ("chore(v2.0.0): weekly planning report 2026-11-16") is an open PR left
over from before this routine moved to state-based storage (CONTRACT.md §5). This
run does not open PRs for reports and did not close #1769; it needs a human or a
scoped follow-up to close.

## Notes

- GitHub milestone: "v2.0.0 - Distributed Autonomy" (milestone #3, due Jun 30 2026)
- All 5 core gantt features blocked by `.claude/rules/validation-discipline.md` Gate 1
- discovery-debt-v2.0 epic in beads tracks validation work
- See `docs/discovery/v2.0-validation-audit.md` for per-feature audit status
