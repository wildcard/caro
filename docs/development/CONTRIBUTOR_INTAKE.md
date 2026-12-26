# Contributing to Caro: first contact, scope, and evidence

Thank you for helping make agent-to-terminal workflows safer. We welcome small improvements, reproducible bug reports, tests, documentation, domain expertise, and code. First-time contributors and people using AI assistance are welcome. We care about the quality, provenance, and evidence of the work, not the size of a patch or which editor or model you use.

This guide supplements [the contributing guide](../../CONTRIBUTING.md), [first-time contributor guide](../../FIRST_TIME_CONTRIBUTORS.md), [code of conduct](../../CODE_OF_CONDUCT.md), and [security policy](../../SECURITY.md). It does not replace their review, licensing, or release requirements.

## 1. Start with an issue or discussion

- Tell us what you would like to tackle, what behavior you believe is wrong or missing, and what you propose to change. A short plan is enough; you do not need to write code before asking.
- If you already have a reproducer or draft, link it. If you need help selecting a test or understanding ownership, say so.
- For an existing issue, ask a maintainer to confirm scope before starting parallel implementation. If another contributor or an existing PR already owns it, we will help find a complementary slice. If no one replies within three working days, a small draft fork PR is welcome, clearly marked as unassigned; lack of assignment alone is not a rejection. A claim is not a race.
- Vulnerabilities and sensitive reproduction material belong in the private reporting route in [SECURITY.md](../../SECURITY.md), not a public issue or PR.

A project's first reply should acknowledge the request, identify an appropriate next step, name an existing owner or overlap if relevant, and make the acceptance criteria concrete. A first response may come from an automated assistant. It does not accept scope, assign ownership, approve CI execution, merge, release, grant credentials, or authorize production changes. A verified maintainer confirms ownership.

## 2. Agree on a small, owned contribution

Use your own fork and open a draft PR early when it is useful for collaboration. Link the issue and the current source revision, state the intended behavior and the boundaries of your change, and keep unrelated changes separate. If an essential prerequisite is discovered, explain it and propose a separate commit or PR before widening scope. We favor one accountable owner per implementation slice; co-authors and joint review are welcome.

When there is an unresolved product or security decision, ask before implementing it. Do not grant an agent or collaborator new repository permissions merely to contribute; a fork is sufficient for most work.

## 3. AI assistance is welcome; accountability stays with the contributor

In your issue or PR, describe material assistance and tools that affect reproducibility, licensing, or confidence in the contribution, whether human or automated. AI assistance is welcome; the note is requested for context, not a merge condition or reason to change the risk class. Do not publish private prompts, conversations, or model outputs.

You are responsible for understanding, licensing, reviewing, and testing the contribution you submit. Identify third-party code or material and its provenance. Follow the project's existing [CLA or DCO process](../../CONTRIBUTING.md#contributor-license-agreement). Never sign an agreement on someone else's behalf, submit employer-owned or confidential work without permission, or expose credentials, personal data, private logs, or proprietary prompts.

Claims by any person or model, a confident explanation, or a successful agent run are not evidence by themselves. State what you observed personally, what a tool reported, and what remains unverified. Honest uncertainty is welcome.

## 4. Contributor provenance and supply-chain security

Caro sits on a terminal trust boundary. Human, AI-assisted, and autonomous contributors receive the same standards. Known maintainers, signed commits, account age, AI disclosure and green checks cannot establish that a change is safe. New or pseudonymous contributors are welcome. Review a change, not an author's identity or presumed intentions.

**Verify change-level provenance.** Record the exact commits and parents, related public issue and PR evidence directly relevant to the proposed work, files touched, source and license of third-party material, and each new or changed dependency with its registry or other proposed source. Public technical history may clarify a specific claim of authorship, provenance, or prior work only when needed; never conduct a generalized account or reputation review. Ask for the particular missing facts or inconsistencies. Distinguish evidence from unknowns and do not collect personal information, investigate private life, identify anonymous contributors, score people, or publicly allege bad intent. Missing unrelated history never changes the result.

**Review the patch, not the profile.** Independently inspect the complete diff and exact head, trace changes to behavior, data and execution paths, inspect generated or vendored content, dependency and lockfile changes, build hooks, network and filesystem access, secrets/logging, tests and approval controls. Unavailable or truncated patches, large binary or generated artifacts without reproducible provenance, and unverifiable claims require further review, not a routine clearance. Test receipts must name the exact revision and actual results. Never execute unreviewed contributor code or build hooks on a trusted workstation or privileged CI runner. If execution is authorized after source inspection, use a disposable least-privilege environment with synthetic data, no secrets/privileged or production access and restricted network access.

**Use the change's risk, not its author.** The minimum review level is heightened for changes touching safety/execution, prompts, backends, config or authorization, `src/safety/**`, `src/execution/**`, `src/prompts/**`, `src/backends/**`, `src/config/**`, `build.rs`, `Cargo.toml`, `Cargo.lock`, `deny.toml`, `.cargo/**`, `.github/**`, installer and release scripts, package manifests and lockfiles, `CLAUDE.md`, `AGENTS.md`, `.claude/**`, or test deletion/disablement, and any other change crossing a trust boundary. This is a proposed review rule, not a statement that CI enforces it. Classify by changed paths and behavior; uncertainty may raise but not lower the level. High-risk changes require independent security-aware review by someone not the author or a committer on the PR, who can assess the affected boundary; both positive and negative evidence through the relevant public entry point, exact-head checks and verified dependency/artifact origins. A reviewer checklist or a time delay does not substitute for an independent reviewer. If none is available, keep the change pending. Any head change requires fresh review and evidence. All actual required checks and existing maintainer approvals remain mandatory; never waive them because someone is familiar.

