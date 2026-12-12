last_run: 2026-12-12
highest_issue_seen: 1818
note_cursor: repo max issue number is 1818; #1825, #1824, #1823, #1822, #1821, #1820, #1819, #1817, #1816, #1813, #1812 are PRs, not issues. Run 2026-12-12 found no issue numbered above 1818 (list checked newest-first, state=all, 15 newest items).
triaged:
- #1818 | Medium priority, Bug (CI) | ci: Mass Translation (translate-all.yml) fails every locale: workflow passes LOCALE/BACKEND and CLI flags, script reads TARGET_LOCALE/TRANSLATION_BACKEND and has no argv parsing. Labels bug, backend, ci/cd; no needs-triage label. Duplicate search 2026-12-11 and 2026-12-12: none. Related: #465 (added the action), #687 epic, PR #1825 (fix(ci): retire the Mass Translation workflow, open 2026-12-11, labels ci/cd, path:refuse-list). Fix involves paid API calls, so body marks it Needs human: yes. Not a bug-template issue, no mismatch.
- #1814 | Medium priority, Bug (CI) | ci: CVE Rule Sync fails: root package.json workspaces omits scripts. Duplicate search: none. Related: #1609 (closed, stale nested lockfiles). Validator: no mismatch. Label gap: still carries needs-triage (re-checked 2026-12-12).
- #1815 | Medium priority, Bug (CI) | ci: Modulization Cadence fails: modulization.yml has no permissions block, needs id-token: write. Duplicate search: none. Validator: no mismatch. Label gap: still carries needs-triage (re-checked 2026-12-12).
- #1811 (prior run) | Low priority, Bug (CI) | ci: Lock Old Threads fails on invalid process-only: 100 (.github/workflows/lock-threads.yml). No duplicate. Not a mismatch. Related: PR #1813 (fix(ci): use valid lock-threads v6 inputs, open).
mismatches:
- #792 | VALIDATOR_MISMATCH (unresolved since 2026-03-26; 12th consecutive run unchanged in substance) | https://github.com/wildcard/caro/issues/792 ; validation comment: https://github.com/wildcard/caro/issues/792#issuecomment-4132522228 ; exact reason: the body is a v1.2.0 epic with no "### Exact Command" or "### Steps to Reproduce" headings (re-verified 2026-12-12: body headings are Phase 1-5 only; issue updated 2026-12-12T01:05Z, labels still include bug and awaiting-response, no later validator comment). bug-report-validation.yml flags it incomplete because it triggers on any issue with the bug label. awaiting-response does not mean the author owes input. Needs owner decision: remove bug label from the epic or make the validator skip non-template issues.
verified:
- #1797 | re-checked 2026-12-12: both exact headings present (### Exact Command line 19, ### Steps to Reproduce line 23), no awaiting-response label, validated comment 2026-12-01. Clean. Known example verified, no reporter re-ask.
gaps:
- plugin:engineering:github MCP did not connect (403, repository-scoped session). gh auth status reports GH_TOKEN invalid, but gh api REST calls worked and were used for all reads.
- Stored trigger prompt names issue-triage-state.md; legacy state/issue-triage/last-run.md still exists. Owner should align the trigger prompt and retire last-run.md.
- Label changes and the #792 decision are outside this triage prompt and were not made.
