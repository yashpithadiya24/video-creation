#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/voice.sh <video-name>"
  exit 1
fi

VIDEO_NAME="$1"

if ! python3 -c "import ensurepip" >/dev/null 2>&1; then
  if [ "$(id -u)" -eq 0 ]; then
    apt-get update
    apt-get install -y python3-venv
  else
    sudo apt-get update
    sudo apt-get install -y python3-venv
  fi
fi

if [ ! -x ".venv/bin/pip" ]; then
  rm -rf .venv
  python3 -m venv .venv
fi

.venv/bin/pip install --upgrade pip
.venv/bin/pip install edge-tts==7.4.2

.venv/bin/python scripts/voice.py "$VIDEO_NAME"
