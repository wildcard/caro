last_run: 2026-12-15
highest_issue_seen: 1818
note_cursor: repo max issue number is 1818. Run 2026-12-15 listed issues created since 2026-12-01 (state=all, created desc). No non-PR issue above 1818 exists; #1819-#1825 are PRs. Cursor unchanged.
triaged:
- #1818 | Medium priority, Bug (CI) | "ci: Mass Translation workflow fails every run". Labels bug, backend, ci/cd. Not re-checked 2026-12-15 (no new issue). Related PR #1825 (open). No mismatch.
- #1814 | Medium priority, Bug (CI) | "ci: CVE Rule Sync fails: npm workspace 'scripts' not declared". Label gap: still carries needs-triage (re-checked 2026-12-15).
- #1815 | Medium priority, Bug (CI) | "ci: Modulization Cadence fails: claude-code-action needs id-token: write". Label gap: still carries needs-triage (re-checked 2026-12-15).
- #1811 | Low priority, Bug (CI) | "ci: Lock Old Threads fails on invalid process-only: 100". Related PR #1813 (open). Not re-checked 2026-12-15.
mismatches:
- #792 | VALIDATOR_MISMATCH (unresolved since 2026-03-26; re-verified 2026-12-15) | issue https://github.com/wildcard/caro/issues/792 ; validation comment https://github.com/wildcard/caro/issues/792#issuecomment-4132522228 (2026-03-26, github-actions[bot], "Missing Information"). Exact reason: body is a v1.2.0 epic with only Problem/Goal/Work Streams/Phase 1-5/Key Metrics/Specs/Decisions/Out of Scope headings; no "### Exact Command" or "### Steps to Reproduce" heading. Labels still bug + awaiting-response + needs-triage; issue updated 2026-12-12T01:05Z. bug-report-validation.yml fires on any issue with the bug label, so it flags this epic. awaiting-response does not mean the author owes input. Owner decision needed: drop the bug label from the epic, or make the validator skip non-template issues.
verified:
- #1797 | re-checked 2026-12-15: both exact headings present ("### Exact Command" line 19, "### Steps to Reproduce" line 23); labels bug,documentation,enhancement,safety,backend,platform/linux,P2,qa; no awaiting-response label. Clean. Known example verified; reporter not re-asked.
gaps:
- plugin:engineering:github MCP still fails (403, repository-scoped session). gh auth status reports GH_TOKEN login failed, but gh api REST reads succeed and were used for all lookups.
- Awaiting-response issues #1790, #1787, #1786, #1750 were not validated this run: outside the new-issue and carried-mismatch scope. Owner may want a validator check on them.
- Stored trigger prompt names issue-triage-state.md; legacy state/issue-triage/last-run.md may still exist. Owner should align the trigger prompt and retire last-run.md.
- Label changes, #792 decision and #1814/#1815 needs-triage cleanup are outside this triage prompt and were not made.
