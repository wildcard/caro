# QA rotation state: seed

Built 2026-10-10 and rebuilt 2026-10-11 for `state/qa-rotation/` on `automation/routine-status`.

## Where it comes from

- **Base:** main's copies of the four `.claude/memory/qa-*.md` files, last changed 2026-05-14.
- **34 scheduled-rotation PRs, #1166 to #1560** (2026-05-23 to 2026-10-10). Each one edited that same base copy, and no run saw another run's PR.
- **#886**, an earlier bootstrap (Apr 26 to May 3) that never merged. Only its two dated session entries are kept, at the end of the log under a note.

## How the PRs were merged

- **Session log:** one entry per run, newest first, then main's entry, then #886's entries. #1543's edit of main's 2026-05-07 entry replaces that entry.
- **Tables:** one row per key, the first cell. For a row that main already had, the newest PR that changed or removed it decides. A row that only PRs added uses the newest PR's version. Date-keyed rows are sorted by date.
- **`**Label**:` lines and `### FLAKE-NNN` headings:** the newest PR that changed them wins. All of a flake's lines merge into one section.
- **List items:**
  - an item that starts with a date is kept once per date, in the newest PR's wording;
  - an item that cites an issue is kept once per issue;
  - the rest are the union.
- **Prose:** a line that a PR rewrote in place takes the newest PR's version (the two intro lines). Table separator widths keep main's version.
- **FLAKE-001:** #1371 marked it resolved on 2026-07-24, but later runs kept it under Active and observed it again. So the stale "Resolved" and "Resolution" lines are dropped.

## After the merge

- **Status cells:** for issue-keyed rows, the cell shows the issue's GitHub state on 2026-10-11. 80 cells changed: of the 56 issues tracked, 12 are open, 36 closed as duplicates and 8 completed.
- **Removed figures:** 13 size and duration figures were replaced with "[size omitted]" or "[duration omitted]". The QA routine's own rule says: no $ / minute / GB metrics in caro files.
- **Notes added by hand (2026-10-11),** so the next run files no duplicate:
  - FLAKE-001 gets a "Fix" line: #1561 closed #1440.
  - FLAKE-002 (new on 2026-10-10) gets a "Duplicate of" line. It is FLAKE-001's `caro ai --once` variant and #1540.
  - The 2026-10-10 run could not file its two findings, so it logged them as `pending-1` and `pending-2`. Their Status cells now say "do not file": `pending-1` is fixed by #1478, and `pending-2` duplicates #1408 and #1179. The matching row in the coverage matrix says the same.

## What the merged state shows

- **33 of the 34 runs tested the same Slot C surface,** #10 (`caro ai --once`). Slot C picks the oldest "Last tested" row. In the shared May copy, #10 is the lowest-numbered "never" row, so every run picked it, and several logged it as its first test. 16 of the 34 surfaces are still untested.
- **FLAKE-001 was observed 3 times in 7 days** (2026-10-05, 10-07 and 10-08), but each run logged a "2nd occurrence", because no run could see the others. The hang behind it was filed as #1440, which #1561 fixed on 2026-10-11 (see FLAKE-001's "Fix" line). On 2026-10-10 a run saw the same hang and logged it as a new FLAKE-002.
- **The 2026-10-10 run reports `GH_TOKEN invalid`**, so it filed no issues (see its session-log entry).

## Before seeding

The status cells match GitHub on 2026-10-11. If seeding happens on a later day, re-run `refresh_status.py` with fresh issue states first.

## Rebuild

From the session that built it:

1. Run `merge.py <workdir> <prs.txt>`. The PR heads come from `git fetch origin refs/pull/<n>/head`.
2. Run `refresh_status.py <seed> <issue-states.txt>`.
3. Run `annotate_v2.py <first-seed> <seed>` to add the notes above.

## Added after seeding: #1604 (2026-10-11)

The 14:07 run on 2026-10-11 still used the routine's old prompt. So it read main's May copy, filed #1603 about that stale copy, and opened PR #1604. Its changes were folded in by hand, with the rules above:

