"""Generate voiceover audio, word timings, scene timings, and pace report for a named video."""

import argparse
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
RATE = os.environ.get("RATE", "+6%")

MAX_FIRST_WORD_START = 0.25
TARGET_FIRST_WORD_START = 0.08
WPS_MIN = 2.5
WPS_MAX = 3.1
FPS = 30
TICKS_PER_SECOND = 10_000_000.0

ROOT = Path(__file__).resolve().parent.parent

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


async def synthesize(
    full_text: str,
    *,
    voice: str = VOICE,
    rate: str = RATE,
    pitch: str = "+0Hz",
    volume: str = "+0%",
) -> tuple[bytes, list[dict]]:
    """Synthesize speech with WordBoundary timestamps using edge-tts."""
    communicate = edge_tts.Communicate(
        full_text,
        voice=voice,
        rate=rate,
        pitch=pitch,
        volume=volume,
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


def _make_silence_frames(ref_header: bytes, pause_sec: float) -> tuple[bytes, float]:
    """Build valid zeroed-payload MP3 silence frames matching ref_header format."""
    if pause_sec <= 0.0 or len(ref_header) < 4:
        return b"", 0.0

    b0, b1, b2, b3 = ref_header[0], ref_header[1] | 0x01, ref_header[2] & ~0x02, ref_header[3]
    version_id = (b1 >> 3) & 0x03
    bitrate_idx = (b2 >> 4) & 0x0F
    sr_idx = (b2 >> 2) & 0x03
    if version_id == 1 or bitrate_idx in (0, 15) or sr_idx == 3:
        return b"", 0.0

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
        return b"", 0.0

    frame_len = (coeff * bitrate_kbps * 1000) // sample_rate
    frame_dur = samples_per_frame / float(sample_rate)
    count = max(1, round(pause_sec / frame_dur))
    one_frame = bytes([b0, b1, b2, b3]) + (b"\x00" * (frame_len - 4))
    return one_frame * count, count * frame_dur


async def synthesize_voice_plan(plan: list[dict]) -> tuple[bytes, list[dict], float, float]:
    """Synthesize expressive per-beat segments and stitch exact MP3 frames seamlessly."""
    stitched_chunks: list[bytes] = []
    all_words: list[dict] = []
    cursor = 0.0
    raw_first_start = 0.0
    trim_applied = 0.0

    for idx, seg in enumerate(plan):
        seg_text = str(seg["text"]).strip()
        seg_voice = str(seg.get("voice") or VOICE)
        seg_rate = str(seg.get("rate") or RATE)
        seg_pitch = str(seg.get("pitch") or "+0Hz")
        seg_volume = str(seg.get("volume") or "+0%")
        has_pause_ms = "pauseAfterMs" in seg
        lead_pad = float(seg.get("leadPad", 0.03 if idx == 0 else 0.04))
        tail_pad = float(seg.get("tailPad", 0.05 if has_pause_ms else 0.12))
        pause_after_sec = max(0.0, float(seg.get("pauseAfterMs", 0)) / 1000.0)

        seg_bytes = b""
        seg_words = []
        for attempt in range(1, 5):
            try:
                seg_bytes, seg_words = await synthesize(
                    seg_text,
                    voice=seg_voice,
                    rate=seg_rate,
                    pitch=seg_pitch,
                    volume=seg_volume,
                )
                break
            except Exception as exc:
                if attempt == 4:
                    raise
                print(f"[voice] retry {attempt}/3 for beat {idx + 1}: {exc}")
                await asyncio.sleep(1.5 * attempt)
        frames = parse_mp3_frames(seg_bytes)
        if not frames:
            raise RuntimeError(f"Failed to parse MP3 frames for voice_plan segment {idx}: {seg_text!r}")

        if idx == 0:
            raw_first_start = seg_words[0]["start"]

        frame_starts: list[float] = []
        acc = 0.0
        for _off, _len, dur in frames:
            frame_starts.append(acc)
            acc += dur

        speech_start = seg_words[0]["start"]
        speech_end = seg_words[-1]["end"]
        want_start = max(0.0, speech_start - lead_pad)
        want_end = min(acc, speech_end + tail_pad)

        first_idx = 0
        for f_i, f_st in enumerate(frame_starts):
            if f_st + frames[f_i][2] > want_start:
                first_idx = f_i
                break

        last_idx = len(frames) - 1
        for f_i in range(len(frames) - 1, -1, -1):
            if frame_starts[f_i] < want_end:
                last_idx = f_i
                break
        last_idx = max(first_idx, last_idx)

        kept_start_sec = frame_starts[first_idx]
        if idx == 0:
            trim_applied = round(kept_start_sec, 4)

        byte_start = frames[first_idx][0]
        byte_end = frames[last_idx][0] + frames[last_idx][1]
        kept_dur = sum(frames[k][2] for k in range(first_idx, last_idx + 1))

        stitched_chunks.append(seg_bytes[byte_start:byte_end])

        for w in seg_words:
            w_start = max(0.0, w["start"] - kept_start_sec)
            w_end = max(w_start, w["end"] - kept_start_sec)
            all_words.append(
                {
                    "id": f"w{len(all_words)}",
                    "text": w["text"],
                    "start": round(cursor + w_start, 4),
                    "end": round(cursor + w_end, 4),
                }
            )

        cursor += kept_dur

        if pause_after_sec > 0.0:
            ref_hdr_off = frames[last_idx][0]
            ref_header = seg_bytes[ref_hdr_off : ref_hdr_off + 4]
            sil_bytes, sil_dur = _make_silence_frames(ref_header, pause_after_sec)
            if sil_bytes:
                stitched_chunks.append(sil_bytes)
                cursor += sil_dur

    return b"".join(stitched_chunks), all_words, raw_first_start, trim_applied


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
    scenes_config: list[dict],
    words: list[dict],
    total_duration: float,
) -> list[dict]:
    """Build contiguous scene start/end timings from aligned word boundaries."""
    ranges = align_segments([scene["text"] for scene in scenes_config], words)

    raw_scenes = []
    for scene, (w_start, w_end) in zip(scenes_config, ranges):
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
    report_path: Path,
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

    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text("\n".join(report_lines) + "\n", encoding="utf-8")


