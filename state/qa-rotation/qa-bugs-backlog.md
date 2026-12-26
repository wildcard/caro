# QA Bugs Backlog

Active bugs filed by caro-qa-agent requiring investigation and fixes.

---

## Watch list

| Issue | Priority | Domain | Summary | Status | Filed |
|-------|----------|--------|---------|--------|-------|
| [#1044](https://github.com/wildcard/caro/issues/1044) | P2 | docs | CLAUDE.md version banner shows 1.1.0 (GA) instead of 1.3.0 | open | 2026-05-07 |
| [#1760](https://github.com/wildcard/caro/issues/1760) | P1 (not filed by this run) | ai | `caro ai --once` answers "What exactly should be deleted?" for every prompt, aa1b0e6. Evidence comment 2026-12-26 | open | 2026-11-10 |
| [#1440](https://github.com/wildcard/caro/issues/1440) | P1 (not filed by this run) | embedded | Model download hangs with no output. Possible regression at aa1b0e6, comment 2026-12-26; closed, left for triage | closed | 2026-09-06 |

---

## Template

```markdown
## BUG-XXX: [Short title]

**Reported:** YYYY-MM-DD
**Severity:** Critical / High / Medium / Low
**Component:** [file path or feature area]
**Reproducible:** Always / Sometimes / Rarely

### Steps to Reproduce
1.
2.
3.

### Expected Behavior
[What should happen]

### Actual Behavior
[What actually happens]

### Screenshots/Logs
[If applicable]

### Environment
- OS:
- caro version:

### Notes
[Additional context]
```

---

## Resolved (closed issues)

- **BUG-001**: Search highlight double-counting with global regex — Fixed 2026-01-02
