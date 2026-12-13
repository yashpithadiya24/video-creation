"""Generate voiceover audio, word timings, scene timings, and pace report."""

import asyncio
import difflib
import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import edge_tts

# Easy-to-change voice settings (one steady speed across the whole script).
VOICE = os.environ.get("VOICE", "en-US-AndrewNeural")
RATE = os.environ.get("RATE", "+0%")

MAX_FIRST_WORD_START = 0.25
TARGET_FIRST_WORD_START = 0.08
WPS_MIN = 2.5
WPS_MAX = 3.1
FPS = 30
TICKS_PER_SECOND = 10_000_000.0

ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = ROOT / "data" / "script.txt"
AUDIO_PATH = ROOT / "assets" / "voice.mp3"
WORDS_PATH = ROOT / "data" / "words.json"
TIMING_JSON_PATH = ROOT / "data" / "timing.json"
TIMING_JS_PATH = ROOT / "data" / "timing.js"
REPORT_PATH = ROOT / "reports" / "voice.txt"

# Scene definitions aligned to sentences in data/script.txt and data/brief.md.
SCENES = [
    {
        "id": "scene1",
        "title": "IT TALKS BACK",
        "text": "This secret code makes Rayman call out Ubisoft.",
    },
    {
        "id": "scene2",
        "title": "18 ARROWS",
        "text": (
            "Turn on screen narration. Pause a level. Enter eighteen arrows. "
            "Suddenly, the narrator stops talking about the game."
        ),
    },
    {
        "id": "scene3",
        "title": "JUST PAWNS?",
        "text": (
            "It asks if developers are just pawns to throw away. "
            "Without devs, it says, there are no games."
        ),
    },
    {
        "id": "scene4",
        "title": "ENTER AI",
        "text": (
            "And AI will never match their love for games. "
            "Meanwhile, Ubisoft has been pushing hard into AI."
        ),
    },
    {
        "id": "scene5",
        "title": "THEY'RE LEAVING",
        "text": (
            "At the end, the voice says they are already leaving. "
            "It sounds like someone quitting, inside a cartoon game."
        ),
    },
    {
        "id": "scene6",
        "title": "PATCH INCOMING?",
        "text": "Ubisoft could patch it out soon.",
    },
    {
        "id": "scene7",
        "title": "BRAVE OR WRONG?",
        "text": "So, was it brave or wrong to hide this secret code?",
    },
]

_BITRATES_MPEG1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
_BITRATES_MPEG2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
_SAMPLE_RATES = {
    3: [44100, 48000, 32000, 0],  # MPEG 1
    2: [22050, 24000, 16000, 0],  # MPEG 2
    0: [11025, 12000, 8000, 0],   # MPEG 2.5
}


def tokenize_words(text: str) -> list[str]:
    """Split text into normalized word tokens for alignment."""
    return re.findall(r"[A-Za-z0-9']+", text.lower())


def _skip_id3v2(data: bytes) -> int:
    """Return byte offset past any leading ID3v2 tag."""
    if len(data) >= 10 and data[:3] == b"ID3":
        size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        return min(len(data), 10 + size)
    return 0


