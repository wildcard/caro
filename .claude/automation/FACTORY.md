# Caro software factory loop

How work moves from a finding to a merged change without waiting on a person,
and where people stay in the loop. Routines follow `CONTRACT.md` for status.

The owners below are scheduled tasks. The queue implementer, merge steward,
CI green keeper and weekly factory scorecard were created on 2026-12-07 in the
maintainer's Caro Claude project; their first runs are on 2026-12-07 and
2026-12-08. Each records its runs with `bin/routine-status`.

| Stage | Owner | Output |
|---|---|---|
| Find | QA rotation, issue triage, flaky-test tracker, dependabot | Issues with exact repro commands |
| Specify | Queue implementer (promotion step), maintainers | Issues labelled `ready-for-agent` that meet the bar below |
| Implement | Queue implementer, CI green keeper | One PR per run, with a regression test for behavior changes |
| Review and merge | Merge steward | Review comment on every ready PR; low-risk PRs merged on green CI; the rest on one batched decision for the maintainer |
| Measure | Weekly factory scorecard | Lead time, agent share, revert rate, red-main days, backlog, routine health |

## The `ready-for-agent` bar

An issue gets the label only when it has intended behavior, checkable
acceptance criteria, a repro command with its revision, and an allowed scope,
and it is size M or smaller. The issue form never applies the label; a
maintainer or the queue implementer adds it after checking this bar.

Never label safety-pattern, security-policy, release, publishing-workflow or
dependency-major issues: those stay with the maintainer (`needs-human`). The
allowed scope must not include any path that
`.claude/automation/config/policy.yaml` marks `auto_dispatch: false` (for
example `src/safety/patterns.rs`, `src/execution/**`, `.github/workflows/**`),
and must respect any `constraint` that file sets for a path.

## Merge policy

On 2026-12-07 the maintainer decided that low-risk PRs (docs-only, dependabot
patch or minor bumps, test-only changes) merge once required CI is green and
the merge steward's review finds nothing blocking. This replaces
`PR_MANAGEMENT_DRS.md`'s manual-merge and one-approval rule for that class
only. Every other PR still needs the maintainer's decision, which the merge
steward requests in one batch.

A PR is not low-risk if it touches any path that `policy.yaml` marks
`auto_dispatch: false`, with one exception: a dependabot patch or minor bump
that changes only dependency versions in `Cargo.toml` / `Cargo.lock` (its
`deps_only` constraint), which the maintainer's decision covers. Bumps to
`.github/workflows/**` (GitHub Actions versions) always go to the maintainer.

## Human gates

Merges outside the low-risk class, releases and tags, fork CI approval, safety
and security policy changes, refuse-listed paths, and spending.
