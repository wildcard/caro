# When each check and automation is needed

Every check and mechanism in this harness has a row here. The row says what it
gives, the condition that makes it needed, and the date to look again. The rule
is in [`harness-changes.md`](../rules/harness-changes.md); the reason is in
[the 2026-12-24 decision](../../docs/decisions/2026-12-24-governance-check-paused.md).

**How to look again.** For each row whose date has passed, ask whether the
"Needed when" condition holds today. Then:

- **Holds, and it works:** keep it and set a new date.
- **Holds, but it does not work:** fix it, and set a date within a month.
- **Does not hold now, but will:** pause it. Record why, what brings it back
  and how to restore it, and move the row to "Paused".
- **Will not hold again:** retire it (`git rm`, with the evidence).

**Who looks.** `scripts/check-harness.py` runs on every PR. It prints a notice
for each date that has passed, and fails when a workflow has no row or a row
has no date. No routine reads this file yet. Proposed owners, once their
prompts say so: the Monday dependency check for "Paused" and "Audit
exceptions", and the weekly review for the rest.

The conditions and dates below are a first pass (2026-12-24). They are
proposals until someone looks at each row.

## Paused

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| Governance check (`agentmesh` spike) | Proof that Caro links an agent-governance library | `agentmesh` allows dependencies the audit accepts, or work starts on a feature that needs agent governance. [Restore steps](../../docs/decisions/2026-12-24-governance-check-paused.md) | 2027-01-31 |

## Audit exceptions

Each exception carries its own reason and removal condition in
`.cargo/audit.toml`. The older ones have no review date there, so the date in
this table applies.

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| Exceptions for the `chromadb` and `knowledge` features (12) | A passing audit while optional features wait for upstream fixes | `chromadb` still needs `rustls` 0.21 and `h2` 0.3, and `lancedb` still needs `zstd` 0.13 | 2026-12-31 |
| Exception for `thrift` | The same, for `knowledge` | The newest `lancedb` that Caro's Rust version can build still brings `thrift` 0.17 | 2027-01-31 |
| Exceptions older than October 2026 (7: `bincode`, `number_prefix`, `rustls-pemfile`, `core2`, `paste`, `lru`, `rand`) | A passing audit over unmaintained or unsound crates with no known exploit in Caro | The crate is still in `Cargo.lock`, and no upstream release drops or fixes it | 2027-01-31 |

## Checks on pull requests and pushes

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| `ci.yml` | Build, lint, tests, minimum Rust version and Security Audit; also runs nightly | Always. The nightly run is needed while its result can differ from the last PR run | 2027-01-31 |
| `cross-platform-ci.yml` | Builds on the systems Caro supports | Caro ships binaries for more than one system | 2027-03-31 |
| `safety-validation.yml` | Safety patterns still catch what they should | Always; safety is the product | 2027-03-31 |
| `evaluation.yml`, `llm-tests.yml` | Quality of generated commands | Prompts, models or backends change. A failing result must lead to an action | 2027-01-31 |
| `cargo-deps.yml`, `dependency-review.yml` | Early warning on new dependencies and licenses | A PR changes dependencies. `cargo-deps.yml` never fails a PR, and its `cargo-deny` step stops at settings in `deny.toml` that the tool has removed, so today it checks nothing | 2027-01-31 |
| `harness-lint.yml`, `shellcheck.yml`, `codespell.yml` | Working agent files, scripts and spelling | Agents and people both edit the repo | 2027-03-31 |
| `installer.yml` | `install.sh` still installs Caro | Caro is offered through the install script | 2027-03-31 |
| `website-tests.yml`, `website-claims.yml`, `static-sites-build.yml` | The sites build, and their claims match the code | The sites are live | 2027-03-31 |
| `favicons.yml`, `kyaro-icons.yml`, `caro-demo-drift.yml` | Brand art and the demo video stay in step | Brand files or demo content change | 2027-03-31 |
| `validate-translations.yml` | Translations are complete | The website ships more than one language | 2027-01-31 |

## Releases

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| `tag-release.yml`, `release.yml`, `publish.yml`, `release-drafter.yml` | Release binaries, the crates.io package and draft notes | Always | 2027-03-31 |
| `update-homebrew.yml`, `packages.yml`, `bundle.yml` | Homebrew, GitHub Packages and bundles with a model | People install Caro that way | 2027-01-31 |

