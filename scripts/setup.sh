#!/usr/bin/env bash
set -euo pipefail

npm install

mkdir -p docs reports
rm -rf docs/hyperframes-skills docs/hyperframes-docs
cp -r node_modules/hyperframes/dist/skills docs/hyperframes-skills
cp -r node_modules/hyperframes/dist/docs docs/hyperframes-docs

if [ ! -d "video" ]; then
  npx hyperframes init video --example blank --resolution portrait --non-interactive --skip-skills
fi

{
  echo "=== node -v ==="
  node -v
  echo ""
  echo "=== npx hyperframes doctor ==="
  npx hyperframes doctor
} > reports/setup.txt 2>&1
