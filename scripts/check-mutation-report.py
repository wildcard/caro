#!/usr/bin/env python3
"""Fail-closed check of cargo-mutants reports for the Safety Mutation Testing job.

    check-mutation-report.py shard DIR --shard K/N [--version V]
    check-mutation-report.py merge DIR --shards N [--version V]

`shard` checks one mutants.out/ directory. It must also hold all-mutants.json,
the unsharded `cargo mutants --list --json` output for the same --file filter.
`merge` checks a directory that holds one `*-K` sub-directory per shard.

Exit 0 only when every mutant in scope has exactly one finished result.
Surviving (missed) mutants and timeouts are reported, not failed: that is the
point of the job. Markdown goes to stdout, problems go to stderr.

Report layout checked against cargo-mutants 27.1.0 (src/outcome.rs, output.rs).
"""
import argparse
import json
import os
import re
import sys

COUNTS = {"CaughtMutant": "caught", "MissedMutant": "missed",
          "Timeout": "timeout", "Unviable": "unviable"}


class Bad(Exception):
    pass


def load(path, kind):
    try:
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
    except FileNotFoundError:
        raise Bad(f"{path}: missing")
    except (OSError, ValueError) as err:
        raise Bad(f"{path}: not valid JSON ({err})")
    if not isinstance(data, kind):
        raise Bad(f"{path}: expected a JSON {kind.__name__}")
    return data


def key(mutant):
    # Only the mutant lists carry `diff`; outcomes.json leaves it out.
    if not isinstance(mutant, dict):
        raise Bad(f"mutant entry {mutant!r} is not an object")
    return json.dumps({k: v for k, v in mutant.items() if k != "diff"}, sort_keys=True)


def count(report, name, path):
    value = report.get(name)
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise Bad(f"{path}: `{name}` is {value!r}, expected a count")
    return value


def check_shard(directory, k, n, version):
    """Return (counts, missed names, all mutants) or raise Bad."""
    path = os.path.join(directory, "outcomes.json")
    report = load(path, dict)
    planned = load(os.path.join(directory, "mutants.json"), list)
    everything = load(os.path.join(directory, "all-mutants.json"), list)

    if not everything:
        raise Bad(f"{directory}: all-mutants.json is empty, so the filter matched no mutant")
    if [key(m) for m in planned] != [key(m) for m in everything[k::n]]:
        raise Bad(f"{directory}: mutants.json is not round-robin shard {k}/{n} of "
                  f"all-mutants.json ({len(planned)} planned, {len(everything[k::n])} expected)")
    if not planned:
        raise Bad(f"{directory}: shard {k}/{n} has no mutant")

    found = report.get("cargo_mutants_version")
    if version and found != version:
        raise Bad(f"{path}: written by cargo-mutants {found!r}, expected {version!r}")
    if report.get("end_time") is None:
        raise Bad(f"{path}: no end_time, so the run did not finish")

    outcomes = report.get("outcomes")
    if not isinstance(outcomes, list):
        raise Bad(f"{path}: `outcomes` is missing")
    baseline = [o for o in outcomes if isinstance(o, dict) and o.get("scenario") == "Baseline"]
    if len(baseline) != 1 or baseline[0].get("summary") != "Success":
        raise Bad(f"{path}: expected one successful baseline, found "
                  f"{[o.get('summary') for o in baseline]}")

    seen, tally, missed = [], dict.fromkeys(COUNTS.values(), 0), []
    for outcome in outcomes:
        if not isinstance(outcome, dict):
            raise Bad(f"{path}: outcome entry is not an object")
        scenario = outcome.get("scenario")
        if scenario == "Baseline":
            continue
        if not isinstance(scenario, dict) or not isinstance(scenario.get("Mutant"), dict):
            raise Bad(f"{path}: unknown scenario {scenario!r}")
        mutant, summary = scenario["Mutant"], outcome.get("summary")
        if summary not in COUNTS:
            raise Bad(f"{path}: mutant {mutant.get('name')!r} has result {summary!r}, "
                      f"expected one of {sorted(COUNTS)}")
        tally[COUNTS[summary]] += 1
        seen.append(key(mutant))
        if summary == "MissedMutant":
            missed.append(str(mutant.get("name")))

    if sorted(seen) != sorted(key(m) for m in planned):
        raise Bad(f"{path}: results cover {len(seen)} mutants ({len(set(seen))} distinct), "
                  f"mutants.json plans {len(planned)}; the sets differ")
    for name in tally:
        if count(report, name, path) != tally[name]:
            raise Bad(f"{path}: `{name}` says {report[name]}, the outcomes list has {tally[name]}")
    total = count(report, "total_mutants", path)
    if total != len(planned) or total != sum(tally.values()):
        raise Bad(f"{path}: total_mutants {total}, planned {len(planned)}, "
                  f"classified {sum(tally.values())}")
    if tally["caught"] + tally["missed"] == 0:
        raise Bad(f"{path}: no mutant was built and tested "
                  f"({tally['unviable']} unviable, {tally['timeout']} timeout)")
    tally["total"] = total
    return tally, missed, everything


