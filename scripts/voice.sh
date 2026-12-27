#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/voice.sh <video-name>"
  exit 1
fi

# Primary engine: Edge TTS with snappy viral Shorts defaults
export EDGE_VOICE="${EDGE_VOICE:-en-US-AndrewNeural}"
export RATE="${RATE:-+10%}"
export PITCH="${PITCH:-+4Hz}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HUSS_SFX_PATH="$ROOT_DIR/shared/sfx/huss_huss.mp3"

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

ensure_huss_sfx() {
  if [ -s "$HUSS_SFX_PATH" ]; then
    echo "[voice] Using existing $HUSS_SFX_PATH"
    return 0
  fi

  if ! command -v ffmpeg >/dev/null 2>&1; then
    echo "[voice] ffmpeg not found; skipping auto-generation of $HUSS_SFX_PATH"
    return 0
  fi

  echo "[voice] Auto-generating fallback $HUSS_SFX_PATH (6-beat huss rhythm)..."
  mkdir -p "$(dirname "$HUSS_SFX_PATH")"
  local tmp_dir
  tmp_dir="$(mktemp -d)"

  local attempt=1
  while true; do
    if .venv/bin/python -m edge_tts \
      --voice "$EDGE_VOICE" \
      --rate="+45%" \
      --pitch="+16Hz" \
      --text "huss!" \
      --write-media "$tmp_dir/huss_raw.mp3"; then
      break
    fi
    if [ "$attempt" -ge 3 ]; then
      echo "[voice] Failed to synthesize fallback huss! clip after 3 attempts; falling back to reserved slot."
      rm -rf "$tmp_dir"
      return 0
    fi
    attempt=$((attempt + 1))
    sleep 1
  done

  if ! ffmpeg -y -hide_banner -loglevel error \
    -i "$tmp_dir/huss_raw.mp3" \
    -af "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.005,atrim=0:0.19,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.004,afade=t=out:st=0.172:d=0.018" \
    -ar 24000 -ac 1 "$tmp_dir/huss_hit.wav"; then
    echo "[voice] Failed to trim fallback huss! clip; falling back to reserved slot."
    rm -rf "$tmp_dir"
    return 0
  fi

  if ! ffmpeg -y -hide_banner -loglevel error \
    -i "$tmp_dir/huss_hit.wav" \
    -f lavfi -t 0.02 -i anullsrc=r=24000:cl=mono \
    -f lavfi -t 0.14 -i anullsrc=r=24000:cl=mono \
    -filter_complex "[0:a]asplit=6[h1][h2][h3][h4][h5][h6];[1:a]asplit=4[s1][s2][s3][s4];[h1][s1][h2][s2][h3][2:a][h4][s3][h5][s4][h6]concat=n=11:v=0:a=1[out]" \
    -map "[out]" -ar 24000 -ac 1 -c:a libmp3lame -b:a 48k -write_xing 0 "$tmp_dir/huss_huss.mp3"; then
    echo "[voice] Failed to assemble fallback huss_huss.mp3; falling back to reserved slot."
    rm -rf "$tmp_dir"
    return 0
  fi

  mv "$tmp_dir/huss_huss.mp3" "$HUSS_SFX_PATH"
  rm -rf "$tmp_dir"
  echo "[voice] Created fallback $HUSS_SFX_PATH"
}

ensure_huss_sfx

.venv/bin/python scripts/voice.py "$@"
