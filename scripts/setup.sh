#!/usr/bin/env bash
set -euo pipefail

npm install

mkdir -p docs reports shared/three/vendor
rm -rf docs/hyperframes-skills docs/hyperframes-docs
cp -r node_modules/hyperframes/dist/skills docs/hyperframes-skills
cp -r node_modules/hyperframes/dist/docs docs/hyperframes-docs
if [ -f node_modules/three/build/three.module.min.js ]; then
  cp node_modules/three/build/three.module.min.js shared/three/vendor/
  cp node_modules/three/build/three.core.min.js shared/three/vendor/
fi

{
  echo "=== node -v ==="
  node -v
  echo ""
  echo "=== npx hyperframes doctor ==="
  npx hyperframes doctor
} > reports/setup.txt 2>&1
