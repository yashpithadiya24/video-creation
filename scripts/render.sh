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

mkdir -p "$REPORTS_DIR" "$RENDERS_DIR"

echo "=== Rendering ${VIDEO_NAME} -> ${OUT_MP4} ==="
npx hyperframes render "$VIDEO_DIR" --fps 30 --quality high --workers 1 --output "$OUT_MP4"

echo ""
echo "=== ffprobe Report ==="
ffprobe -v error -show_format -show_streams "$OUT_MP4" | tee "${REPORTS_DIR}/render.txt"
