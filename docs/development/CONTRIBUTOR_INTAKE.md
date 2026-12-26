# Contributing to Caro: first contact, scope, and evidence

Thank you for helping make agent-to-terminal workflows safer. We welcome small improvements, reproducible bug reports, tests, documentation, domain expertise, and code. First-time contributors and people using AI assistance are welcome. We care about the quality, provenance, and evidence of the work, not the size of a patch or which editor or model you use.

This guide supplements [the contributing guide](../../CONTRIBUTING.md), [first-time contributor guide](../../FIRST_TIME_CONTRIBUTORS.md), [code of conduct](../../CODE_OF_CONDUCT.md), and [security policy](../../SECURITY.md). It does not replace their review, licensing, or release requirements.

## 1. Start with an issue or discussion

- Tell us what you would like to tackle, what behavior you believe is wrong or missing, and what you propose to change. A short plan is enough; you do not need to write code before asking.
- If you already have a reproducer or draft, link it. If you need help selecting a test or understanding ownership, say so.
- For an existing issue, wait for a maintainer to confirm the scope and assignment before starting a parallel implementation. If another contributor or an existing PR already owns it, we will help identify a complementary slice or a different issue. A claim is not a race.
- Vulnerabilities and sensitive reproduction material belong in the private reporting route in [SECURITY.md](../../SECURITY.md), not a public issue or PR.

A maintainer's first reply should acknowledge the request, identify an appropriate next step, name an existing owner or overlap if relevant, and make the acceptance criteria concrete. A response is not approval to merge, release, access credentials, or change a production system.

## 2. Agree on a small, owned contribution

Use your own fork and open a draft PR early when it is useful for collaboration. Link the issue and the current source revision, state the intended behavior and the boundaries of your change, and keep unrelated changes separate. If an essential prerequisite is discovered, explain it and propose a separate commit or PR before widening scope. We favor one accountable writer per implementation slice.

When there is an unresolved product or security decision, ask before implementing it. Do not grant an agent or collaborator new repository permissions merely to contribute; a fork is sufficient for most work.

## 3. AI assistance is welcome; accountability stays with the contributor

In your issue or PR, disclose material AI assistance and describe what it did (for example, draft code, propose tests, or review a patch). You do not need to publish private prompts, conversations, or model outputs. If assistance was not material, a short note is sufficient.

You are responsible for understanding, licensing, reviewing, and testing the contribution you submit. Identify third-party code or material and its provenance. Follow the project's existing [CLA or DCO process](../../CONTRIBUTING.md#contributor-license-agreement). Never sign an agreement on someone else's behalf, submit employer-owned or confidential work without permission, or expose credentials, personal data, private logs, or proprietary prompts.

AI-generated claims, a confident explanation, or a successful agent run are not evidence by themselves. State what you observed personally, what a tool reported, and what remains unverified. Honest uncertainty is welcome.

## 4. Make the behavior falsifiable

For a bug fix, provide a regression that fails before the fix and passes after it, where practical. For a feature, connect the behavior to its contract and include positive and negative cases. For docs, verify commands, file references, and user-facing claims against the relevant version; only run applicable checks.

Security-sensitive changes need additional care:

- Exercise the actual public entry point, not just a helper or a mock that cannot reach the bug.
- Test failure paths, boundaries, malformed input, untrusted working directories, and destination or symlink behavior when relevant.
- Use a throwaway HOME or other isolated, disposable environment with synthetic inputs. Never execute destructive examples or use live credentials just to prove a safety pattern; validate the classification safely.
- Verify that the test detects the bad behavior (a failing control) and that existing safe behavior still works (positive control). Do not weaken tests, safety rules, or approval checks merely to obtain a green result.
- For packaging or installation reports, test the actual artifact users receive, in a clean environment, and prove the installed binary or data is the intended version/content rather than a decoy on PATH or in the current directory.

Report the actual revision, OS/architecture and tool versions, exact commands, exits and relevant sanitized output. If CI is skipped, cancelled, blocked or never starts, say so; a skipped test is not a pass. If you cannot test a platform or supply a complete run, state the limitation instead of checking the box. Maintainers can help with independently running supported checks, but will not treat missing evidence as green.

## 5. Hand back a reviewable draft

Use the [pull request template](../../.github/PULL_REQUEST_TEMPLATE.md). A useful handback includes:

- Issue and exact branch/head; problem, scope, and acceptance criteria.
- Small diff and any separate prerequisite, with rationale.
- AI assistance/provenance note; applicable licensing checklist.
- Reproduction and before/after receipts, focused and broader checks with actual outcomes, known limitations and follow-up questions.
- Any trust boundary or release impact (installation, dependency, shell execution, safety policies, or sensitive paths).

We will review the exact revision and give specific, constructive feedback. A head change invalidates head-specific evidence until reviewed again. All existing independent review, security, CI, and maintainer release gates apply. Neither an issue assignment nor a draft PR guarantees acceptance or a release date.

## Maintainer intake checklist

1. Read the complete issue/discussion or PR thread, recent comments, current assignees, nearby changes and existing writers. Distinguish a genuine volunteer request, a support/bug question, a proposed PR, and automated noise. Avoid repeated generic replies.
2. Thank the person specifically, ask for the smallest missing fact if needed, and point to a suitable issue or narrowly scoped contribution. Confirm the actual issue is available and any dependency or sensitive path is approved before assigning. Do not add permissions or dispatch a competing writer.
3. Give a clear acceptance checklist proportionate to the change. Prefer a draft fork PR, explain any evidence or security blocker, and tell the contributor what to do next. If approval or a decision is needed, say who owns it and avoid promising acceptance.
4. Follow the reply and any resulting PR through review or a documented handback. Credit real contributions under the existing [recognition guide](../CONTRIBUTOR_RECOGNITION_GUIDE.md), including reproducible bug reports, documentation and tests. Never equate activity volume, AI usage, or an unreviewed PR with trust or maintainer authority.

Example first response (adapt to the actual issue; do not send blindly):

> Thanks for volunteering, and for explaining your approach. We can scope this to [specific behavior] with [specific evidence]. Please use a fork and a draft PR after confirming the scope; keep unrelated changes out. If a dependency or security decision blocks you, let us know early. Report what you tested and what you could not verify. We'll review the exact revision together.

The goal is to make a new contributor's next step clear and worthwhile, while keeping the terminal safety contract trustworthy.
