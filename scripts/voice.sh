#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/voice.sh <video-name> [--generate-huss-sfx] [--replace-huss]"
  exit 1
fi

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

# Install edge-tts only when ELEVENLABS_API_KEY is unset in env and .env.
HAS_ELEVEN_KEY=0
if [ -n "${ELEVENLABS_API_KEY:-}" ]; then
  HAS_ELEVEN_KEY=1
elif [ -f ".env" ] && grep -Eq '^[[:space:]]*(export[[:space:]]+)?ELEVENLABS_API_KEY[[:space:]]*=[[:space:]]*[^[:space:]#]+' ".env"; then
  HAS_ELEVEN_KEY=1
fi

if [ "$HAS_ELEVEN_KEY" -eq 0 ]; then
  if ! .venv/bin/python -c "import edge_tts" >/dev/null 2>&1; then
    .venv/bin/pip install --upgrade pip
    .venv/bin/pip install edge-tts==7.4.2
  fi
fi

.venv/bin/python scripts/voice.py "$@"
