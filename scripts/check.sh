#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/check.sh <video-name>"
  exit 1
fi

VIDEO_NAME="$1"
BASE_DIR="videos/${VIDEO_NAME}"
VIDEO_DIR="${BASE_DIR}/video"
DATA_DIR="${BASE_DIR}/data"
REPORTS_DIR="${BASE_DIR}/reports"
FRAMES_DIR="${REPORTS_DIR}/frames"
RENDERS_DIR="${BASE_DIR}/renders"
HF="./node_modules/.bin/hyperframes"

mkdir -p "$REPORTS_DIR" "$FRAMES_DIR" "$RENDERS_DIR"

run_checks() {
  echo "=== 1. Generate SFX & Sync Data (${VIDEO_NAME}) ==="
  python3 scripts/sfx.py "$VIDEO_NAME"
  python3 scripts/sync_video_data.py "$VIDEO_NAME"

  echo ""
  echo "=== 2. Ensure HyperFrames, Three.js, FFmpeg, and browser ==="
  if [ ! -x "$HF" ] || [ ! -f "node_modules/three/build/three.module.min.js" ]; then
    echo "Installing npm dependencies (hyperframes + three)..."
    npm install
  fi
  if [ -f "node_modules/three/build/three.module.min.js" ]; then
    mkdir -p "${VIDEO_DIR}/assets/lib/three" "shared/three/vendor"
    cp node_modules/three/build/three.module.min.js "${VIDEO_DIR}/assets/lib/three/"
    cp node_modules/three/build/three.core.min.js "${VIDEO_DIR}/assets/lib/three/"
    cp node_modules/three/build/three.module.min.js "shared/three/vendor/"
    cp node_modules/three/build/three.core.min.js "shared/three/vendor/"
  fi

  if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
    if [ "$(id -u)" -eq 0 ]; then
      apt-get update && apt-get install -y ffmpeg
    else
      sudo apt-get update && sudo apt-get install -y ffmpeg
    fi
  else
    echo "ffmpeg and ffprobe already installed."
  fi

  echo "Checking HyperFrames browser..."
  BROWSER_PATH="$("$HF" browser path 2>/dev/null || true)"
  if [ -z "$BROWSER_PATH" ] || [ ! -x "$BROWSER_PATH" ]; then
    echo "Installing HyperFrames browser..."
    "$HF" browser ensure
    BROWSER_PATH="$("$HF" browser path 2>/dev/null || true)"
  else
    echo "HyperFrames browser already installed at: $BROWSER_PATH"
  fi

  if ! dpkg -s libnspr4 libnss3 libpango-1.0-0 libcairo2 libexpat1 >/dev/null 2>&1 \
    || { [ -n "$BROWSER_PATH" ] && ldd "$BROWSER_PATH" 2>/dev/null | grep -q "not found"; }; then
    echo "Installing missing Chrome shared libraries..."
    if [ "$(id -u)" -eq 0 ]; then
      apt-get update && apt-get install -y libnspr4 libnss3 libpango-1.0-0 libcairo2 libexpat1
    else
      sudo apt-get update && sudo apt-get install -y libnspr4 libnss3 libpango-1.0-0 libcairo2 libexpat1
    fi
  fi

  echo ""
  echo "=== 3. HyperFrames lint ==="
  "$HF" lint "$VIDEO_DIR"

  echo ""
  echo "=== 4. HyperFrames check ==="
  if "$HF" check --help 2>&1 | grep -q -- "--no-browser-gpu"; then
    "$HF" check "$VIDEO_DIR" --safe-zone shorts --no-browser-gpu
  else
    "$HF" check "$VIDEO_DIR" --safe-zone shorts
  fi

  echo ""
  echo "=== 5. HyperFrames snapshot ==="
  SNAPSHOT_AT="$(python3 - "$DATA_DIR" <<'PY'
import json
import sys
from pathlib import Path

data_dir = Path(sys.argv[1])
timing = json.loads((data_dir / "timing.json").read_text(encoding="utf-8"))

total = float(timing["totalDuration"])
fps = float(timing.get("fps", 30))
times = [0.0]

for sc in timing["scenes"]:
    st = float(sc["start"])
    en = float(sc["end"])
    times.append(min(total - 0.05, round(st + 0.3, 4)))
    times.append(round((st + en) / 2.0, 4))
    # Key moment near 75% into each scene to catch landed reveals/actions
    times.append(min(total - 0.05, round(st + (en - st) * 0.75, 4)))

last_frame = max(0.0, round(total - (1.0 / fps), 4))
times.append(last_frame)

unique_sorted = sorted({round(t, 4) for t in times if 0.0 <= t < total})
print(",".join(f"{t:.4f}".rstrip("0").rstrip(".") or "0" for t in unique_sorted))
PY
)"
  echo "Snapshot times (--at): $SNAPSHOT_AT"
  rm -rf "$FRAMES_DIR"
  mkdir -p "$FRAMES_DIR"
  "$HF" snapshot "$VIDEO_DIR" --output "$FRAMES_DIR" --at "$SNAPSHOT_AT"

  echo ""
  echo "=== 6. HyperFrames test render (0-3s draft) ==="
  "$HF" render "$VIDEO_DIR" --start 0 --end 3 --quality draft --workers 1 --output "${RENDERS_DIR}/test.mp4"

  echo ""
  echo "=== Done ==="
}

run_checks 2>&1 | tee "${REPORTS_DIR}/check.txt"
