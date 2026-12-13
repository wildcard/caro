last_run: 2026-12-13
highest_issue_seen: 1818
note_cursor: repo max issue number is 1818. Run 2026-12-13 listed the 30 newest items (state=all, created desc). #1819-#1825 are PRs, not issues. Zero non-PR issues above 1818 since 2026-12-09 (checked with since= filter). Cursor unchanged.
triaged:
- #1818 | Medium priority, Bug (CI) | "ci: Mass Translation workflow fails every run; env names do not match translate-multi-backend.js". Labels bug, backend, ci/cd; no needs-triage. Duplicate search 2026-12-11, 12-12, 12-13: none. Related: #465, #687, PR #1825 (fix(ci): retire the Mass Translation workflow, open). Fix may involve paid API calls; PR body marks Needs human: yes. Not a bug-template issue; no mismatch.
- #1814 | Medium priority, Bug (CI) | "ci: CVE Rule Sync fails: npm workspace 'scripts' not declared". Duplicate: none (related #1609, closed). No mismatch. Label gap: still carries needs-triage (re-checked 2026-12-13, labels bug,documentation,security,needs-triage).
- #1815 | Medium priority, Bug (CI) | "ci: Modulization Cadence fails: claude-code-action needs id-token: write". Duplicate: none. No mismatch. Label gap: still carries needs-triage (re-checked 2026-12-13).
- #1811 (2026-12-12 run) | Low priority, Bug (CI) | "ci: Lock Old Threads fails on invalid process-only: 100". Duplicate: none; related PR #1813 (open). Not a mismatch. Not re-checked 2026-12-13.
mismatches:
- #792 | VALIDATOR_MISMATCH (unresolved since 2026-03-26; re-verified 2026-12-13) | issue https://github.com/wildcard/caro/issues/792 ; validation comment https://github.com/wildcard/caro/issues/792#issuecomment-4132522228 (2026-03-26, github-actions[bot], "Missing Information"). Exact reason: body is a v1.2.0 epic with only Phase 1-5 headings; no "### Exact Command" or "### Steps to Reproduce" heading. Labels still bug + awaiting-response; issue updated 2026-12-12T01:05Z. bug-report-validation.yml fires on any issue with the bug label, so it flags this epic. awaiting-response does not mean the author owes input. Owner decision needed: drop the bug label from the epic, or make the validator skip non-template issues.
verified:
- #1797 | re-checked 2026-12-13: both exact headings present ("### Exact Command", "### Steps to Reproduce"); no awaiting-response label; validated comment https://github.com/wildcard/caro/issues/1797#issuecomment-7296493489 (2026-12-01). Clean. Known example verified; reporter not re-asked.
gaps:
- plugin:engineering:github MCP did not connect (403, repository-scoped session). gh auth status reports GH_TOKEN invalid, but gh api REST reads succeed and were used for all lookups.
- Stored trigger prompt names issue-triage-state.md; legacy state/issue-triage/last-run.md may still exist. Owner should align the trigger prompt and retire last-run.md.
- Label changes, #792 decision and #1814/#1815 needs-triage cleanup are outside this triage prompt and were not made.