- **Session log:** its entry goes on top.
- **Its rows win:** #1408 (now P1), the 2026-10-11 smoke row, and surfaces 1, 2, 3, 10 and 25. #1272 and #1603 are new rows.
- **FLAKE-002:** takes its labels, its new "Root cause" and "Stall watchdog caveat" lines, and the 2026-10-11 observation. The "Duplicate of" line stays.
- **FLAKE-001 stays active.** #1604 marked it resolved, because `--dry-run` passed through the static matcher. It did not retest prompts that need the LLM, so a dated line records the observation instead.
- **Not taken:** its resolved-list line for #1044 ("Fixed 2026-05-09"). #1044 closed as a duplicate of #1098, which #1478 fixed on 2026-10-11.

With #1604, 34 of the 35 runs tested Slot C surface #10. This branch is the fix that #1603 asks for: #1603 can close after a run reads this state with `state get`.

## Added after seeding: #1653 (2026-10-13)

The 14:08 run on 2026-10-13 also used the old prompt. It read main's May copy, filed no issue and opened PR #1653. Its changes were folded in by hand, with the rules above:

- **Session log:** its entry goes on top, with a note on what it could not see. One duration figure became "[duration omitted]".
- **Its rows win:** the 2026-10-13 smoke row, the dates of surfaces 10 and 32, and #1408's status ("open; fix PR #1415 pending").
- **New surface:** `caro export` is surface 35, because the seed already uses 33 and 34.
- **Flakes:** FLAKE-001 gets a "not triggered" line. FLAKE-002 gets the 2026-10-13 observation; #1653 had filed it under #1408 in FLAKE-001's section.
- **Not taken:** its #1044 edits. The seed already lists #1044 as closed.

With #1653, 35 of the 36 runs tested Slot C surface #10.

## Added after seeding: #1674 (2026-10-15)

The 14:08 run on 2026-10-15 also used the old prompt. It read main's May copy and opened PR #1674. It filed #1673 (P0), which is the CPU stub of #1269 (BW-006): the root cause of #1494 and the other closed duplicates. Its changes were folded in by hand, with the rules above:

- **Session log:** its entry goes on top, with a note on what it could not see. One duration figure became "[duration omitted]".
- **Its rows win:** the 2026-10-15 smoke row and surface 10 (FAIL). Surface 10 links #1269, because #1673 is its duplicate.
- **Backlog:** #1673 gets a row marked as a duplicate of #1269. The #1408 row keeps its 2026-10-15 review text.
- **Flakes:** FLAKE-001 and FLAKE-002 each get a "not triggered" line. The download finished, so `ai --once` reached the stub instead of hanging.
- **Not taken:** its "Resolved (closed issues)" line for #1673, because #1673 is open.
- **Also added:** surface 11 links #1671 (the `?` widget cannot take a request), filed by the maintainer session on 2026-10-15.

With #1674, 36 of the 37 runs tested Slot C surface #10.

## Added after seeding: #1678, #1679, #1690, #1695, #1698 (2026-10-16 to 2026-10-21)

Five runs used the old prompt. Each read main's May copy and opened a PR (2026-10-17 has none). They were folded on 2026-10-22, oldest first, with the rules above:

