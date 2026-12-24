# Decision Record — Governance check paused, one audit exception

**Date**: 2026-12-24
**Decider**: Kobi Kadosh (maintainer)
**Status**: Accepted. Tech debt, tracked in
[`TECH_DEBT.md`](../development/TECH_DEBT.md) and
[`.claude/automation/RELEVANCE.md`](../../.claude/automation/RELEVANCE.md).

---

## D1 — Pause the governance check. It is wanted, and it comes back

**Decision**: Take the `governance` feature (the `agentmesh` build spike from
[PR #1103](https://github.com/wildcard/caro/pull/1103)) out of the tree for
now. This is a pause, not a rejection. Agent governance stays on Caro's path.

**Context**: The Security Audit has been red, and nothing has merged to `main`
since 2026-11-02. The rule until now was "keep every feature, add no
exceptions", and no set of updates can meet it:

- Every `agentmesh` release, 3.x and 4.0.0 (the latest, 2026-05-29), pins
  `serde_json` to one exact version (`=1.0.149` or `=1.0.150`). Cargo keeps one
  lockfile for all features, so the pin holds the default build at a
  `serde_json` that RUSTSEC-2026-0649, -0650 and -0659 flag.
- `agentmesh` also brings `curve25519-dalek` 4.1.3 (RUSTSEC-2026-0620).

What is paused is about 40 lines: one function that constructs a client, and
one test of it. It proved that the crate links. Nothing in the safety or agent
code calls it, so no user-facing protection changes.

**Alternatives considered**:

- **(A) Keep it and add four exceptions.** Rejected: `serde_json` parses
  untrusted input in every build, so this would accept known flaws in shipped
  code to keep an unused test.
- **(B) Keep the rule and wait for `agentmesh`.** Rejected: there has been no
  release for seven months, and all other work waits behind the audit.
- **(C) Pause it, with a condition for its return.** **Chosen.**

**When it comes back** (proposed; the maintainer can change it). Whichever
happens first:

1. **The blocker clears.** An `agentmesh` release allows a `serde_json` and a
   `curve25519-dalek` that the audit accepts. Then restore the spike as it was.
2. **Caro needs it.** Work starts on a feature that depends on agent
   governance (Phase 1: policy checks or audit events around the safety and
   agent loops). Then choose the library again, `agentmesh` or another.

**Next look**: 2027-01-31, then monthly.

**How to check condition 1**, about a minute, in a scratch copy:

```bash
cargo info agentmesh                     # newer than 4.0.0?
# If so, follow "How to restore" in the scratch copy, then:
cargo audit                              # must exit 0
```

**How to restore** (the last commit that has it is `aa1b0e61`):

```bash
mkdir -p src/governance
git show aa1b0e61:src/governance/mod.rs > src/governance/mod.rs
```

- `Cargo.toml`, `[dependencies]`: `agentmesh = { version = "<new>", optional = true }`
- `Cargo.toml`, `[features]`: `governance = ["dep:agentmesh"]`
- `src/lib.rs`: `#[cfg(feature = "governance")] pub mod governance;`

Then run `cargo test --features governance --lib governance::`. Rehearsed on
2026-12-24 with `agentmesh` 3.7.0: it builds, its test passes, and the audit
again fails on `serde_json` (three findings) and `curve25519-dalek`.

## D2 — One dated exception: thrift

**Decision**: Add RUSTSEC-2026-0435 (`thrift` 0.17) to `.cargo/audit.toml`,
with a review date of 2027-01-31.

**Context**: `thrift` comes in only through `lancedb`, behind the optional
`knowledge` feature. No default or release build links it. The fix needs a
newer `lancedb`, and 0.42 (the latest) declares Rust 1.95 against Caro's 1.89.

**Consequences**: The same change removes seven exceptions that no longer
match anything, and the one for `time` (RUSTSEC-2026-0009): with a minimum Rust
version of 1.89, the fixed `time` can be used. The file goes from 27 to 20.
"No new exceptions" still holds for everything else.

## D3 — Every check and mechanism says when it is needed

**Decision**: Each check, workflow, routine and exception in the harness
states the condition that makes it relevant and the date to look at it again.
The rule is in
[`harness-changes.md`](../../.claude/rules/harness-changes.md); the list is
[`RELEVANCE.md`](../../.claude/automation/RELEVANCE.md).

**Context**: This check cost far more than it gave, because nothing said when
it was needed or when to look at it again. Others have the same gap: several
scheduled workflows failed for weeks before anyone looked.

**Follow-up**: Harness Lint reports overdue dates as notices. No routine reads
the list yet. The proposal is that the Monday dependency check takes the
paused checks and audit exceptions, and the weekly review takes the rest. Both
need a prompt change that the maintainer approves.