def parse_mp3_frames(data: bytes) -> list[tuple[int, int, float]]:
    """Parse MP3 frames as (byte_offset, byte_length, duration_seconds)."""
    frames: list[tuple[int, int, float]] = []
    pos = _skip_id3v2(data)
    limit = len(data)

    while pos + 4 <= limit:
        b0, b1, b2 = data[pos], data[pos + 1], data[pos + 2]
        if b0 != 0xFF or (b1 & 0xE0) != 0xE0:
            pos += 1
            continue

        version_id = (b1 >> 3) & 0x03
        layer_id = (b1 >> 1) & 0x03
        bitrate_idx = (b2 >> 4) & 0x0F
        sr_idx = (b2 >> 2) & 0x03
        padding = (b2 >> 1) & 0x01

        if version_id == 1 or layer_id != 1 or bitrate_idx in (0, 15) or sr_idx == 3:
            pos += 1
            continue

        sample_rate = _SAMPLE_RATES[version_id][sr_idx]
        if version_id == 3:
            bitrate_kbps = _BITRATES_MPEG1_L3[bitrate_idx]
            samples_per_frame = 1152
            coeff = 144
        else:
            bitrate_kbps = _BITRATES_MPEG2_L3[bitrate_idx]
            samples_per_frame = 576
            coeff = 72

        if bitrate_kbps == 0 or sample_rate == 0:
            pos += 1
            continue

        frame_len = (coeff * bitrate_kbps * 1000) // sample_rate + padding
        if frame_len <= 4 or pos + frame_len > limit:
            break

        duration = samples_per_frame / float(sample_rate)
        frames.append((pos, frame_len, duration))
        pos += frame_len

    return frames


def get_audio_duration(mp3_path: Path, fallback_end: float) -> float:
    """Measure MP3 duration with ffprobe, or pure-Python MP3 frame parsing."""
    if shutil.which("ffprobe"):
        result = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(mp3_path),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if result.returncode == 0 and result.stdout.strip():
            try:
                return round(float(result.stdout.strip()), 4)
            except ValueError:
                pass

    frames = parse_mp3_frames(mp3_path.read_bytes())
    if frames:
        return round(sum(frame[2] for frame in frames), 4)
    return round(fallback_end, 4)


def trim_leading_audio(raw_bytes: bytes, target_trim: float, out_path: Path) -> float:
    """Trim up to target_trim seconds from start of MP3 and return actual shift."""
    if target_trim <= 0.0:
        out_path.write_bytes(raw_bytes)
        return 0.0

    if shutil.which("ffmpeg"):
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
            tmp.write(raw_bytes)
            tmp_path = Path(tmp.name)
        try:
            cmd = [
                "ffmpeg",
                "-y",
                "-i",
                str(tmp_path),
                "-ss",
                f"{target_trim:.6f}",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "48k",
                str(out_path),
            ]
            result = subprocess.run(cmd, capture_output=True, text=True, check=False)
            if result.returncode == 0 and out_path.exists() and out_path.stat().st_size > 0:
                return target_trim
        finally:
            tmp_path.unlink(missing_ok=True)

    frames = parse_mp3_frames(raw_bytes)
    if not frames:
        out_path.write_bytes(raw_bytes)
        return 0.0

    trimmed = 0.0
    cut_offset = frames[0][0]
    for offset, _length, duration in frames:
        if trimmed + duration <= target_trim + 1e-6:
            trimmed += duration
            cut_offset = offset + _length
        else:
            break

    if cut_offset < len(raw_bytes):
        out_path.write_bytes(raw_bytes[cut_offset:])
        return trimmed

    out_path.write_bytes(raw_bytes)
    return 0.0


async def synthesize(full_text: str) -> tuple[bytes, list[dict]]:
    """Synthesize speech with WordBoundary timestamps using edge-tts."""
    communicate = edge_tts.Communicate(
        full_text,
        voice=VOICE,
        rate=RATE,
        boundary="WordBoundary",
    )

    audio_chunks: list[bytes] = []
    words: list[dict] = []

    async for chunk in communicate.stream():
        chunk_type = chunk.get("type")
        if chunk_type == "audio":
            audio_chunks.append(chunk["data"])
        elif chunk_type == "WordBoundary":
            offset_sec = chunk["offset"] / TICKS_PER_SECOND
            duration_sec = chunk["duration"] / TICKS_PER_SECOND
            words.append(
                {
                    "id": f"w{len(words)}",
                    "text": chunk["text"],
                    "start": round(offset_sec, 4),
                    "end": round(offset_sec + duration_sec, 4),
                }
            )

    if not audio_chunks:
        raise RuntimeError("No audio data returned by edge-tts.")
    if not words:
        raise RuntimeError("No WordBoundary events returned by edge-tts.")

    return b"".join(audio_chunks), words


