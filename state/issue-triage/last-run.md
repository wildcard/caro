last_run: 2026-12-04
highest_issue_seen: 1806
triaged:
- none | no issues created or updated since the prior run's cutoff (2026-12-03T14:14:20Z); highest issue number in the repo is still #1806, same as last run's cursor.
mismatches:
- #792 | VALIDATOR_MISMATCH (long-standing, unresolved since 2026-03-26, 4th consecutive run unchanged) | https://github.com/wildcard/caro/issues/792 ; validation comment: https://github.com/wildcard/caro/issues/792#issuecomment-4132522228 ; epic/planning doc (v1.2.0 roadmap tracking issue) has only "### Phase N" headings, never "### Exact Command"/"### Steps to Reproduce", so bug-report-validation.yml (triggers on any issue carrying the `bug` label, not just template-filed ones) always flags it incomplete; awaiting-response does not mean the author owes input. Re-verified this run: still open, still carries awaiting-response, updated_at unchanged (2026-12-01T01:09:00Z, before this run's window) — no new evidence.
verified:
- #1797 | re-checked this run: still clean (no awaiting-response, updated_at 2026-12-01T00:34:41Z, unchanged since prior verification) — no outstanding mismatch.
note:
- state file historically stored at state/issue-triage/last-run.md. The scheduled routine's stored prompt still asks for state get/put against issue-triage-state.md (confirmed again this run: `state get issue-triage issue-triage-state.md` returns exit 1, no prior content). This is the 4th consecutive run surfacing this; owner/trigger-config access is needed to correct the stored prompt to reference last-run.md. This run again bootstrapped from this file + runs.jsonl per the contract's exit-1 path and continued writing the cursor here rather than forking a second, poorer-detail state file.
