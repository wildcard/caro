#!/usr/bin/env bash
# Fail closed unless every supported-platform matrix job succeeded.
set -euo pipefail

result=${PLATFORM_RESULT-}
echo "=== Cross-Platform CI Summary ==="
echo ""
echo "Supported-platform tests: $result"
echo ""

if [[ "$result" != "success" ]]; then
  echo "::error::Cross-platform tests did not succeed ($result)."
  exit 1
fi

echo "=== All cross-platform tests passed! ==="
