"""Tests for scripts/check-mutation-report.py (run by harness-lint.yml).

The reports here are synthetic. Their layout matches a real cargo-mutants
27.1.0 run, where the two mutant lists carry a `diff` and outcomes.json does not.
"""

import copy
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "check-mutation-report.py"
VERSION = "27.1.0"
SHARDS = 4
FIELDS = {"CaughtMutant": "caught", "MissedMutant": "missed",
          "Timeout": "timeout", "Unviable": "unviable"}


def mutant(i):
    return {"name": f"src/safety/mod.rs:{i}:5: replace check_{i} -> bool with true",
            "file": "src/safety/mod.rs", "replacement": "true", "genre": "FnValue"}


SCOPE = [mutant(i) for i in range(18)]


def report(mutants, results=None):
    results = results or ["MissedMutant"] + ["CaughtMutant"] * (len(mutants) - 1)
    doc = {"outcomes": [{"scenario": "Baseline", "summary": "Success"}],
           "total_mutants": len(mutants), "caught": 0, "missed": 0, "timeout": 0,
           "unviable": 0, "end_time": "2026-12-28T05:00:00Z",
           "cargo_mutants_version": VERSION}
    for item, result in zip(mutants, results):
        doc["outcomes"].append({"scenario": {"Mutant": item}, "summary": result})
        if result in FIELDS:
            doc[FIELDS[result]] += 1
    return copy.deepcopy(doc)


def write_shard(directory, k, n=SHARDS, scope=SCOPE, plan=None, doc=None):
    directory.mkdir(parents=True)
    plan = scope[k::n] if plan is None else plan
    for name, mutants in (("all-mutants.json", scope), ("mutants.json", plan)):
        listed = [dict(m, diff=f"--- {m['name']}") for m in mutants]
        (directory / name).write_text(json.dumps(listed))
    (directory / "outcomes.json").write_text(json.dumps(doc or report(plan)))


class CheckMutationReport(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name) / "reports"

    def run_check(self, *args):
        return subprocess.run(
            [sys.executable, str(SCRIPT), *args, "--version", VERSION],
            capture_output=True, text=True)

    def assert_rejected(self, proc, reason):
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("::error::mutation report rejected", proc.stderr)
        self.assertIn(reason, proc.stderr)

    def shard(self, **kwargs):
        write_shard(self.dir, 1, **kwargs)
        return self.run_check("shard", str(self.dir), "--shard", "1/4")

    def merge(self):
        return self.run_check("merge", str(self.dir), "--shards", str(SHARDS))

    def test_complete_shard_passes_and_lists_survivors(self):
        proc = self.shard()
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertIn("**5** of 18 in scope", proc.stdout)
        self.assertIn(SCOPE[1]["name"], proc.stdout)

    def test_bad_shard_reports_are_rejected(self):
        plan = SCOPE[1::SHARDS]

        def edit(change):
            doc = report(plan)
            change(doc)
            return doc

        cases = {
            "count renamed": (edit(lambda d: d.update(caught_n=d.pop("caught"))), "`caught` is None"),
            "count not a number": (edit(lambda d: d.update(missed="1")), "`missed` is '1'"),
            "count disagrees": (edit(lambda d: d.update(caught=5, missed=0)), "the outcomes list has"),
            "unfinished": (edit(lambda d: d.update(end_time=None)), "did not finish"),
            "other version": (edit(lambda d: d.update(cargo_mutants_version="28.0.0")), "'28.0.0'"),
            "no baseline": (edit(lambda d: d["outcomes"].pop(0)), "one successful baseline"),
            "half tested": (report(plan[:2]), "the sets differ"),
            "tested twice": (report(plan[:-1] + plan[:1]), "the sets differ"),
            "unclassified": (report(plan, ["Failure"] * 5), "has result 'Failure'"),
            "all unviable": (report(plan, ["Unviable"] * 5), "no mutant was built and tested"),
            "all timed out": (report(plan, ["Timeout"] * 5), "no mutant was built and tested"),
        }
        for name, (doc, reason) in cases.items():
            with self.subTest(name):
                self.dir = self.dir.parent / name.replace(" ", "-")
                self.assert_rejected(self.shard(doc=doc), reason)

    def test_missing_cut_off_or_empty_files_are_rejected(self):
        self.shard()
        for name in ("outcomes.json", "mutants.json", "all-mutants.json"):
            path = self.dir / name
            good = path.read_text()
            with self.subTest(name):
                path.write_text(good[:40])
                self.assert_rejected(self.run_check("shard", str(self.dir), "--shard", "1/4"),
                                     "not valid JSON")
                path.unlink()
                self.assert_rejected(self.run_check("shard", str(self.dir), "--shard", "1/4"),
                                     "missing")
                path.write_text(good)

    def test_empty_scope_is_rejected(self):
        self.assert_rejected(self.shard(scope=[]), "matched no mutant")

    def test_wrong_slice_is_rejected(self):
        self.assert_rejected(self.shard(plan=SCOPE[0::SHARDS]), "is not round-robin shard 1/4")

    def test_all_shards_pass_with_a_combined_total(self):
        for k in range(SHARDS):
            write_shard(self.dir / f"mutants-out-9-{k}", k)
        proc = self.merge()
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertIn("**18** of 18 in scope", proc.stdout)

    def test_missing_shard_is_rejected(self):
        for k in range(SHARDS - 1):
            write_shard(self.dir / f"mutants-out-9-{k}", k)
        self.assert_rejected(self.merge(), "shard 3/4: no report")

    def test_shorter_matrix_is_rejected_even_if_it_is_consistent(self):
        for k in range(3):
            write_shard(self.dir / f"mutants-out-9-{k}", k, n=3)
        self.assert_rejected(self.merge(), "shard 3/4: no report")

    def test_duplicate_or_extra_shard_is_rejected(self):
        for k in range(SHARDS):
            write_shard(self.dir / f"mutants-out-9-{k}", k)
        write_shard(self.dir / "old-1", 1)
        self.assert_rejected(self.merge(), "shard 1: 2 reports")
        (self.dir / "old-1").rename(self.dir / "old-4")
        self.assert_rejected(self.merge(), "shard 4: outside 0..3")

    def test_shards_from_different_sources_are_rejected(self):
        for k in range(SHARDS):
            write_shard(self.dir / f"mutants-out-9-{k}", k,
                        scope=SCOPE + [mutant(99)] if k == 3 else SCOPE)
        self.assert_rejected(self.merge(), "did not test the same source")

    def test_no_reports_at_all_is_rejected(self):
        self.assert_rejected(self.merge(), "No such file")


if __name__ == "__main__":
    unittest.main()
