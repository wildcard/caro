#!/usr/bin/env python3
"""Exercise the exact workflow summary script locally (requires PyYAML)."""

import os
from pathlib import Path
import subprocess
import unittest

import yaml


WORKFLOW = Path(__file__).resolve().parents[2] / ".github/workflows/cross-platform-ci.yml"


class CrossPlatformSummaryTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        workflow = yaml.safe_load(WORKFLOW.read_text())
        job = workflow["jobs"]["cross-platform-summary"]
        if job["if"] != "always()" or job["needs"] != ["supported-platform-tests"]:
            raise AssertionError("Summary must run for all platform outcomes")
        (step,) = [s for s in job["steps"] if s.get("name") == "Check job results"]
        if step["env"]["PLATFORM_RESULT"] != "${{ needs.supported-platform-tests.result }}":
            raise AssertionError("Summary must consume the platform matrix result")
        cls.script = step["run"]

    def run_summary(self, result, expected):
        env = dict(os.environ, PLATFORM_RESULT=result)
        proc = subprocess.run(
            ["bash", "--noprofile", "--norc", "-eo", "pipefail", "-c", self.script],
            env=env, text=True, capture_output=True, check=False,
        )
        self.assertEqual(proc.returncode, expected, proc.stdout + proc.stderr)
        self.assertIn(f"Supported-platform tests: {result}", proc.stdout)
        self.assertEqual("All cross-platform tests passed!" in proc.stdout, expected == 0)
        self.assertEqual("::error::" in proc.stdout, expected != 0)

    def test_success(self):
        self.run_summary("success", 0)

    def test_failure(self):
        self.run_summary("failure", 1)

    def test_cancelled(self):
        self.run_summary("cancelled", 1)

    def test_skipped(self):
        self.run_summary("skipped", 1)

    def test_unexpected_or_empty(self):
        for result in ("", "unknown"):
            with self.subTest(result=result):
                self.run_summary(result, 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