def align_segments(
    segments: list[str],
    tts_words: list[dict],
) -> list[tuple[int, int]]:
    """Map each text segment to [start_word_idx, end_word_idx] inclusive."""
    seg_tokens: list[list[str]] = [tokenize_words(seg) for seg in segments]
    flat_expected: list[str] = []
    seg_ranges: list[tuple[int, int]] = []
    for tokens in seg_tokens:
        start_idx = len(flat_expected)
        flat_expected.extend(tokens)
        end_idx = len(flat_expected) - 1
        seg_ranges.append((start_idx, end_idx))

    tts_tokens = [
        re.sub(r"[^a-z0-9']+", "", w["text"].lower()) or w["text"].lower()
        for w in tts_words
    ]

    if len(flat_expected) == len(tts_words):
        return seg_ranges

    matcher = difflib.SequenceMatcher(None, flat_expected, tts_tokens)
    expected_to_tts: dict[int, int] = {}
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag in ("equal", "replace"):
            span = min(i2 - i1, j2 - j1)
            for k in range(span):
                expected_to_tts[i1 + k] = j1 + k

    aligned: list[tuple[int, int]] = []
    last_end = -1
    max_idx = len(tts_words) - 1
    for exp_start, exp_end in seg_ranges:
        matched_indices = [
            expected_to_tts[i]
            for i in range(exp_start, exp_end + 1)
            if i in expected_to_tts
        ]
        if matched_indices:
            w_start = max(last_end + 1, min(matched_indices))
            w_end = max(w_start, max(matched_indices))
        else:
            w_start = min(max_idx, last_end + 1)
            w_end = min(max_idx, w_start + max(0, exp_end - exp_start))
        w_start = min(w_start, max_idx)
        w_end = min(max(w_start, w_end), max_idx)
        aligned.append((w_start, w_end))
        last_end = w_end

    return aligned


def build_scene_timings(
    words: list[dict],
    total_duration: float,
) -> list[dict]:
    """Build contiguous scene start/end timings from aligned word boundaries."""
    ranges = align_segments([scene["text"] for scene in SCENES], words)

    raw_scenes = []
    for scene, (w_start, w_end) in zip(SCENES, ranges):
        speech_start = words[w_start]["start"]
        speech_end = words[w_end]["end"]
        raw_scenes.append(
            {
                "id": scene["id"],
                "title": scene["title"],
                "text": scene["text"],
                "wordStartIndex": w_start,
                "wordEndIndex": w_end,
                "speechStart": round(speech_start, 4),
                "speechEnd": round(speech_end, 4),
            }
        )

    for idx, curr in enumerate(raw_scenes):
        if idx == 0:
            curr["start"] = 0.0
        else:
            prev = raw_scenes[idx - 1]
            cut = round((prev["speechEnd"] + curr["speechStart"]) / 2.0, 4)
            prev["end"] = cut
            prev["duration"] = round(prev["end"] - prev["start"], 4)
            curr["start"] = cut

    last = raw_scenes[-1]
    last["end"] = round(max(total_duration, last["speechEnd"]), 4)
    last["duration"] = round(last["end"] - last["start"], 4)
    return raw_scenes