def table(title, tally, missed, scope):
    lines = [f"## {title}", "",
             "| Outcome | Count |", "|---------|-------|",
             f"| Caught (test killed mutant) | {tally['caught']} |",
             f"| Missed (mutant survived — gap in tests) | {tally['missed']} |",
             f"| Timeout | {tally['timeout']} |",
             f"| Unviable | {tally['unviable']} |",
             f"| **Total** | **{tally['total']}** of {scope} in scope |"]
    if missed:
        lines += ["", "### Surviving mutants (action required)", "", "```"]
        lines += missed[:50] + ["```"]
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["shard", "merge"])
    parser.add_argument("directory")
    parser.add_argument("--shard")
    parser.add_argument("--shards", type=int)
    parser.add_argument("--version")
    args = parser.parse_args()
    try:
        if args.mode == "shard":
            match = re.fullmatch(r"(\d+)/(\d+)", args.shard or "")
            if not match or int(match[1]) >= int(match[2]):
                raise Bad(f"--shard {args.shard!r} is not K/N with K < N")
            k, n = int(match[1]), int(match[2])
            tally, missed, everything = check_shard(args.directory, k, n, args.version)
            print(table(f"Safety Mutation Testing Results (shard {k}/{n})",
                        tally, missed, len(everything)))
            return 0

        n = args.shards
        if not n or n < 1:
            raise Bad("--shards N is required")
        try:
            names = sorted(os.listdir(args.directory))
        except OSError as err:
            raise Bad(f"{args.directory}: {err}")
        by_shard = {}
        for name in names:
            match = re.search(r"-(\d+)$", name)
            if not match or not os.path.isdir(os.path.join(args.directory, name)):
                raise Bad(f"{args.directory}/{name}: not a shard report directory")
            by_shard.setdefault(int(match[1]), []).append(name)
        problems = [f"shard {k}/{n}: no report" for k in range(n) if k not in by_shard]
        problems += [f"shard {k}: {len(v)} reports {v}" for k, v in by_shard.items() if len(v) > 1]
        problems += [f"shard {k}: outside 0..{n - 1}" for k in by_shard if k >= n]
        if problems:
            raise Bad("; ".join(problems))

        total, missed, scope = dict.fromkeys([*COUNTS.values(), "total"], 0), [], None
        for k in range(n):
            directory = os.path.join(args.directory, by_shard[k][0])
            tally, shard_missed, everything = check_shard(directory, k, n, args.version)
            if scope is None:
                scope = everything
            elif [key(m) for m in everything] != [key(m) for m in scope]:
                raise Bad(f"{directory}: all-mutants.json differs from shard 0, "
                          f"so the shards did not test the same source")
            for name in total:
                total[name] += tally[name]
            missed += shard_missed
        if total["total"] != len(scope):
            raise Bad(f"{total['total']} results for {len(scope)} mutants in scope")
        print(table(f"Safety Mutation Testing Results (all {n} shards)",
                    total, missed, len(scope)))
        return 0
    except Bad as err:
        print(f"::error::mutation report rejected: {err}", file=sys.stderr)
        print("## Safety Mutation Testing: report rejected\n")
        print(f"`{err}`\n\nNo mutation score can be read from this run.")
        return 1


if __name__ == "__main__":
    sys.exit(main())
