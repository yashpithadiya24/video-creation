#!/usr/bin/env bash
set -euo pipefail

REFS_DIR="refs"
OUT_ROOT="reports/refs"
NOTES_FILE="${OUT_ROOT}/notes.md"

mkdir -p "$REFS_DIR" "$OUT_ROOT"

# Install ffmpeg only if missing
if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  echo "Installing ffmpeg..."
  if [ "$(id -u)" -eq 0 ]; then
    apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y ffmpeg
  else
    sudo apt-get update && sudo DEBIAN_FRONTEND=noninteractive apt-get install -y ffmpeg
  fi
else
  echo "ffmpeg and ffprobe already installed."
fi

# Ensure notes.md exists
if [ ! -f "$NOTES_FILE" ]; then
  cat > "$NOTES_FILE" <<'EOF'
# Reference Video Listening Notes

Write what you HEAR for each reference video (voice tone, music, sound effects).
EOF
fi

# Locate a font file for drawtext timestamps if available
FONT_FILE=""
for candidate in \
  /usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf \
  /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf \
  /usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf \
  /usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf; do
  if [ -f "$candidate" ]; then
    FONT_FILE="$candidate"
    break
  fi
done

if [ -z "$FONT_FILE" ] && command -v fc-match >/dev/null 2>&1; then
  FONT_FILE="$(fc-match -f '%{file}' sans 2>/dev/null || true)"
fi

if [ -n "$FONT_FILE" ]; then
  DRAWTEXT="drawtext=fontfile='${FONT_FILE}':text='%{pts\\:hms}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.75:boxborderw=4"
else
  DRAWTEXT="drawtext=text='%{pts\\:hms}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.75:boxborderw=4"
fi

# Collect videos in refs/
VIDEOS=()
while IFS= read -r -d '' file; do
  VIDEOS+=("$file")
done < <(
  find "$REFS_DIR" -maxdepth 1 -type f \( \
    -iname '*.mp4' -o -iname '*.mov' -o -iname '*.mkv' -o \
    -iname '*.webm' -o -iname '*.m4v' -o -iname '*.avi' \
  \) -print0 | sort -z
)

