#!/usr/bin/env bash
# Checks the code for mistakes. Run from anywhere: bash scripts/check.sh
set -euo pipefail
cd "$(dirname "$0")/.."

for file in site/*.js; do
  node --check "$file"
done

node --test tests/*.test.js
