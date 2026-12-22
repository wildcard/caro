last_run: 2026-12-22
highest_issue_seen: 1834
note_cursor: repo max non-PR issue number is 1834 (created 2026-12-22T14:11:55Z). Run 2026-12-22 listed state=all issues sorted by created desc; #1819-#1833 are all PRs. Cursor advanced from 1818 to 1834.
triaged:
- #1834 | Medium priority, Bug | "[Bug]: static matcher hardcodes *.txt for 'count lines in all <type> files' prompts". Labels bug, documentation, enhancement, safety, backend, platform/linux, P2, qa, triage. Evidence: src/backends/static_matcher.rs Pattern 34 regex has a bare `all` alternation, so "all python files" matches, and the fixed template emits wc $(find . -name '*.txt'). Read-only command, but a confident wrong answer. Duplicate evidence: none. fp:qa-rotation/count-lines-txt-hardcoded has no other match; related coverage-gap umbrellas (#1116, #990, #949, #964, #943) are different findings. Validator: canonical "### Exact Command" and "### Steps to Reproduce" headings present, no awaiting-response, thank-you comment posted 2026-12-22T14:12:11Z. No mismatch. Owner next: route to the static matcher owner.
- #1818 | Medium priority, Bug (CI) | "ci: Mass Translation workflow fails every run". Carried from 2026-12-21, not re-inspected this run. Related PR #1825 (open).
- #1814 | Medium priority, Bug (CI, security) | "ci: CVE Rule Sync fails: npm workspace 'scripts' not declared". Carried, not re-inspected this run. needs-triage label gap (owner action).
- #1815 | Medium priority, Bug (CI) | "ci: Modulization Cadence fails: claude-code-action needs id-token: write". Carried, not re-inspected this run. needs-triage label gap (owner action).
- #1811 | Low priority, Bug (CI) | "ci: Lock Old Threads fails on invalid process-only: 100". Carried, not re-inspected this run. Related PR #1813 (open).
verified:
- #1797 | re-checked 2026-12-22: updated_at 2026-12-01. Both exact headings present. No awaiting-response label. Clean. Known example verified; reporter not re-asked.
resolved_mismatches:
- #792 | VALIDATOR_MISMATCH cleared 2026-12-22. Labels at 2026-12-21T18:06:56Z are documentation, enhancement, security, safety, backend, needs-triage, performance, platform/linux, platform/windows, epic. The bug and awaiting-response labels are gone, so the validator no longer targets it. Epic label is exempt under open PR #1832 (not yet merged). Remaining gap: needs-triage label on an epic (owner action).
mismatches:
- none unresolved
gaps:
- gh auth status reports GH_TOKEN invalid, but gh api REST reads succeed and were used for all lookups (2026-12-22).
- gh search needs an is:issue or is:pull-request qualifier. Searches used that form.
- plugin:engineering:github MCP still fails (403, repository-scoped session).
- Carried items #1818, #1814, #1815, #1811 were not re-inspected this run.
- awaiting-response issues outside this scope were not validated.
- No labels, issues, comments or closes changed. Owner actions: route #1834, decide on #1832 merge, clear needs-triage on #792, #1814, #1815.
