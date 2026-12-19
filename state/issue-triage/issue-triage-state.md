last_run: 2026-12-19
highest_issue_seen: 1818
note_cursor: repo max non-PR issue number is 1818 (created 2026-12-09). Run 2026-12-19 listed state=all issues sorted by created and found no non-PR issue above 1818; #1819-#1828 are all PRs. Cursor unchanged.
triaged:
- #1818 | Medium priority, Bug (CI) | "ci: Mass Translation workflow fails every run". Labels bug, backend, ci/cd. Re-checked 2026-12-19: updated_at still 2026-12-09, no change. Related PR #1825 (open, "retire the Mass Translation workflow"). Duplicate search: none new (only #1825 and closed #677). No mismatch.
- #1814 | Medium priority, Bug (CI, security label) | "ci: CVE Rule Sync fails: npm workspace 'scripts' not declared". Re-checked 2026-12-19: updated_at still 2026-12-08; labels still bug, documentation, security, needs-triage. Duplicate evidence: none new (PRs #1646, #1454 unrelated; #879/#882 closed predecessors). Label gap: needs-triage still set.
- #1815 | Medium priority, Bug (CI) | "ci: Modulization Cadence fails: claude-code-action needs id-token: write". Re-checked 2026-12-19: updated_at still 2026-12-08; labels still bug, enhancement, needs-triage. Duplicate evidence: none new (closed PR #600 is the original feature). Label gap: needs-triage still set.
- #1811 | Low priority, Bug (CI) | "ci: Lock Old Threads fails on invalid process-only: 100". Re-checked 2026-12-19: updated_at still 2026-12-07. Related PR #1813 (open, "use valid lock-threads v6 inputs"). Duplicate evidence: none new.
mismatches:
- #792 | VALIDATOR_MISMATCH (unresolved since 2026-03-26; re-verified 2026-12-19) | issue https://github.com/wildcard/caro/issues/792 ; validation comment https://github.com/wildcard/caro/issues/792#issuecomment-4132522228 (github-actions[bot], "Missing Information", 2026-03-26). Exact reason: body is a v1.2.0 epic with headings Problem/Goal/Work Streams/Phase 1-5/Key Metrics/Specs/Decisions/Out of Scope; no "### Exact Command" or "### Steps to Reproduce" heading. Labels still include bug and awaiting-response (updated 2026-12-16T01:04Z; later comments are [agent] status posts only). bug-report-validation.yml fires on any issue with the bug label, so it flags this epic. awaiting-response does not mean the author owes input. Owner decision needed: drop the bug label from the epic, or make the validator skip non-template issues.
verified:
- #1797 | re-checked 2026-12-19: updated_at still 2026-12-01. Both exact headings present ("### Exact Command" line 19, "### Steps to Reproduce" line 23). Labels have no awaiting-response. Clean. Known example verified; reporter not re-asked.
gaps:
- gh auth status reports GH_TOKEN invalid, but gh api REST reads succeed and were used for all lookups (2026-12-19).
- plugin:engineering:github MCP still fails (403, repository-scoped session).
- Duplicate evidence this run reuses the 2026-12-18 searches plus fresh REST listings; no new free-text search was run (search API not used).
- Awaiting-response issues outside this scope were not validated: #1790, #1788, #1787, #1786, #1784, #1782, #1779, #1778, #1777, #1775, #1772, #1771, #1767, #1763, #1760, #1753, #1752, #1750.
- No labels, issues, comments or closes changed. #792 decision and #1814/#1815 needs-triage cleanup are owner actions.
