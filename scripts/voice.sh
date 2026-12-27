#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/voice.sh <video-name>"
  exit 1
fi

# Primary engine: Edge TTS with snappy viral Shorts defaults
export EDGE_VOICE="${EDGE_VOICE:-en-US-AndrewNeural}"
export RATE="${RATE:-+15%}"
export PITCH="${PITCH:-+4Hz}"

if [ ! -x ".venv/bin/python" ]; then
  if ! python3 -c "import ensurepip" >/dev/null 2>&1; then
    if [ "$(id -u)" -eq 0 ]; then
      apt-get update
      apt-get install -y python3-venv
    else
      sudo apt-get update
      sudo apt-get install -y python3-venv
    fi
  fi
  rm -rf .venv
  python3 -m venv .venv
fi

if ! .venv/bin/python -c "import edge_tts" >/dev/null 2>&1; then
  .venv/bin/pip install --upgrade pip
  # Keeps Bing Sec-MS-GEC compatibility (7.2.8+ API compatible)
  .venv/bin/pip install edge-tts==7.4.2
fi

.venv/bin/python scripts/voice.py "$@"
