# Caro software factory loop

How work moves from a finding to a merged change without waiting on a person,
and where people stay in the loop. Routines follow `CONTRACT.md` for status.

| Stage | Owner | Output |
|---|---|---|
| Find | QA rotation, issue triage, flaky-test tracker, dependabot | Issues with exact repro commands |
| Specify | Queue implementer (promotion step), maintainers | Issues labelled `ready-for-agent` that meet the agent-task template |
| Implement | Queue implementer, broken-window sweep, CI green keeper | One PR per run, with a regression test for behavior changes |
| Review and merge | Merge steward | Review comment on every ready PR; low-risk PRs merged on green CI; the rest on one batched decision for the maintainer |
| Measure | Weekly factory scorecard | Lead time, agent share, revert rate, red-main days, backlog, routine health |

## The `ready-for-agent` bar

An issue gets the label only when it has intended behavior, checkable
acceptance criteria, a repro command with its revision, and an allowed scope,
and it is size M or smaller. Never label safety-pattern, security-policy,
release, publishing-workflow or dependency-major issues: those stay with the
maintainer (`needs-human`).

## Human gates

Merges outside the low-risk class (docs-only, dependabot patch or minor,
test-only), releases and tags, fork CI approval, safety and security policy
changes, and spending.