def write_report(
    lines: list[str],
    words: list[dict],
    scenes: list[dict],
    total_duration: float,
    raw_first_start: float,
    trim_applied: float,
) -> None:
    """Write pace and timing summary to reports/voice.txt."""
    line_ranges = align_segments(lines, words)

    report_lines = [
        "=== Voice Report ===",
        f"Voice: {VOICE}",
        f"Rate: {RATE}",
        f"Total length: {total_duration:.4f}s",
        f"Raw first word start: {raw_first_start:.4f}s",
        f"Trim applied: {trim_applied:.4f}s",
        f"Final first word start: {words[0]['start']:.4f}s (limit <= {MAX_FIRST_WORD_START:.2f}s)",
        f"Total words: {len(words)}",
        "",
        "=== Line Pace (target 2.5 to 3.1 words/sec) ===",
    ]

    warnings: list[str] = []
    for idx, (line_text, (w_start, w_end)) in enumerate(zip(lines, line_ranges), start=1):
        word_count = len(tokenize_words(line_text))
        t_start = words[w_start]["start"]
        t_end = words[w_end]["end"]
        spoken_dur = max(0.01, t_end - t_start)
        wps = word_count / spoken_dur
        status = "OK"
        if wps < WPS_MIN or wps > WPS_MAX:
            status = f"WARNING (outside {WPS_MIN:.1f}-{WPS_MAX:.1f} wps)"
            warnings.append(f"Line {idx}: {wps:.2f} wps")

        report_lines.append(
            f"Line {idx}: {wps:.2f} wps | {word_count} words | "
            f"{t_start:.2f}s-{t_end:.2f}s ({spoken_dur:.2f}s) | {status}"
        )
        report_lines.append(f"  {line_text}")

    report_lines.extend(["", "=== Scenes ==="])
    for sc in scenes:
        report_lines.append(
            f"{sc['id']} ({sc['title']}): {sc['start']:.4f}s -> {sc['end']:.4f}s "
            f"(duration {sc['duration']:.4f}s, speech {sc['speechStart']:.4f}s-{sc['speechEnd']:.4f}s)"
        )

    report_lines.extend(["", "=== Warnings ==="])
    if warnings:
        report_lines.extend(warnings)
    else:
        report_lines.append("None")

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text("\n".join(report_lines) + "\n", encoding="utf-8")


async def main() -> None:
    if not SCRIPT_PATH.exists():
        raise FileNotFoundError(f"Missing script file: {SCRIPT_PATH}")

    lines = [
        line.strip()
        for line in SCRIPT_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    if not lines:
        raise RuntimeError(f"Script is empty: {SCRIPT_PATH}")

    full_text = " ".join(lines)
    raw_audio, words = await synthesize(full_text)

    raw_first_start = words[0]["start"]
    trim_target = 0.0
    if raw_first_start > MAX_FIRST_WORD_START:
        trim_target = max(0.0, raw_first_start - TARGET_FIRST_WORD_START)

    AUDIO_PATH.parent.mkdir(parents=True, exist_ok=True)
    trim_applied = trim_leading_audio(raw_audio, trim_target, AUDIO_PATH)

    if trim_applied > 0.0:
        for w in words:
            w["start"] = round(max(0.0, w["start"] - trim_applied), 4)
            w["end"] = round(max(w["start"], w["end"] - trim_applied), 4)

    if words[0]["start"] > MAX_FIRST_WORD_START:
        raise RuntimeError(
            f"First word starts at {words[0]['start']:.4f}s, exceeding {MAX_FIRST_WORD_START:.2f}s"
        )

    total_duration = get_audio_duration(AUDIO_PATH, words[-1]["end"])
    scenes = build_scene_timings(words, total_duration)

    WORDS_PATH.parent.mkdir(parents=True, exist_ok=True)
    WORDS_PATH.write_text(json.dumps(words, indent=2) + "\n", encoding="utf-8")

    timing_data = {
        "voice": VOICE,
        "rate": RATE,
        "fps": FPS,
        "totalDuration": total_duration,
        "firstWordStart": words[0]["start"],
        "trimApplied": round(trim_applied, 4),
        "scenes": scenes,
    }

    timing_json_str = json.dumps(timing_data, indent=2) + "\n"
    TIMING_JSON_PATH.write_text(timing_json_str, encoding="utf-8")
    TIMING_JS_PATH.write_text(
        f"window.TIMING = {timing_json_str.rstrip()};\n",
        encoding="utf-8",
    )

    write_report(lines, words, scenes, total_duration, raw_first_start, trim_applied)
    print(f"Saved {AUDIO_PATH}, {WORDS_PATH}, {TIMING_JSON_PATH}, {TIMING_JS_PATH}, {REPORT_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