async def run_voice(video_name: str) -> None:
    video_dir = ROOT / "videos" / video_name
    script_path = video_dir / "script.txt"
    scenes_path = video_dir / "data" / "scenes.json"
    audio_path = video_dir / "video" / "assets" / "voice.mp3"
    words_path = video_dir / "data" / "words.json"
    timing_json_path = video_dir / "data" / "timing.json"
    timing_js_path = video_dir / "data" / "timing.js"
    report_path = video_dir / "reports" / "voice.txt"

    if not script_path.exists():
        raise FileNotFoundError(f"Missing script file: {script_path}")
    if not scenes_path.exists():
        raise FileNotFoundError(f"Missing scenes file: {scenes_path}")

    scenes_config = json.loads(scenes_path.read_text(encoding="utf-8"))
    if not scenes_config:
        raise RuntimeError(f"Scenes list is empty: {scenes_path}")

    lines = [
        line.strip()
        for line in script_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    if not lines:
        raise RuntimeError(f"Script is empty: {script_path}")

    full_text = " ".join(lines)
    voice_beats_path = video_dir / "data" / "voice_beats.json"
    voice_plan_path = video_dir / "data" / "voice_plan.json"
    plan_source = voice_beats_path if voice_beats_path.exists() else (voice_plan_path if voice_plan_path.exists() else None)
    audio_path.parent.mkdir(parents=True, exist_ok=True)

    if plan_source is not None:
        plan = json.loads(plan_source.read_text(encoding="utf-8"))
        plan_text = " ".join(str(seg["text"]).strip() for seg in plan)
        if tokenize_words(plan_text) != tokenize_words(full_text):
            raise RuntimeError(f"{plan_source.name} tokens do not match script.txt verbatim.")
        final_audio, words, raw_first_start, trim_applied = await synthesize_voice_plan(plan)
        audio_path.write_bytes(final_audio)
    else:
        raw_audio, words = await synthesize(full_text)

        raw_first_start = words[0]["start"]
        trim_target = 0.0
        if raw_first_start > MAX_FIRST_WORD_START:
            trim_target = max(0.0, raw_first_start - TARGET_FIRST_WORD_START)

        trim_applied = trim_leading_audio(raw_audio, trim_target, audio_path)

        if trim_applied > 0.0:
            for w in words:
                w["start"] = round(max(0.0, w["start"] - trim_applied), 4)
                w["end"] = round(max(w["start"], w["end"] - trim_applied), 4)

    if words[0]["start"] > MAX_FIRST_WORD_START:
        raise RuntimeError(
            f"First word starts at {words[0]['start']:.4f}s, exceeding {MAX_FIRST_WORD_START:.2f}s"
        )

    total_duration = get_audio_duration(audio_path, words[-1]["end"])
    scenes = build_scene_timings(scenes_config, words, total_duration)

    words_path.parent.mkdir(parents=True, exist_ok=True)
    words_path.write_text(json.dumps(words, indent=2) + "\n", encoding="utf-8")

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
    timing_json_path.write_text(timing_json_str, encoding="utf-8")
    timing_js_path.write_text(
        f"window.TIMING = {timing_json_str.rstrip()};\n",
        encoding="utf-8",
    )

    write_report(report_path, lines, words, scenes, total_duration, raw_first_start, trim_applied)
    print(f"Saved {audio_path}, {words_path}, {timing_json_path}, {timing_js_path}, {report_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate voiceover and timings for a video.")
    parser.add_argument("name", help="Video folder name under videos/")
    args = parser.parse_args()
    asyncio.run(run_voice(args.name))


if __name__ == "__main__":
    main()
