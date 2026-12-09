last_run: 2026-12-09
highest_issue_seen: 1815
note_cursor: repo max issue number is 1815; #1816, #1813, #1812 are PRs, not issues.
triaged:
- #1814 | Medium priority, Bug (CI) | ci: CVE Rule Sync fails: npm workspace 'scripts' not declared. Root cause verified in repo: root package.json workspaces = [website, docs-site, landing, presentation, apps/devrel]; scripts/package.json exists but is not listed. Duplicate search (is:issue, title and terms "CVE Rule Sync", "scripts workspace"): none. Related but different: #1609 (closed, stale nested lockfiles). Validator: no awaiting-response label, no mismatch.
- #1815 | Medium priority, Bug (CI) | ci: Modulization Cadence fails: claude-code-action needs id-token: write. Root cause verified in repo: .github/workflows/modulization.yml has no permissions block and uses anthropics/claude-code-action@v1. Duplicate search ("Modulization", "claude-code-action", "id-token"): none. #1479 mentions Modulization only in stale refs (unrelated). Validator: no awaiting-response label, no mismatch.
- #1811 (re-checked, prior run) | Low priority, Bug (CI) | ci: Lock Old Threads fails on invalid process-only: 100. Root cause verified in .github/workflows/lock-threads.yml line 69. No duplicate found. Validator skipped (bug label added after open). Not a mismatch.
mismatches:
- #792 | VALIDATOR_MISMATCH (unresolved since 2026-03-26; 9th consecutive run unchanged) | https://github.com/wildcard/caro/issues/792 ; validation comment: https://github.com/wildcard/caro/issues/792#issuecomment-4132522228 ; exact reason: the body is a v1.2.0 epic with no "### Exact Command" or "### Steps to Reproduce" headings (re-verified 2026-12-09), so bug-report-validation.yml flags it incomplete. The workflow triggers on any issue with the bug label. awaiting-response does not mean the author owes input. Needs owner decision: remove bug label from the epic or make the validator skip non-template issues.
verified:
- #1797 | re-checked: both exact headings present (### Exact Command, ### Steps to Reproduce), no awaiting-response label. Clean. Known example verified, no reporter re-ask.
note:
- Stored routine prompt asks for issue-triage-state.md. Prior state lived at state/issue-triage/last-run.md. This run found no issue-triage-state.md (state get exit 1), bootstrapped from runs.jsonl and the last-run.md content, and wrote the cursor to issue-triage-state.md as the prompt requires. Next run reads this file. Owner should still align the trigger prompt and remove last-run.md if no longer needed.
- Gaps: plugin:engineering:github MCP did not connect. gh auth status reports GH_TOKEN invalid, but gh api REST calls to repos/wildcard/caro succeeded and were used for all reads. Search API needs is:issue or is:pull-request in q.
