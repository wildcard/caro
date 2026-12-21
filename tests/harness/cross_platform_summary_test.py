#!/usr/bin/env python3
"""Exercise the same Bash summary script used by CI; standard library only."""

import os
from pathlib import Path
import subprocess
import unittest

SUMMARY = Path(__file__).resolve().parents[2] / ".github/scripts/check-cross-platform-summary.sh"


class CrossPlatformSummaryTest(unittest.TestCase):
    def run_summary(self, result, expected):
        env = os.environ.copy()
        if result is None:
            env.pop("PLATFORM_RESULT", None)
        else:
            env["PLATFORM_RESULT"] = result
        proc = subprocess.run(
            ["bash", "--noprofile", "--norc", "-eo", "pipefail", str(SUMMARY)],
            env=env, text=True, capture_output=True, check=False,
        )
        self.assertEqual(proc.returncode, expected, proc.stdout + proc.stderr)
        self.assertIn(f"Supported-platform tests: {result or ''}", proc.stdout)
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
        for result in ("", "unknown", None):
            with self.subTest(result=result):
                self.run_summary(result, 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
