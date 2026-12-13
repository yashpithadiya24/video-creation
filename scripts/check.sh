#!/usr/bin/env bash
set -euo pipefail

mkdir -p reports reports/frames renders

run_checks() {
  echo "=== 1. Generate SFX ==="
  python3 scripts/sfx.py

  echo ""
  echo "=== 2. Ensure FFmpeg and HyperFrames browser ==="
  if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
    if [ "$(id -u)" -eq 0 ]; then
      apt-get update && apt-get install -y ffmpeg
    else
      sudo apt-get update && sudo apt-get install -y ffmpeg
    fi
  else
    echo "ffmpeg and ffprobe already installed."
  fi

  BROWSER_PATH="$(npx hyperframes browser path 2>/dev/null || true)"
  if [ -z "$BROWSER_PATH" ] || [ ! -x "$BROWSER_PATH" ]; then
    npx hyperframes browser ensure
    BROWSER_PATH="$(npx hyperframes browser path 2>/dev/null || true)"
  else
    echo "HyperFrames browser already installed at: $BROWSER_PATH"
  fi

  if [ -n "$BROWSER_PATH" ] && ldd "$BROWSER_PATH" 2>/dev/null | grep -q "not found"; then
    echo "Installing missing Chrome shared libraries..."
    if [ "$(id -u)" -eq 0 ]; then
      apt-get update && apt-get install -y libnspr4 libnss3 libpango-1.0-0 libcairo2 libexpat1
    else
      sudo apt-get update && sudo apt-get install -y libnspr4 libnss3 libpango-1.0-0 libcairo2 libexpat1
    fi
  fi

  echo ""
  echo "=== 3. HyperFrames lint ==="
  npx hyperframes lint video

  echo ""
  echo "=== 4. HyperFrames check ==="
  if npx hyperframes check --help 2>&1 | grep -q -- "--no-browser-gpu"; then
    npx hyperframes check video --safe-zone shorts --no-browser-gpu
  else
    npx hyperframes check video --safe-zone shorts
  fi

  echo ""
  echo "=== 5. HyperFrames snapshot ==="
  SNAPSHOT_AT="$(python3 - <<'PY'
import json
from pathlib import Path

timing = json.loads(Path("data/timing.json").read_text(encoding="utf-8"))
words = json.loads(Path("data/words.json").read_text(encoding="utf-8"))

total = float(timing["totalDuration"])
fps = float(timing.get("fps", 30))
times = [0.0]

for sc in timing["scenes"]:
    st = float(sc["start"])
    en = float(sc["end"])
    times.append(min(total - 0.05, round(st + 0.3, 4)))
    times.append(round((st + en) / 2.0, 4))

# Stamp moment: word 75 ("quitting") + 0.18s so the slam is landed
if len(words) > 75:
    times.append(round(float(words[75]["start"]) + 0.18, 4))

# Last frame at project FPS
last_frame = max(0.0, round(total - (1.0 / fps), 4))
times.append(last_frame)

unique_sorted = sorted({round(t, 4) for t in times if 0.0 <= t < total})
print(",".join(f"{t:.4f}".rstrip("0").rstrip(".") or "0" for t in unique_sorted))
PY
)"
  echo "Snapshot times (--at): $SNAPSHOT_AT"
  npx hyperframes snapshot video --output reports/frames --at "$SNAPSHOT_AT"

  echo ""
  echo "=== 6. HyperFrames test render (0-3s draft) ==="
  npx hyperframes render video --start 0 --end 3 --quality draft --workers 1 --output renders/test.mp4

  echo ""
  echo "=== Done ==="
}

run_checks 2>&1 | tee reports/check.txt