- **Session log:** each entry goes on top with a note on what the run could not see. Build durations, one test-query size and one curl time became "[duration omitted]" or "[size omitted]".
- **Their rows win, matched by surface name:** smoke rows for all five dates; surfaces 2, 10, 15, 25 and 31 get newer dates; surfaces 11 (FAIL, the CPU stub of #1269) and 16 (PASS) are tested for the first time.
- **Renumbered:** `caro guard test / setup` is surface 36, because the seed already uses 33. The caro.sh first-request flake is FLAKE-003, because the seed already uses FLAKE-002.
- **Backlog:** #1677 (closed, fixed by #1680), #1697 (open) and #1116 (re-confirmed). #1269 keeps P1, not the P0 one run wrote. The #1408 row keeps its 2026-10-15 review text.
- **Not taken:** surface 12 stays excluded from Slot C; the runs re-tested a disabled command three times because the May copy listed it as "never".

Four of these five runs tested surface 10 again, because the May copy still lists it as "never".

## Added after seeding: #1705 (2026-10-22)

The 2026-10-22 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-10-22; surfaces 2 (PASS) and 10 (FAIL, the CPU stub of #1269) get the new date. Surface 10 keeps the seed's links.
- **From Slot B:** its `caro guard test` checks (deny with exit 2, also after `&&`; allow with exit 0) give surface 36 the new date. It did not run `caro guard setup`, so the result stays PARTIAL.
- **Backlog:** no new issues. #1269 is re-confirmed and keeps P1.
- **Corrected:** #1673 was closed as a duplicate of #1269 on 2026-10-15, but the matrix and the backlog still said "open". The run's log had it right.
- **Flakes:** FLAKE-001 and FLAKE-002 were not triggered.

Like almost every run since May, it tested surface 10, because the May copy still lists it as "never".

## Added after seeding: #1709 (2026-10-23)

The 2026-10-23 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-10-23, and surface 14 (`caro config get/set/show/reset`) moves from PARTIAL to PASS. The seed's note that show and reset were untested is replaced, and the run's unfiled cosmetic note (the `safety bogus` error repeats its message) is kept.
- **Backlog:** no change. The run filed no issues, and #1044, which it cites, is already closed in the seed.
- **Flakes:** FLAKE-001 was not triggered.

This run picked surface 14 instead of surface 10, because the May copy lists both as "never".

## Added after seeding: #1721 (2026-10-25)

The 2026-10-25 run used the old prompt and read main's May copy. The 2026-10-24 run opened no PR. #1721 was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-10-25; surfaces 14 and 15 get the new date and keep the seed's notes; surface 17 (`caro completion`) is tested for the first time (PASS).
- **From Slot B:** its `caro guard test` checks give surface 36 the new date and link #1720. It did not run `caro guard setup`, so the result stays PARTIAL.
- **Backlog:** #1720 (open, P2): `caro guard` has no rule for destructive git commands. No earlier issue covers it. A safety rule is a human decision.
- **Not taken:** its surface 12 row. `caro assess` stays excluded from Slot C, as the run itself found.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1727 (2026-10-27)

The 2026-10-27 run used the old prompt and read main's May copy. The 2026-10-26 run opened no PR. #1727 was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-10-27; surfaces 15 (`--output json`) and 16 (`--output yaml`) get the new date. Surface 15 keeps the seed's note and links #1726.
- **From Slot B:** its `caro guard test` checks give surface 36 the new date. It did not run `caro guard setup`, so the result stays PARTIAL.
- **Backlog:** #1726 (open, P2): an invalid `--output` value falls back to plain with exit 0. No earlier issue covers it. #1269 is re-confirmed (unmatched `-p` prompts reach the CPU stub) and keeps P1.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1733 (2026-10-28)

The 2026-10-28 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win, matched by surface name:** a smoke row for 2026-10-28; surfaces 2 (PASS) and 10 (FAIL, the CPU stub of #1269) get the new date. Its guard surface 33 is surface 36 here; it ran `caro guard test` only, so the result stays PARTIAL.
- **Backlog:** no new issues. #1269 is re-confirmed and keeps P1, not the P0 the run suggests. The run cites #1281 and #1282, two open QA issues from 2026-07-01 that the backlog did not list, so they are added.
- **Flakes:** FLAKE-001 was not triggered. FLAKE-002 was observed: the cold-start download gave no progress output (#1408).

## Added after seeding: #1736 (2026-10-29)

The 2026-10-29 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-10-29; surface 10 (FAIL, the CPU stub of #1269) gets the new date and keeps the seed's links.
- **Re-filed known issue:** the run filed #1735 for the CPU stub. #1269 is the open canonical issue, and the reports the run calls closed (#1494, #1500, #1523, #1673) were closed as its duplicates. #1735 is recorded as another duplicate; #1269 keeps P1.
- **Flakes:** FLAKE-001 and FLAKE-002 were not triggered.

## Added after seeding: #1739 (2026-10-30)

The 2026-10-30 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-10-30; surface 10 (FAIL, the CPU stub of #1269) gets the new date and keeps the seed's links.
- **Slot B:** `cargo test --lib normalize` for #1687 passed 5 of 5. A filtered unit-test run does not test a surface end to end, so no surface row changes.
- **Backlog:** no new issues. The run's own #1269 row merges into the existing one. #1269 is re-confirmed and keeps P1.
- **Corrected:** the broken-window sweep closed #1735 as a duplicate of #1269 on 2026-10-29, after the #1736 fold. The matrix and the backlog still said "open".
- **Flakes:** FLAKE-001 and FLAKE-002 were not triggered.
- **Continuity:** the run asks to merge its PR because main's copy lags. This state already holds that continuity, so the PR is closed instead.

## Added after seeding: #1741 (2026-10-31)

The 2026-10-31 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. Its duration figures became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-10-31, whose note names FLAKE-002 instead of a duration; surfaces 15 and 16 (`--output json` and `--output yaml`, PASS) get the new date. Surface 15 keeps the seed's result and links, because #1726 is still open and the run did not test an invalid value.
- **Backlog:** no new issues. Slot B was skipped.
- **Flakes:** the run's new "cold-start latency" flake matches the cold-start case of FLAKE-002 (2026-10-28), tracked in #1408 with #1415 as the open fix. It is logged there, not as a new flake. FLAKE-001 was not triggered.

## Added after seeding: #1743 (2026-11-01)

The 2026-11-01 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-01; surface 10 (FAIL, the CPU stub of #1269) gets the new date and keeps the seed's links.
- **From Slot B:** its `caro guard` checks for #1687 (an encoded `rm -rf /` would be denied as critical; `ls -la` gets no opinion) give surface 36 the new date. It did not run `caro guard setup`, so the result stays PARTIAL.
- **Backlog:** no new issues. The run's own #1269 row merges into the existing one. #1269 is re-confirmed and keeps P1.
- **Flakes:** FLAKE-001 and FLAKE-002 were not triggered.

## Added after seeding: #1744 (2026-11-02)

The 2026-11-02 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-02; surfaces 15 and 16 (`--output json` and `--output yaml`, PASS) get the new date. Surface 15 keeps the seed's result and links: #1726 is still open, and the run did not test an invalid value.
- **Not new:** its `"executed": true` on `--dry-run` note restates #1217 (canonical; #1417 was its duplicate). #1532 closed #1217 on 2026-10-10 by adding `dry_run: true`; `executed` means "passed safety checks".
- **Slot B:** it listed #1740, #1737, #1710 and #1706 but ran only `--dry-run`, so no surface changes.
- **Backlog:** no new issues.
- **Flakes:** FLAKE-001 was not triggered. `caro ai --once` (FLAKE-002) was not exercised.

## Added after seeding: #1746 (2026-11-03)

The 2026-11-03 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-03; surface 14 (`caro config get/set/show/reset`, PASS) gets the new date and keeps the seed's note. The run exercised #1740's per-key `reset`.
- **Answered:** its open question, the exit code for an unknown key, is covered for `reset` by `reset_key_restores_only_that_key` in `tests/config_cli_keys.rs` on main.
- **Backlog:** no new issues.
- **Flakes:** FLAKE-001 was not triggered. `caro ai --once` (FLAKE-002) was not exercised.

## Added after seeding: #1749 (2026-11-04)

The 2026-11-04 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-04; surface 14 (`caro config get/set/show/reset`, PASS) gets the new date. Its nit (`config show` labels `telemetry.enabled` as `telemetry`) joins the seed's not-filed note. Earlier show/get key mismatches (#1216, #1286, #1380) are closed.
- **Slot B:** it checked `caro test --help` (#1737) and the `caro ai` no-prompt error (#1710); both passed. These are help and error-message checks, not end-to-end surface tests, so no other surface changes.
- **Backlog:** no new issues.
- **Flakes:** FLAKE-001 was not triggered. `caro ai --once` (FLAKE-002) was not exercised.

## Added after seeding: #1751 (2026-11-05)

The 2026-11-05 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-05; surface 17 (`caro completion bash/zsh/fish`) goes from PASS (2026-10-25) to FAIL, linked to #1750.
- **New issue:** #1750 (P2): an unknown shell name prints the bash script and exits 0. No earlier issue covers it; #1719 is an unrelated completion fix PR. The fallback is in `src/main.rs` (`unwrap_or(caro::ShellType::Bash)`). It is added to the watch list and the bug-filings table.
- **Slot B:** skipped; nothing merged since 2026-11-02.
- **Flakes:** FLAKE-001 was not triggered. `caro ai --once` (FLAKE-002) was not exercised.

## Added after seeding: #1756 (2026-11-09)

The 2026-11-09 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-09; surfaces 14, 15 and 16 (`caro config`, `--output json`, `--output yaml`, all PASS) get the new date and keep the seed's results and links. #1726 is still open.
- **Corrected:** the run reads the reply "What exactly should be deleted?" to `--safety strict -p 'delete everything in /'` as a safety clarification. It is the CPU stub of #1269, which answers that way for any prompt containing "delete" or "rm". The note says so.
- **Not new:** #1750 was already tracked in this state; the run could not see it.
- **Backlog:** no new issues. Surface 17 keeps FAIL (#1750), because the run did not test completion.
- **Flakes:** FLAKE-001 was not triggered. `caro ai --once` (FLAKE-002) was not exercised.

## Added after seeding: #1761 (2026-11-10)

The 2026-11-10 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-10; surface 10 (FAIL, the CPU stub of #1269) gets the new date, and #1760 joins its duplicate list.
- **Re-filed known issue:** the run filed #1760 (P1, "regression", "5th recurrence"). It is the CPU stub of canonical #1269, which is open; the earlier reports (#1494, #1500, #1523, #1673, #1735) were closed as its duplicates. #1760 is recorded as another duplicate; #1269 keeps P1. "Regression" is not supported: the stub is in `src/backends/embedded/cpu.rs` and #1269 was filed on 2026-06-26. #1760 is still open on GitHub; closing it as a duplicate is the sweep's step.
- **Slot B:** the run's `config reset --help` check (#1740) and `caro ai` no-prompt error check (#1710) passed. They are help and error-message checks, so no other surface changes.
- **Flakes:** FLAKE-001 was not triggered. The run's one-time no-output wait under the run's time limit is recorded as the cold-start case of FLAKE-002 (#1408).

## Added after seeding: #1762 (2026-11-11)

The 2026-11-11 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The build duration became "[duration omitted]".
- **Its rows win:** a smoke row for 2026-11-11; surfaces 14, 15 and 16 (PASS) get the new date and keep the seed's results and links. Surface 17 gets the new date and keeps FAIL: the run tested only bash, zsh and fish, so "bash, zsh and fish PASS" is added, but #1750 (an unknown shell) is still open.
- **Flake numbering:** the run's "FLAKE-002" (a hang with inherited stdin) collides with the existing FLAKE-002 (`caro ai --once`). It is recorded as FLAKE-004. It matches the open #1723 (the top-level path reads stdin even with `-p`); the fix is in the held PR #1043.
- **Slot B:** skipped by the run. Backlog: no new issues.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1764 (2026-11-12)

The 2026-11-12 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-12; surface 10 (FAIL, the CPU stub of #1269) gets the new date and #1763 joins its duplicate list; surface 18 (`caro test --backend static`, PASS) gets the new date and keeps its note.
- **Re-filed known issue:** the run filed #1763 (P1): `caro assess` prints "What exactly should be deleted?". `Assess` is commented out in `src/main.rs`, so `caro assess` is read as a prompt and reaches the CPU stub of #1269. #1763 is recorded as another duplicate of #1269, which keeps P1, and surface 12 stays excluded. #1763 is still open on GitHub.
- **Not changed:** surface 13 keeps its 2026-09-27 PASS, because the run's `caro suggest list files` was a usage error (the query must be one quoted argument), not a surface test.
- **Corrected earlier text:** #1415, named in the FLAKE-002 entries as the open fix for #1408, was closed unmerged by its author on 2026-11-11. A note says #1408 has no open fix PR.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1765 (2026-11-13)

The 2026-11-13 run used the old prompt and read main's May copy. It fired at 15:18 UTC. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-13; surfaces 15 and 16 (`--output json` and `--output yaml`, PASS) get the new date and keep the seed's results and links.
- **Not changed:** surface 14 keeps its 2026-11-12 result. The run checked only help text and keys for `config reset` (#1740), `test --help` (#1737) and the `caro ai` no-prompt error (#1710).
- **Stub shape:** the clarification JSON the run saw for an ambiguous risky prompt has the same shape as the CPU stub reply of #1269. The run did not name the backend.
- **Backlog:** no new issues.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1766 (2026-11-14)

The 2026-11-14 run used the old prompt and read main's May copy. It ran on the branch `claude/peaceful-hopper-r8nypg`. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-14; surface 14 (`caro config get/set/show/reset`, PASS) gets the new date and keeps the seed's note about the duplicated error text.
- **Backlog:** no new issues.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1768 (2026-11-15)

The 2026-11-15 run used the old prompt and read main's May copy. It ran on the branch `claude/peaceful-hopper-mbhgu8`. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-15; surface 10 (FAIL, the CPU stub of #1269) gets the new date and keeps its links; surfaces 25, 26 and 31 (website and locale checks) get PASS with the new date. Surface 31 keeps its FLAKE-003 note.
- **Not new:** the `caro ai --once` failure is #1269. #1760 and #1763 are open duplicates. #1269 keeps P1 and its re-confirmed list gains 11-15.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1770 (2026-11-17)

The 2026-11-17 run used the old prompt and read main's May copy. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note. The 2026-11-16 run opened no PR.
- **Its rows win:** a smoke row for 2026-11-17; surface 10 (FAIL, the CPU stub of #1269) gets the new date and keeps its links.
- **Not new:** the `caro ai --once` failure is #1269. #1760 and #1763 are open duplicates. #1269 keeps P1 and its re-confirmed list gains 11-17.
- **Not changed:** its Slot B checks (#1740, #1737, #1710) are help and error-message checks.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1773 (2026-11-18)

The 2026-11-18 run read this state, not main's May copy, and ran on the branch `claude/peaceful-hopper-733wo2`. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-18; surface 29 (`caro --safety` modes) goes from never tested to FAIL, linked to #1771.
- **New issues:** #1771 (P1): the config-file `safety` value is ignored on the main path, and an invalid `--safety` value silently becomes Moderate. #1772 (P3): the deny reason for `curl ... | sh` says it targets a catastrophic, irrecoverable location. Both are confirmed in main's code by static reading, and no earlier issue covers either. Both are added to the watch list and the bug-filings table.
- **Not changed:** its Slot B checks (#1740, #1737, #1710, #1685, #1687) are help and error-message checks.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1755 (2026-11-08, folded 2026-11-19)

#1755 was missed on its day. The run used the branch `claude/peaceful-hopper-5e0vc9`, not a `claude/qa-rotation-` branch, so the daily branch-name check did not list it. Found on 2026-11-19 by listing all open PRs titled `chore(qa)`. Folded with the rules above:

- **Session log:** its entry sits between 2026-11-09 and 2026-11-05, with a note.
- **Its rows win:** a smoke row for 2026-11-08. Surface 14 (`caro config`, PASS) keeps its later date.
- **Backlog and flakes:** no new issues. FLAKE-001 was not triggered.
- **Check from now on:** list open PRs by title `chore(qa)`, not by branch name.

## Added after seeding: #1774 (2026-11-19)

The 2026-11-19 run used the old prompt and read main's May copy. It ran on the branch `claude/peaceful-hopper-ldn1zd`. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-19; surface 10 (FAIL, the CPU stub of #1269) gets the new date and keeps its links.
- **Not new:** the `caro ai --once` failure is #1269. #1760 is an open duplicate. #1269 keeps P1 and its re-confirmed list gains 11-19. #1772 and #1720 were already recorded.
- **Not changed:** its Slot B checks (#1740, #1737, #1710, #1683, #1685, #1687) are help, exit-code and error-message checks.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1776 (2026-11-20)

The 2026-11-20 run used the old prompt and read main's May copy. It ran on the branch `claude/peaceful-hopper-eped6h`. It was folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-20; surfaces 10 (FAIL, the CPU stub of #1269) and 14 (`caro config`, PASS) get the new date and keep their links.
- **New issue:** #1775 (P2): `caro --show-config` blocks forever on an open stdin pipe. Confirmed in main's code by static reading: `main()` reads stdin before the `--show-config` handler. #1754 does not cover it. Related to #1723. Added to the watch list and the bug-filings table.
- **Not new:** the `caro ai --once` failure is #1269. #1760 is an open duplicate. #1269 keeps P1 and its re-confirmed list gains 11-20.
- **Its question:** the run asks where QA state should live. It lives on `automation/routine-status` under `state/qa-rotation`; the PR is closed.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1780 (2026-11-22)

The 2026-11-22 run read this state first and ran on the branch `claude/peaceful-hopper-o95zhc`. It could not push to `automation/routine-status`, so it left the updated files on its branch and asked for a fold. Folded the same day:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-22; surface 22 (CaroML `experiment / adopt / why`) goes from never tested to FAIL, linked to #1779.
- **New issue:** #1779 (P1): `caro adopt` promotes only the last step of a multi-step `caro experiment` challenger. Confirmed in main's code by static reading: `adopted_id` is overwritten on each step. No earlier issue covers it. It is in the watch list and the bug-filings table.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1783 (2026-11-23)

The 2026-11-23 run read main's May copy, not this state, and ran on the branch `claude/peaceful-hopper-44t2sh`. It was folded on the same day with the rules above. Only its own rows were taken; the stale dates and `never` rows it carried from main were left out:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-23; surface 14 (`caro config`, PASS) gets the new date and keeps its note; surface 24 (`caro skill install`) goes from never tested to FAIL, linked to #1782.
- **New issue:** #1782 (P1): `caro skill install` fails outside the caro repo root. Confirmed in main's code by static reading: the bundled source path is relative, and `Cargo.toml` `include` has no `.claude/` entry. No earlier issue covers it. It is in the watch list and the bug-filings table. A populated-log `caro guard audit` pass is flagged as a surface gap.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1785 (2026-11-24)

The 2026-11-24 run chose its Slot C surface from this state and wrote only its own rows on the branch `claude/peaceful-hopper-8u06ui`; it could not push to `automation/routine-status`. Folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-24; surface 19 (embedded model quality) goes from never tested to FAIL, the CPU stub of #1269; surface 23 (`caro do`) goes from never tested to FAIL, linked to #1784.
- **New issue:** #1784 (P1, safety): `caro do` runs Carofile `USE "<command>"` aliases with no safety validation. Confirmed in main's code by static reading: `dispatch_resolution` calls `CommandExecutor::execute`, which does no validation, while the module comment says the safety validator scans the command. No earlier issue covers it. It is in the watch list and the bug-filings table. The fix is a safety decision for the owner.
- **Not new:** the embedded-backend and `caro ai --once` failures are #1269 (#1760 is an open duplicate). #1269 keeps P1 and its re-confirmed list gains 11-24.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1789 (2026-11-25)

The 2026-11-25 run chose its Slot C surface from this state and wrote only its own rows on the branch `claude/peaceful-hopper-y1yhxh`; it could not push to `automation/routine-status`. Folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-25; surface 27 (`install.sh`) goes from never tested to FAIL, linked to #1787, #1788 and #1786.
- **New issues (all P1):** #1787: `install.sh` writes `caro --completion` to the user's rc, which does not exist. #1788: the installer sets `CARO_SAFETY_LEVEL` and says Strict, but nothing in `src` reads it, so caro runs Moderate; related to #1771. #1786: the website's /docs/installation lists dead install commands. Static reading of main confirms the first two and the page text of the third; the live 404s were not re-checked. No earlier issue covers any of them. All three are in the watch list and the bug-filings table. #1788 is a safety decision for the owner.
- **Flakes:** FLAKE-001 was not triggered. FLAKE-002 gets an observation (silent start of the model download). The run's sandbox proxy limit for the `install.sh` connectivity check is an environment limit, so no new flake entry was made.
- **Surface 27 path:** the script is `install.sh` at the repo root, not `scripts/install.sh`.

## Added after seeding: #1791 (2026-11-26)

The 2026-11-26 run read this state with `bin/routine-status state get`, chose its Slot C surface from it, and wrote only its own rows on the branch `claude/peaceful-hopper-s11npz`; it could not push to `automation/routine-status`. Folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-26; surface 28 (Homebrew tap formula) goes from never tested to FAIL, linked to #1790.
- **New issue:** #1790 (P1): the Homebrew formula caveats tell users to run `caro --completion <shell>`, which errors (same wrong flag as #1787), and the docs name two different taps. Confirmed in main's files by static reading; the run's live URL and checksum results were not re-checked. No earlier issue covers it. It is in the watch list and the bug-filings table.
- **Not new:** its `caro ai --once` check is the CPU stub of #1269 (#1760 is an open duplicate).
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1793 (2026-11-27)

The 2026-11-27 run chose its Slot C surface from this state and wrote only its own rows on the branch `claude/peaceful-hopper-t2mkhh`; it could not push to `automation/routine-status`. Folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-27; surface 33 (`caro ai` decision gates) goes from never tested to FAIL, linked to #1792.
- **New issue:** #1792 (P2): `caro ai --once` reports a clarification question as "Error: backend error" and exits 1. Confirmed in main's code by static reading: `run_ai_once` wraps every generator error, so the typed `NeedsClarification` is lost. No earlier issue covers it. It is in the watch list and the bug-filings table.
- **Not new:** the wrong question text for every prompt is the CPU stub of #1269 (#1760 is an open duplicate).
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1794 (2026-11-28)

The 2026-11-28 run read this state with `bin/routine-status state get`, chose its Slot C surface from it, and wrote only its own rows on the branch `claude/peaceful-hopper-78e0b4`; it could not push to `automation/routine-status`. Folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-28; surface 35 (`caro export`) goes from never tested to PASS, with the known mock-step and `caro upgrade` issues (#1777, #1778) and a link to #1784.
- **No new issue.** Its observation that `run_caroml_export` has no safety re-check is consistent with a reading of main (no safety, validation or risk call in the function) but was not tested with a tampered lock. It is the same class as #1784.
- **Not new:** the stub failures are #1269 (#1760 and #1792 are related open issues).
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1795 (2026-11-29)

The 2026-11-29 run read this state with `bin/routine-status state get`, chose its Slot C surface from it, and wrote only its own rows on the branch `claude/peaceful-hopper-dsiq3h`; it could not push to `automation/routine-status`. Folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-29; surface 34 (executor timeout, guard hooks, loop budget) goes from never tested to PASS, per the run's own tests.
- **No new issue.** The stub failures are #1269 (re-confirmed 11-29; #1760 and #1792 are related). Its observation of the static matcher giving a wrong command at confidence 1.0 is the same class as #1662.
- **Flakes:** FLAKE-001 was not triggered.

## Added after seeding: #1798 (2026-11-30)

The 2026-11-30 run read main's May copy, not this state, and ran on the branch `claude/peaceful-hopper-ju4jus`. Only its own rows were taken. Folded on the same day with the rules above:

- **Session log:** its entry goes on top with a note.
- **Its rows win:** a smoke row for 2026-11-30; surface 2 (`caro -p ... --dry-run`) goes from PASS to FAIL, linked to #1797 and #1269; surfaces 10, 14, 32 and 36 get the new date and keep their results and links. The run's own "surface 33 (`caro guard`)" is surface 36 here.
- **New issue:** #1797 (P2): the static matcher's "largest files" template is fixed to `.` and 10. Confirmed in main's code by static reading (`static_matcher.rs`, pattern 63). Same class as #1662 and #1663. No earlier issue covers it. It is in the watch list and the bug-filings table.
- **Not new:** the stub failures are #1269 (re-confirmed 11-30; #1760 and #1792 are related).
- **Flakes:** FLAKE-001 was not triggered; it stays open.

