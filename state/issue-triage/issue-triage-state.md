last_run: 2026-12-23
highest_issue_seen: 1836
note_cursor: repo max non-PR issue number is 1836 (created 2026-12-23T14:11:59Z). Run 2026-12-23 listed state=all issues sorted by created desc; #1835 is a PR. Cursor advanced from 1834 to 1836.
triaged:
- #1836 | Medium priority, Bug | "caro do --dry-run exits 0 and prints a plan for an unknown name that the real run rejects". Labels bug, enhancement, safety, backend, platform/linux, P2, qa, triage. Evidence: QA-filed body shows `caro do no-such-job-xyz --dry-run` rc=0 with a dispatch plan, while `caro run ... --dry-run` and the real `caro do` both exit 1 with "could not find task". Duplicate evidence: none. fp:qa-rotation/caro-do-dry-run-unknown-name matched only #1836 itself; title search matched nothing else. Related but different: #1784 (safety validation of USE aliases), #1806 (caro check grammar rejects USE/JOB). Validator: first bot comment at 2026-12-23T14:12:12Z said exact command and steps were missing; the body was edited, and the bot "Bug Report Validated" comment at 14:13:57Z followed. No awaiting-response label now. Stale 14:12 comment is superseded, not a mismatch. Owner next: route to the caro do/Carofile dispatch owner.
- #1834 | Medium priority, Bug | "static matcher hardcodes *.txt for 'count lines in all <type> files' prompts". Re-checked 2026-12-23: updated 2026-12-22T14:12:11Z, labels unchanged, validator clean. Owner next: route to the static matcher owner.
- #1818 | Medium priority, Bug (CI) | "ci: Mass Translation workflow fails every run". Re-checked 2026-12-23: unchanged since 2026-12-09, labels bug, backend, ci/cd. Related PR #1825 (open).
- #1814 | Medium priority, Bug (CI, security) | "ci: CVE Rule Sync fails: npm workspace 'scripts' not declared". Re-checked 2026-12-23: unchanged since 2026-12-08. Labels still include needs-triage (owner action).
- #1815 | Medium priority, Bug (CI) | "ci: Modulization Cadence fails: claude-code-action needs id-token: write". Re-checked 2026-12-23: unchanged since 2026-12-08. Labels still include needs-triage (owner action).
- #1811 | Low priority, Bug (CI) | "ci: Lock Old Threads fails on invalid process-only: 100". Re-checked 2026-12-23: unchanged since 2026-12-07. Related PR #1813 (open).
verified:
- #1797 | re-checked 2026-12-22: both exact headings present, no awaiting-response label. Clean. Known example verified; reporter not re-asked.
resolved_mismatches:
- #792 | VALIDATOR_MISMATCH cleared 2026-12-22 (bug and awaiting-response labels gone). Remaining gap: needs-triage on an epic (owner action).
mismatches:
- none unresolved
gaps:
- gh auth status reports GH_TOKEN invalid, but gh api REST reads succeed and were used for all lookups (2026-12-23).
- plugin:engineering:github MCP still fails (403, repository-scoped session).
- About 90 open issues carry awaiting-response and were not validated this run (outside daily scope). A full validator-consistency sweep is still open.
- No labels, issues, comments or closes changed. Owner actions: route #1836 and #1834; clear needs-triage on #1814 and #1815; decide on #1832 merge.