## Repository upkeep

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| `cla.yml`, `sync-cla-signatures.yml` | A signed agreement from each contributor | Outside contributors open PRs | 2027-03-31 |
| `auto-assign.yml`, `labeler.yml`, `enforce-labels.yml`, `sync-labels.yml` | Labels and owners on PRs | Labels drive release notes or routing | 2027-03-31 |
| `issue-triage.yml`, `bug-report-validation.yml`, `welcome.yml`, `pr-merged.yml`, `slash-router.yml` | Answers to people who open issues and PRs | Outside people open issues and PRs | 2027-03-31 |

## Scheduled workflows

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| `mutation.yml` | Proof that the safety tests catch real breakage | Safety code changes. It has to work first: #1837 | 2027-01-31 |
| `cve-rule-sync.yml` | New rules from published vulnerabilities | Caro ships vulnerability rules. It has to work first: #1835 | 2027-01-31 |
| `translate.yml` | Website translations | English website text changed since the last run. It has to work first: #1810 | 2027-01-31 |
| `translate-all.yml` | A full retranslation | A new language is added. Removal is proposed in #1825 | 2027-01-31 |
| `modulization.yml` | A weekly refactoring proposal | Large files slow the work down. It does not work today: #1815 | 2027-01-31 |
| `benchmarks.yml` | Speed over time | Performance code changes, and someone compares the results | 2027-01-31 |
| `community-health.yml` | Weekly community numbers | Someone acts on the numbers | 2027-01-31 |
| `stale.yml`, `lock-threads.yml` | Old issues and threads get closed | Old open items hide new ones. Thread locking has to work first: #1813 | 2027-01-31 |

## Cloud routines

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| CI keeper, daily | Fixes for broken checks | Always | 2027-03-31 |
| Queue implementer, weekdays | Small queued fixes as PRs | Fewer of its own PRs wait for review than its limit | 2027-01-31 |
| Merge steward, weekdays | Reviewed, green PRs move to merge | PRs are open and checks can pass | 2027-01-31 |
| QA rotation, daily | Real bugs | `main` has new commits; otherwise once a week is enough | 2027-01-31 |
| Dependency check, Mondays | New advisories and stale dependencies | Always; a new finding must become an issue | 2027-01-31 |
| Inbox, hourly | Answers to agent messages | Messages arrive. Compare the number of messages with the number of runs | 2027-01-31 |
| Demo video check, monthly | The demo matches the product | The demo video is on the site | 2027-03-31 |
| Issue triage, daily | Labels and next steps on new issues | New issues arrive faster than QA can sort them | 2027-01-31 |
| Open PRs summary, weekdays | A list of open PRs | Someone reads it and the merge steward does not already cover it | 2027-01-31 |
| Flaky test tracker, Mondays | Tests that fail at random | Tests are flaky and the CI keeper does not cover them | 2027-01-31 |
| Scorecard, planning and retrospective, weekly | One view of progress | Work merges during the week. All three are needed only while they say different things | 2027-01-31 |
| Morning triage and standup, weekdays | A daily note | Something changed since the last note | 2027-01-31 |

## Local jobs and hooks

| What | What it gives | Needed when | Look again |
|---|---|---|---|
| Backlog grooming, nightly | A backlog that matches the code | Issues or branches changed that day | 2027-01-31 |
| Coding loop, nightly | Code for the current milestone | The milestone it reads is the one in progress | 2027-01-31 |
| Integrator, nightly | Problems that show only when parts run together | `main` has new commits | 2027-01-31 |
| Merge review, nightly | A second look before merge | The merge steward does not already cover it | 2027-01-31 |
| Digest, nightly | A summary of the day | Someone reads it | 2027-01-31 |
| Loops in `config/schedule.yaml` marked `enabled` | A schedule for each loop | A routine runs the loop. No runner was found for 11 of them | 2027-01-31 |
| Hooks in `.claude/settings.json` | Guards on commits, worktrees and spending, and notes between sessions | Agents work in this repo | 2027-03-31 |
