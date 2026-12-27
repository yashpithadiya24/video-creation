#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/render.sh <video-name>"
  exit 1
fi

VIDEO_NAME="$1"
BASE_DIR="videos/${VIDEO_NAME}"
VIDEO_DIR="${BASE_DIR}/video"
REPORTS_DIR="${BASE_DIR}/reports"
RENDERS_DIR="${BASE_DIR}/renders"
OUT_MP4="${RENDERS_DIR}/final.mp4"
HF="./node_modules/.bin/hyperframes"

mkdir -p "$REPORTS_DIR" "$RENDERS_DIR"

if [ ! -x "$HF" ] || [ ! -f "node_modules/three/build/three.module.min.js" ]; then
  echo "Installing npm dependencies (hyperframes + three)..."
  npm install
fi

if [ -f "node_modules/three/build/three.module.min.js" ]; then
  mkdir -p "${VIDEO_DIR}/assets/lib/three"
  cp node_modules/three/build/three.module.min.js "${VIDEO_DIR}/assets/lib/three/"
  cp node_modules/three/build/three.core.min.js "${VIDEO_DIR}/assets/lib/three/"
fi

RAW_MP4="${RENDERS_DIR}/raw.mp4"
echo "=== Rendering ${VIDEO_NAME} -> ${OUT_MP4} ==="
"$HF" render "$VIDEO_DIR" --fps 30 --quality high --workers 1 --output "$RAW_MP4"

echo ""
echo "=== Loudness Normalization (-14.1 LUFS / <= -2.2 dBFS post-AAC) ==="
ffmpeg -y -i "$RAW_MP4" -c:v copy -af "loudnorm=I=-14.1:TP=-2.5:LRA=2.5" -c:a aac -b:a 192k -ar 48000 "$OUT_MP4"
rm -f "$RAW_MP4"

echo ""
echo "=== ffprobe & ebur128 Report ==="
{
  ffprobe -v error -show_format -show_streams "$OUT_MP4"
  echo ""
  echo "=== EBU R128 Loudness ==="
  ffmpeg -i "$OUT_MP4" -af ebur128=peak=true -f null - 2>&1 | tail -n 15
} | tee "${REPORTS_DIR}/render.txt"
