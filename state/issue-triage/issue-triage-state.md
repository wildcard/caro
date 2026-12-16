last_run: 2026-12-16
highest_issue_seen: 1818
note_cursor: repo max non-PR issue number is 1818 (created 2026-12-09). Run 2026-12-16 listed issues created since 2026-12-01 (state=all, created desc). #1819-#1827 are all PRs. No new non-PR issue above cursor. Cursor unchanged.
triaged:
- #1818 | Medium priority, Bug (CI) | "ci: Mass Translation workflow fails every run". Labels bug, backend, ci/cd. Re-listed 2026-12-16 (updated 2026-12-09, no change). Related PR #1825 (open). No mismatch.
- #1814 | Medium priority, Bug (CI) | "ci: CVE Rule Sync fails: npm workspace 'scripts' not declared". Label gap: still carries needs-triage (re-checked 2026-12-16, updated 2026-12-08).
- #1815 | Medium priority, Bug (CI) | "ci: Modulization Cadence fails: claude-code-action needs id-token: write". Label gap: still carries needs-triage (re-checked 2026-12-16, updated 2026-12-08).
- #1811 | Low priority, Bug (CI) | "ci: Lock Old Threads fails on invalid process-only: 100". Related PR #1813 (open). Re-checked 2026-12-16: labels bug,ci, updated 2026-12-07.
mismatches:
- #792 | VALIDATOR_MISMATCH (unresolved since 2026-03-26; re-verified 2026-12-16) | issue https://github.com/wildcard/caro/issues/792 ; validation comment https://github.com/wildcard/caro/issues/792#issuecomment-4132522228 (github-actions[bot], "Missing Information"). Exact reason: body is a v1.2.0 epic with only Problem/Goal/Work Streams/Phase 1-5/Key Metrics/Specs/Decisions/Out of Scope headings; no "### Exact Command" or "### Steps to Reproduce" heading. Labels now bug, documentation, enhancement, security, awaiting-response, safety, backend, needs-triage, performance, platform/linux, platform/windows, epic (updated 2026-12-16T01:04Z; the 12-16 label/event change is not a reporter response). bug-report-validation.yml fires on any issue with the bug label, so it flags this epic. awaiting-response does not mean the author owes input. Owner decision needed: drop the bug label from the epic, or make the validator skip non-template issues.
verified:
- #1797 | re-checked 2026-12-16: both exact headings present ("### Exact Command" line 19, "### Steps to Reproduce" line 23); validator comment 2026-11-30 "Missing Information" superseded by "Bug Report Validated" 2026-12-01. Labels bug,documentation,enhancement,safety,backend,platform/linux,P2,qa; no awaiting-response label. Clean. Known example verified; reporter not re-asked.
gaps:
- gh auth status reports GH_TOKEN login failed, but gh api REST reads succeed and were used for all lookups.
- plugin:engineering:github MCP still fails (403, repository-scoped session).
- Awaiting-response issues #1790, #1788, #1787, #1786, #1784, #1782, #1779, #1778, #1777, #1775, #1772, #1771, #1767, #1763, #1760, #1753, #1752, #1750 were not validated this run: outside the new-issue and carried-mismatch scope. Owner may want a validator check on them.
- Legacy state/issue-triage/last-run.md may still exist; owner should retire it and align the trigger prompt with issue-triage-state.md.
- Label changes, #792 decision and #1814/#1815 needs-triage cleanup are outside this triage prompt and were not made.
