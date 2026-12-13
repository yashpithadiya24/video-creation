#!/usr/bin/env bash
set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "Usage: $0 \"commit message\""
  exit 1
fi

git add -A

if ! git diff --cached --quiet; then
  git commit -m "$1"
else
  echo "No changes to commit."
fi

git pull --rebase
git push
