#!/usr/bin/env bash
# Set up ( comment bracket
set -euo pipefail
NAME="shop-$(date +%s)"
for f in *.txt; do
  if [ -f "$f" ]; then
    echo "found ${f%.txt} (file)" >> "$NAME.log"
  fi
done
count=$((1 + 2))
echo 'single (quoted) $HOME' && ls -la --color=auto
