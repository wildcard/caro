last_run: 2026-12-01
highest_issue_seen: 1800
triaged:
- #1800 | Medium | Improvement | no exact duplicate (related: #1666, #1602, #802/#809/#791 website-copy-drift family); blocked on human design decision per issue body
mismatches:
- #792 | VALIDATOR_MISMATCH (long-standing, unresolved) | epic/planning doc (v1.2.0 roadmap tracking issue, no Exact Command/Steps to Reproduce sections by design) carries bug-report `awaiting-response` since 2026-03-26T08:08:00Z (https://github.com/wildcard/caro/issues/792#issuecomment-4132522228); never will satisfy the template extractor because it is not a bug-template issue. Not reprocessed further this run (pre-existing, not newly surfaced); owner should decide whether to drop the label or exclude epics from the validation workflow trigger.
verified:
- #1797 | validator mismatch from 2026-11-30 (flagged "Missing exact command"/"Missing reproduction steps" at creation despite template headings) self-resolved by 2026-12-01T00:34:40Z revalidation (awaiting-response removed, thank-you comment posted). Could not confirm via REST API whether the body was edited between the two validation runs (no comment/edit event visible) or whether the first run's extraction missed already-present content. Current state is consistent with body evidence; no outstanding mismatch. Disposition unchanged from 2026-11-30: Medium/Bug, related #1645/#1767/#1116.
note:
- state file historically stored at state/issue-triage/last-run.md; this run's prompt asked for state get/put against issue-triage-state.md, which had no prior content (bootstrapped from runs.jsonl + this file instead per contract's exit-1 path). Recommend the stored routine prompt be corrected to reference last-run.md so future runs don't silently re-bootstrap.
