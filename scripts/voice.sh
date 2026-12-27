#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/voice.sh <video-name> [--generate-huss-sfx] [--replace-huss]"
  exit 1
fi

# Load local .env secrets without echoing values (.env is gitignored).
if [ -f ".env" ]; then
  set -a
  # shellcheck disable=SC1091
  source ".env"
  set +a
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

# Install edge-tts only when ElevenLabs API key is unset (fallback path).
if [ -z "${ELEVENLABS_API_KEY:-}" ]; then
  if ! .venv/bin/python -c "import edge_tts" >/dev/null 2>&1; then
    .venv/bin/pip install --upgrade pip
    .venv/bin/pip install edge-tts==7.4.2
  fi
fi

.venv/bin/python scripts/voice.py "$@"