if [ ${#VIDEOS[@]} -eq 0 ]; then
  echo "No videos found in ${REFS_DIR}/. Add reference videos to ${REFS_DIR}/ and run again."
  exit 0
fi

for video in "${VIDEOS[@]}"; do
  filename="$(basename "$video")"
  name="${filename%.*}"
  out_dir="${OUT_ROOT}/${name}"
  mkdir -p "$out_dir"

  echo "=== Analyzing: ${filename} -> ${out_dir} ==="

  # 1. info.txt (size, fps, length)
  python3 - "$video" "${out_dir}/info.txt" <<'PY'
import json
import subprocess
import sys
from pathlib import Path

video_path = Path(sys.argv[1])
out_path = Path(sys.argv[2])

cmd = [
    "ffprobe",
    "-v", "error",
    "-show_format",
    "-show_streams",
    "-of", "json",
    str(video_path),
]
res = subprocess.run(cmd, capture_output=True, text=True, check=True)
data = json.loads(res.stdout)

fmt = data.get("format", {})
streams = data.get("streams", [])
v_stream = next((s for s in streams if s.get("codec_type") == "video"), {})
a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

width = v_stream.get("width", "?")
height = v_stream.get("height", "?")

def parse_rate(rate_str):
    if not rate_str or rate_str == "0/0":
        return None
    if "/" in rate_str:
        num, den = rate_str.split("/", 1)
        den_f = float(den)
        return float(num) / den_f if den_f else None
    return float(rate_str)

r_fps = parse_rate(v_stream.get("r_frame_rate"))
avg_fps = parse_rate(v_stream.get("avg_frame_rate"))
fps_display = f"{avg_fps:.2f}" if avg_fps else (f"{r_fps:.2f}" if r_fps else "?")

duration_s = float(fmt.get("duration") or v_stream.get("duration") or 0.0)
mins = int(duration_s // 60)
secs = duration_s % 60
size_bytes = int(fmt.get("size") or video_path.stat().st_size)
size_mb = size_bytes / (1024 * 1024)

lines = [
    f"File:       {video_path.name}",
    f"Resolution: {width}x{height}",
    f"File size:  {size_mb:.2f} MB ({size_bytes} bytes)",
    f"FPS:        {fps_display} (r_frame_rate={v_stream.get('r_frame_rate', '?')}, avg_frame_rate={v_stream.get('avg_frame_rate', '?')})",
    f"Length:     {duration_s:.3f}s ({mins:02d}:{secs:05.2f})",
    f"Video:      {v_stream.get('codec_name', '?')}",
]
if a_stream:
    lines.append(
        f"Audio:      {a_stream.get('codec_name', '?')}, "
        f"{a_stream.get('sample_rate', '?')} Hz, "
        f"{a_stream.get('channels', '?')} ch"
    )
else:
    lines.append("Audio:      none")

out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
PY

  # 2. hook.jpg (first 2 seconds, 8 fps, one 4x4 contact sheet)
  ffmpeg -y -hide_banner -loglevel error \
    -i "$video" -t 2 \
    -vf "fps=8,scale=270:-2,${DRAWTEXT},tile=4x4" \
    -frames:v 1 -q:v 3 "${out_dir}/hook.jpg"

  # 3. sheet-*.jpg (3 fps, small frames, time printed on each, 6x5 contact sheets = 10s/sheet)
  rm -f "${out_dir}"/sheet-*.jpg
  ffmpeg -y -hide_banner -loglevel error \
    -i "$video" \
    -vf "fps=3,scale=240:-2,${DRAWTEXT},tile=6x5" \
    -q:v 3 "${out_dir}/sheet-%03d.jpg"

  # 4. cuts.txt (scene change times, ffmpeg scene score above 0.3)
  python3 - "$video" "${out_dir}/cuts.txt" <<'PY'
import re
import subprocess
import sys
from pathlib import Path

video_path = sys.argv[1]
out_path = Path(sys.argv[2])

cmd = [
    "ffmpeg",
    "-hide_banner",
    "-i", video_path,
    "-vf", "select='gt(scene,0.3)',showinfo",
    "-f", "null",
    "-",
]
res = subprocess.run(cmd, capture_output=True, text=True, check=True)
times = []
for line in res.stderr.splitlines():
    if "Parsed_showinfo" in line and "pts_time:" in line:
        m = re.search(r"pts_time:([0-9]+(?:\.[0-9]+)?)", line)
        if m:
            times.append(float(m.group(1)))

header = [
    f"# Scene cuts (ffmpeg scene score > 0.3) for {Path(video_path).name}",
    f"# Total cuts: {len(times)}",
    "",
]
if times:
    rows = [f"{int(t // 60):02d}:{t % 60:06.3f}  ({t:.3f}s)" for t in times]
else:
    rows = ["No scene cuts with score > 0.3 detected."]

out_path.write_text("\n".join(header + rows) + "\n", encoding="utf-8")
PY

  # 5. loudness.txt (loudness over time, to find sound hits)
  HAS_AUDIO="$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$video" || true)"
  if [ -z "$HAS_AUDIO" ]; then
    echo "No audio stream found in ${filename}." > "${out_dir}/loudness.txt"
  else
    python3 - "$video" "${out_dir}/loudness.txt" <<'PY'
import re
import subprocess
import sys
from pathlib import Path

video_path = sys.argv[1]
out_path = Path(sys.argv[2])

cmd = [
    "ffmpeg",
    "-hide_banner",
    "-nostats",
    "-i", video_path,
    "-vn",
    "-af", "ebur128=framelog=verbose:peak=true",
    "-f", "null",
    "-",
]
res = subprocess.run(cmd, capture_output=True, text=True, check=True)
lines = res.stderr.splitlines()

timeline = []
samples = []
summary = []
in_summary = False

for line in lines:
    if "[Parsed_ebur128" in line and "t:" in line:
        timeline.append(line.split("]", 1)[-1].strip())
        m_t = re.search(r"t:\s*([0-9.]+)", line)
        m_m = re.search(r"M:\s*(-?[0-9]+(?:\.[0-9]+)?)", line)
        m_tpk = re.search(r"TPK:\s*(.*?)\s*dBFS", line)
        if m_t and m_m:
            t_val = float(m_t.group(1))
            m_val = float(m_m.group(1))
            tpk_val = -120.0
            if m_tpk:
                nums = re.findall(r"-?[0-9]+(?:\.[0-9]+)?", m_tpk.group(1))
                if nums:
                    tpk_val = max(float(n) for n in nums)
            samples.append((t_val, m_val, tpk_val))
    elif "Summary:" in line:
        in_summary = True
        summary.append("Summary:")
    elif in_summary:
        stripped = line.strip()
        if stripped:
            summary.append(stripped)

out_lines = [f"# Loudness over time (EBU R128) for {Path(video_path).name}", ""]

if samples:
    top_hits = sorted(samples, key=lambda x: (x[2], x[1]), reverse=True)[:15]
    top_hits.sort(key=lambda x: x[0])
    out_lines.append("## Top 15 loudest moments (sound hit candidates)")
    for t_val, m_val, tpk_val in top_hits:
        out_lines.append(
            f"  {int(t_val // 60):02d}:{t_val % 60:05.2f} ({t_val:6.2f}s)  "
            f"M: {m_val:6.1f} LUFS   TPK: {tpk_val:6.1f} dBFS"
        )
    out_lines.append("")

if summary:
    out_lines.append("## Overall summary")
    out_lines.extend(summary)
    out_lines.append("")

out_lines.append("## Timeline (0.1s steps)")
if timeline:
    out_lines.extend(timeline)
else:
    out_lines.extend(lines)

out_path.write_text("\n".join(out_lines) + "\n", encoding="utf-8")
PY
  fi

  # 6. Add block in reports/refs/notes.md if missing
  python3 - "$NOTES_FILE" "$name" <<'PY'
import sys
from pathlib import Path

notes_path = Path(sys.argv[1])
name = sys.argv[2]
text = notes_path.read_text(encoding="utf-8")
heading = f"## {name}"
if heading not in text.splitlines():
    block = (
        f"\n{heading}\n\n"
        f"- **Voice tone:** \n"
        f"- **Music:** \n"
        f"- **Sound effects:** \n"
    )
    notes_path.write_text(text.rstrip() + "\n" + block, encoding="utf-8")
PY

done

echo "Done. Reports saved in ${OUT_ROOT}/"