**Disposition and fair follow-up.** Routine review means the complete patch is within ordinary scope and no heightened trigger or unresolved concrete concern is found; it is not acceptance. Heightened review means a listed path, behavior, or evidence uncertainty requires additional technical review. A hold means a maintainer has identified a concrete unresolved requirement or security concern that prevents safe review or execution. Record non-sensitive item ID, exact head, triggering paths, missing evidence, check conclusions and review date; for a sensitive matter, keep only a neutral public update if appropriate, with specific evidence private. A maintainer reviews a hold within seven days (or communicates the next review date), names the checkable evidence needed whenever safe, and offers an independent second maintainer review when available. If a second reviewer is unavailable, say so; no indefinite unexplained hold or automatic dismissal. Neither a hold nor a routine review is a verdict about a person.

**Private supply-chain reporting.** Suspected malicious code or compromised contribution authority requires private maintainer/security assessment. Use the GitHub private advisory route described in [SECURITY.md](../../SECURITY.md) if available; otherwise request a verified private channel with an authorized maintainer. Do not publish sensitive findings or reproductions in the PR. Preserve the relevant revision, affected paths, minimal observed facts and links in a restricted record, never secret values. A maintainer decides the response and any incident actions; the assistant only prepares evidence. Revisit case records after closure and retain only what is necessary for security/audit obligations; no public contributor dossiers. The proposed process and technical enforcement remain subject to maintainer review.

## 5. Make the behavior falsifiable

For a bug fix, provide a regression that fails before the fix and passes after it, where practical. For a feature, connect the behavior to its contract and include positive and negative cases. For docs, verify commands, file references, and user-facing claims against the relevant version; only run applicable checks.

Security-sensitive changes need additional care:

- Exercise the actual public entry point, not just a helper or a mock that cannot reach the bug.
- Test failure paths, boundaries, malformed input, untrusted working directories, and destination or symlink behavior when relevant.
- Use a throwaway HOME or other isolated, disposable environment with synthetic inputs. Never execute destructive examples or use live credentials just to prove a safety pattern; validate the classification safely.
- Verify that the test detects the bad behavior (a failing control) and that existing safe behavior still works (positive control). Do not weaken tests, safety rules, or approval checks merely to obtain a green result.
- For packaging or installation reports, test the actual artifact users receive, in a clean environment, and prove the installed binary or data is the intended version/content rather than a decoy on PATH or in the current directory.

Report the actual revision, OS/architecture and tool versions, exact commands, exits and relevant sanitized output. If CI is skipped, cancelled, blocked or never starts, say so; a skipped test is not a pass. If you cannot test a platform or supply a complete run, state the limitation instead of checking the box. Maintainers can help with independently running supported checks, but will not treat missing evidence as green.

## 6. Hand back a reviewable draft

Use the [pull request template](../../.github/PULL_REQUEST_TEMPLATE.md). A useful handback includes:

- Issue and exact branch/head; problem, scope, and acceptance criteria.
- Small diff and any separate prerequisite, with rationale.
- Relevant assistance and source provenance; applicable licensing checklist (disclose the actual sources, not private prompts).
- Reproduction and before/after receipts, focused and broader checks with actual outcomes, known limitations and follow-up questions.
- Any trust boundary or release impact (installation, dependency, shell execution, safety policies, or sensitive paths).

We will review the exact revision and give specific, constructive feedback. A head change invalidates head-specific evidence until reviewed again. Follow the documented contributing and security requirements. Verify actual enforcement separately; where tooling is absent or unverified, record evidence and obtain the required maintainer review rather than claiming an enforced or passed gate. Neither an issue assignment nor a draft PR guarantees acceptance or a release date.

## Maintainer intake checklist

1. Read the complete issue/discussion or PR thread, recent comments, current assignees, nearby changes and existing writers. Distinguish a volunteer request, a support/bug question, a proposed PR, and automated noise. Record change-level technical provenance and proposed patch-risk disposition as described in section 4; unknowns are not accusations. Avoid repeated generic replies.
2. Thank the person specifically, ask for the smallest missing fact if needed, and point to a suitable issue or narrowly scoped contribution. Verify the issue is available and any dependency or sensitive path is approved; only authorized maintainers decide assignment. Do not add permissions or dispatch a competing writer.
3. Give a clear acceptance checklist proportionate to the change. Prefer a draft fork PR, explain any evidence or security blocker, and tell the contributor what to do next. If approval or a decision is needed, say who owns it and avoid promising acceptance.
4. Follow the reply and any resulting PR through review or a documented handback. Credit real contributions under the existing [recognition guide](../CONTRIBUTOR_RECOGNITION_GUIDE.md), including reproducible bug reports, documentation and tests. Keep sensitive security concerns private; never treat account familiarity as a substitute for reviewing code. Never equate activity volume, AI usage, or an unreviewed PR with trust or maintainer authority.

Example first response (adapt to the actual issue; do not send blindly):

> Thanks for volunteering, and for explaining your approach. We can scope this to [specific behavior] with [specific evidence]. Please use a fork and a draft PR after confirming the scope; keep unrelated changes out. If a dependency or security decision blocks you, let us know early. Report what you tested and what you could not verify. We'll review the exact revision together.

The goal is to make a new contributor's next step clear and worthwhile, while keeping the terminal safety contract trustworthy.
