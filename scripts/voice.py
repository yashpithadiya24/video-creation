"""Generate snappy viral-Shorts voiceover audio, word timings, scene timings, and SFX splice slots.

Primary engine:
  Edge TTS (en-US-AndrewNeural, rate=+10%, pitch=+4Hz) in ONE continuous pass split ONLY around
  [SFX:NAME] markers, with <= 0.15s leading trim and internal pauses > 0.20s tightened to 0.12s.
  Dedicated [SFX:HUSS] markers splice shared/sfx/huss_huss.mp3 (or reserve a 1.40s slot for
  video/assets/sfx/huss_huss.wav) without ever appearing as caption words in words.json.
"""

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

# Primary snappy viral-Shorts Edge TTS defaults
EDGE_VOICE = os.environ.get("EDGE_VOICE") or os.environ.get("VOICE") or "en-US-AndrewNeural"
RATE = os.environ.get("RATE", "+10%")
PITCH = os.environ.get("PITCH", "+4Hz")

MAX_FIRST_WORD_START = 0.15
TARGET_FIRST_WORD_START = 0.04
MAX_INTERNAL_GAP_SEC = float(os.environ.get("MAX_GAP", "0.20"))
TRIMMED_INTERNAL_GAP_SEC = float(os.environ.get("KEEP_GAP", "0.12"))
COMPACT_GAPS = os.environ.get("COMPACT_GAPS", "1").lower() not in ("0", "false", "no", "off")
DEFAULT_SFX_DURATION_SEC = 1.40
SFX_MARKER_RE = re.compile(r"(\[SFX:([A-Za-z0-9_-]+)\])")
SFX_MAP = {
    "HUSS": ("huss_huss.mp3", "huss_huss.wav", 1.62),
}
DISPLAY_WORD_FIXES = {
    "mo-jang": "Mojang",
}

WPS_MIN = 2.8
WPS_MAX = 4.2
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
_STRIP_EDGE_CHARS = "\"'\u201c\u201d\u2018\u2019.,!?;:()[]{}\u2014\u2013-…"


def strip_markers(text: str) -> str:
    """Remove [SFX:...] and any bracketed tags before TTS or word counting."""
    cleaned = re.sub(r"\[[^\]]*\]", " ", text)
    return re.sub(r"\s+", " ", cleaned).strip()


def tokenize_words(text: str) -> list[str]:
    """Split text into normalized word tokens for alignment (excluding [SFX:...] markers)."""
    return re.findall(r"[A-Za-z0-9']+", strip_markers(text).lower())


def _normalize_display_word(raw_word: str) -> str:
    word = raw_word.strip(_STRIP_EDGE_CHARS)
    if not word or not re.search(r"[A-Za-z0-9]", word):
        return ""
    fixed = DISPLAY_WORD_FIXES.get(word.lower())
    return fixed if fixed is not None else word


def _skip_id3v2(data: bytes) -> int:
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


def strip_xing_info_frame(mp3_bytes: bytes) -> tuple[bytes, bool]:
    """Remove a leading Xing/Info metadata frame so players report true trimmed duration."""
    frames = parse_mp3_frames(mp3_bytes)
    if not frames:
        return mp3_bytes, False
    off0, len0, _dur0 = frames[0]
    frame0 = mp3_bytes[off0 : off0 + len0]
    if b"Xing" in frame0[4:48] or b"Info" in frame0[4:48]:
        return mp3_bytes[off0 + len0 :], True
    return mp3_bytes, False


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
    return one_frame * count, round(count * frame_dur, 4)


def _get_audio_duration(audio_path: Path, fallback_end: float) -> float:
    """Measure audio duration via ffprobe or pure-Python MP3 frame sum."""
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
                str(audio_path),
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

    frames = parse_mp3_frames(audio_path.read_bytes())
    if frames:
        return round(sum(f[2] for f in frames), 4)
    return round(fallback_end, 4)


def _slice_chunk_bounds(
    mp3_bytes: bytes,
    words: list[dict],
    *,
    lead_pad: float,
    tail_pad: float,
) -> tuple[bytes, list[dict], float, float]:
    """Losslessly trim leading/trailing dead air from an Edge TTS chunk and shift word timestamps."""
    mp3_bytes, _ = strip_xing_info_frame(mp3_bytes)
    frames = parse_mp3_frames(mp3_bytes)
    if not frames or not words:
        return mp3_bytes, words, 0.0, round(words[-1]["end"], 4) if words else 0.0

    frame_starts: list[float] = []
    acc = 0.0
    for _off, _len, dur in frames:
        frame_starts.append(acc)
        acc += dur

    want_start = max(0.0, float(words[0]["start"]) - lead_pad)
    want_end = min(acc, float(words[-1]["end"]) + tail_pad)

    first_idx = 0
    for idx, f_st in enumerate(frame_starts):
        if f_st + frames[idx][2] > want_start:
            first_idx = idx
            break

    last_idx = len(frames) - 1
    for idx in range(len(frames) - 1, -1, -1):
        if frame_starts[idx] < want_end:
            last_idx = idx
            break
    last_idx = max(first_idx, last_idx)

    trim_applied = round(frame_starts[first_idx], 4)
    byte_start = frames[first_idx][0]
    byte_end = frames[last_idx][0] + frames[last_idx][1]
    kept_bytes = mp3_bytes[byte_start:byte_end]
    kept_dur = round(sum(frames[k][2] for k in range(first_idx, last_idx + 1)), 4)

    shifted_words = []
    for w in words:
        ns = round(max(0.0, float(w["start"]) - trim_applied), 4)
        ne = round(max(ns, float(w["end"]) - trim_applied), 4)
        shifted_words.append({**w, "start": ns, "end": ne})

    return kept_bytes, shifted_words, trim_applied, kept_dur


def compact_internal_gaps(
    mp3_bytes: bytes,
    words: list[dict],
    *,
    max_gap: float = MAX_INTERNAL_GAP_SEC,
    keep_gap: float = TRIMMED_INTERNAL_GAP_SEC,
) -> tuple[bytes, list[dict], float, int]:
    """Losslessly tighten internal pauses > max_gap down to keep_gap, shifting word timestamps."""
    mp3_bytes, _ = strip_xing_info_frame(mp3_bytes)
    frames = parse_mp3_frames(mp3_bytes)
    if not frames or len(words) < 2:
        return mp3_bytes, words, 0.0, 0

    cuts: list[tuple[float, float]] = []
    for i in range(len(words) - 1):
        w_end = float(words[i]["end"])
        nxt_start = float(words[i + 1]["start"])
        if (nxt_start - w_end) > max_gap:
            half_keep = keep_gap * 0.5
            cut_s = w_end + half_keep
            cut_e = nxt_start - half_keep
            if cut_e > cut_s + 0.024:
                cuts.append((cut_s, cut_e))

    if not cuts:
        return mp3_bytes, words, 0.0, 0

    kept_chunks: list[bytes] = []
    removed_intervals: list[tuple[float, float]] = []
    t_cursor = 0.0
    cut_idx = 0
    for offset, length, dur in frames:
        f_mid = t_cursor + dur * 0.5
        while cut_idx < len(cuts) and cuts[cut_idx][1] <= t_cursor:
            cut_idx += 1
        if cut_idx < len(cuts) and cuts[cut_idx][0] <= f_mid <= cuts[cut_idx][1]:
            if removed_intervals and abs(removed_intervals[-1][1] - t_cursor) < 1e-6:
                removed_intervals[-1] = (removed_intervals[-1][0], t_cursor + dur)
            else:
                removed_intervals.append((t_cursor, t_cursor + dur))
        else:
            kept_chunks.append(mp3_bytes[offset : offset + length])
        t_cursor += dur

    total_removed = sum(e - s for s, e in removed_intervals)
    if total_removed <= 0.0 or not kept_chunks:
        return mp3_bytes, words, 0.0, 0

    def shift_time(val: float) -> float:
        delta = 0.0
        for rs, re_ in removed_intervals:
            if val >= re_:
                delta += re_ - rs
            elif val > rs:
                delta += val - rs
        return round(max(0.0, val - delta), 4)

    new_words = []
    for w in words:
        ns = shift_time(float(w["start"]))
        ne = max(ns, shift_time(float(w["end"])))
        new_words.append({**w, "start": ns, "end": ne})

    return b"".join(kept_chunks), new_words, round(total_removed, 4), len(cuts)


def split_script_by_sfx(text: str) -> list[tuple[str, str]]:
    """Split text ONLY around [SFX:NAME] markers into [('text', ...), ('sfx', 'HUSS'), ...]."""
    parts: list[tuple[str, str]] = []
    pos = 0
    for m in SFX_MARKER_RE.finditer(text):
        before = text[pos : m.start()].strip()
        if before:
            parts.append(("text", re.sub(r"\s+", " ", before)))
        parts.append(("sfx", m.group(2).upper()))
        pos = m.end()
    after = text[pos:].strip()
    if after:
        parts.append(("text", re.sub(r"\s+", " ", after)))
    return parts


def _transcode_sfx_to_match(sfx_path: Path, sample_rate: int = 24000, bitrate: str = "48k") -> tuple[bytes, float] | None:
    """Convert any dropped-in SFX MP3/WAV to match Edge TTS MPEG-2 24kHz 48k mono frames via ffmpeg."""
    if not shutil.which("ffmpeg") or not sfx_path.exists():
        return None
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        cmd = [
            "ffmpeg",
            "-y",
            "-i",
            str(sfx_path),
            "-ar",
            str(sample_rate),
            "-ac",
            "1",
            "-c:a",
            "libmp3lame",
            "-b:a",
            bitrate,
            "-write_xing",
            "0",
            str(tmp_path),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.returncode != 0 or not tmp_path.exists() or tmp_path.stat().st_size == 0:
            return None
        raw = tmp_path.read_bytes()
        clean, _ = strip_xing_info_frame(raw)
        frames = parse_mp3_frames(clean)
        if not frames:
            return None
        return clean, round(sum(f[2] for f in frames), 4)
    finally:
        tmp_path.unlink(missing_ok=True)


def _load_sfx_clip(tag: str, video_dir: Path, ref_header: bytes) -> tuple[bytes, float, str, bool, str]:
    """Return (mp3_bytes, dur_sec, asset_rel_path, spliced_in_voice, source_desc)."""
    mp3_name, wav_name, default_dur = SFX_MAP.get(
        tag, (f"{tag.lower()}.mp3", f"{tag.lower()}.wav", DEFAULT_SFX_DURATION_SEC)
    )
    shared_mp3 = ROOT / "shared" / "sfx" / mp3_name
    local_mp3 = video_dir / "video" / "assets" / "sfx" / mp3_name
    local_wav = video_dir / "video" / "assets" / "sfx" / wav_name

    # Prefer user-provided shared/sfx/<name>.mp3 (or episode local mp3)
    src_mp3 = shared_mp3 if shared_mp3.exists() else (local_mp3 if local_mp3.exists() else None)
    if src_mp3 is not None:
        transcoded = _transcode_sfx_to_match(src_mp3)
        if transcoded is not None:
            sfx_bytes, sfx_dur = transcoded
            return sfx_bytes, sfx_dur, f"assets/sfx/{mp3_name}", True, str(src_mp3.relative_to(ROOT))
        # Pure-Python fallback when ffmpeg is unavailable: splice only if sample rate matches Edge TTS (24kHz)
        raw, _ = strip_xing_info_frame(src_mp3.read_bytes())
        frames = parse_mp3_frames(raw)
        if frames and len(ref_header) >= 4:
            ref_sr_bits = (ref_header[2] >> 2) & 0x03
            ref_ver_bits = (ref_header[1] >> 3) & 0x03
            f0_hdr = raw[frames[0][0] : frames[0][0] + 4]
            if ((f0_hdr[1] >> 3) & 0x03) == ref_ver_bits and ((f0_hdr[2] >> 2) & 0x03) == ref_sr_bits:
                return raw, round(sum(f[2] for f in frames), 4), f"assets/sfx/{mp3_name}", True, str(src_mp3.relative_to(ROOT))

    # If shared/sfx/<name>.mp3 is missing (or needs ffmpeg transcode), reserve exact slot duration
    # in voice.mp3 so Track 4 SFX WAV (generated by scripts/sfx.py) aligns at the exact millisecond.
    sil_bytes, sil_dur = _make_silence_frames(ref_header, default_dur)
    note = f"reserved_slot ({local_wav.relative_to(ROOT)} on Track 4; drop {shared_mp3.relative_to(ROOT)} to bake into voice.mp3)"
    return sil_bytes, sil_dur, f"assets/sfx/{wav_name}", False, note


async def synthesize_edge(
    full_text: str,
    *,
    voice: str = EDGE_VOICE,
    rate: str = RATE,
    pitch: str = PITCH,
    volume: str = "+0%",
) -> tuple[bytes, list[dict]]:
    """Synthesize speech with WordBoundary timestamps using edge-tts."""
    import edge_tts

    for attempt in range(1, 5):
        try:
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
                    clean = _normalize_display_word(chunk["text"]) or chunk["text"]
                    words.append(
                        {
                            "id": f"w{len(words)}",
                            "text": clean,
                            "start": round(offset_sec, 4),
                            "end": round(offset_sec + duration_sec, 4),
                        }
                    )
            if not audio_chunks:
                raise RuntimeError("No audio data returned by edge-tts.")
            if not words:
                raise RuntimeError("No WordBoundary events returned by edge-tts.")
            return b"".join(audio_chunks), words
        except Exception as exc:
            if attempt == 4:
                raise
            print(f"[voice] edge-tts retry {attempt}/3: {exc}")
            await asyncio.sleep(1.5 * attempt)

    raise RuntimeError("edge-tts synthesis failed.")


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

    if len(flat_expected) == len(tts_tokens):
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
    sfx_slots: list[dict],
    total_duration: float,
) -> list[dict]:
    """Build contiguous scene start/end timings including any trailing [SFX:...] slot."""
    ranges = align_segments([scene["text"] for scene in scenes_config], words)

    raw_scenes = []
    for scene, (w_start, w_end) in zip(scenes_config, ranges):
        speech_start = words[w_start]["start"]
        speech_end = words[w_end]["end"]
        # Extend speechEnd when scene text includes an [SFX:...] marker right after its final word.
        has_sfx_marker = bool(SFX_MARKER_RE.search(scene["text"]))
        if has_sfx_marker:
            for slot in sfx_slots:
                if abs(slot["start"] - speech_end) <= 0.35 or (speech_start <= slot["start"] <= speech_end + 0.35):
                    speech_end = max(speech_end, slot["end"])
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
    sfx_slots: list[dict],
    total_duration: float,
    raw_first_start: float,
    trim_applied: float,
    gaps_trimmed_count: int,
    gaps_trimmed_sec: float,
) -> None:
    """Write pace, SFX splice slots, and timing summary to reports/voice.txt."""
    line_ranges = align_segments(lines, words)

    report_lines = [
        "=== Voice Report ===",
        "Engine: edge-tts",
        f"Voice: {EDGE_VOICE}",
        f"Rate: {RATE}",
        f"Pitch: {PITCH}",
        f"Total length: {total_duration:.4f}s",
        f"Raw first word start: {raw_first_start:.4f}s",
        f"Lead trim applied: {trim_applied:.4f}s",
        f"Internal gaps tightened (enabled={COMPACT_GAPS}, > {MAX_INTERNAL_GAP_SEC:.2f}s -> {TRIMMED_INTERNAL_GAP_SEC:.2f}s): {gaps_trimmed_count} (-{gaps_trimmed_sec:.4f}s)",
        f"Final first word start: {words[0]['start']:.4f}s (limit <= {MAX_FIRST_WORD_START:.2f}s)",
        f"Total words (excluding [SFX]): {len(words)}",
        f"SFX splice slots: {len(sfx_slots)}",
        "",
        "=== Line Pace ===",
    ]

    for idx, (line_text, (w_start, w_end)) in enumerate(zip(lines, line_ranges), start=1):
        word_count = len(tokenize_words(line_text))
        t_start = words[w_start]["start"]
        t_end = words[w_end]["end"]
        spoken_dur = max(0.01, t_end - t_start)
        wps = word_count / spoken_dur
        report_lines.append(
            f"Line {idx}: {wps:.2f} wps | {word_count} words | {t_start:.2f}s-{t_end:.2f}s ({spoken_dur:.2f}s)"
        )

    if sfx_slots:
        report_lines.extend(["", "=== SFX Splice Slots (not in words.json) ==="])
        for slot in sfx_slots:
            report_lines.append(
                f"{slot['id']} [{slot['tag']}]: {slot['start']:.4f}s -> {slot['end']:.4f}s "
                f"(dur {slot['duration']:.4f}s, spliced={slot['splicedInVoice']}, src={slot['source']})"
            )

    report_lines.extend(["", "=== Scenes ==="])
    for sc in scenes:
        report_lines.append(
            f"{sc['id']} ({sc['title']}): {sc['start']:.4f}s -> {sc['end']:.4f}s "
            f"(duration {sc['duration']:.4f}s, speech {sc['speechStart']:.4f}s-{sc['speechEnd']:.4f}s)"
        )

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
    parts = split_script_by_sfx(full_text)
    print(
        f"[voice] Edge TTS single-pass mode (voice={EDGE_VOICE}, rate={RATE}, pitch={PITCH}, "
        f"chunks={sum(1 for k, _ in parts if k == 'text')}, sfx_markers={sum(1 for k, _ in parts if k == 'sfx')})"
    )

    stitched_chunks: list[bytes] = []
    all_words: list[dict] = []
    sfx_slots: list[dict] = []
    cursor = 0.0
    raw_first_start = 0.0
    trim_applied = 0.0
    gaps_trimmed_count = 0
    gaps_trimmed_sec = 0.0
    ref_header = b"\xff\xf3\x64\xc4"  # MPEG-2 Layer III, 24kHz, 48kbps, mono fallback

    text_idx = 0
    sfx_counts: dict[str, int] = {}
    for kind, val in parts:
        if kind == "text":
            raw_bytes, seg_words = await synthesize_edge(val, voice=EDGE_VOICE, rate=RATE, pitch=PITCH)
            if text_idx == 0:
                raw_first_start = seg_words[0]["start"]
            lead_pad = TARGET_FIRST_WORD_START if text_idx == 0 else 0.02
            tail_pad = 0.05
            kept_bytes, seg_words, chunk_trim, kept_dur = _slice_chunk_bounds(
                raw_bytes, seg_words, lead_pad=lead_pad, tail_pad=tail_pad
            )
            if text_idx == 0:
                trim_applied = chunk_trim

            # Tighten any internal pauses > MAX_INTERNAL_GAP_SEC down to TRIMMED_INTERNAL_GAP_SEC
            if COMPACT_GAPS:
                kept_bytes, seg_words, rm_sec, rm_cnt = compact_internal_gaps(
                    kept_bytes,
                    seg_words,
                    max_gap=MAX_INTERNAL_GAP_SEC,
                    keep_gap=TRIMMED_INTERNAL_GAP_SEC,
                )
            else:
                rm_sec, rm_cnt = 0.0, 0
            if rm_sec > 0.0:
                gaps_trimmed_count += rm_cnt
                gaps_trimmed_sec = round(gaps_trimmed_sec + rm_sec, 4)
                frames = parse_mp3_frames(kept_bytes)
                kept_dur = round(sum(f[2] for f in frames), 4)

            frames = parse_mp3_frames(kept_bytes)
            if frames:
                ref_header = kept_bytes[frames[-1][0] : frames[-1][0] + 4]

            for w in seg_words:
                all_words.append(
                    {
                        "id": f"w{len(all_words)}",
                        "text": w["text"],
                        "start": round(cursor + w["start"], 4),
                        "end": round(cursor + w["end"], 4),
                    }
                )
            stitched_chunks.append(kept_bytes)
            cursor = round(cursor + kept_dur, 4)
            text_idx += 1
        else:
            tag = val
            sfx_counts[tag] = sfx_counts.get(tag, 0) + 1
            sfx_bytes, sfx_dur, asset_rel, spliced, source_desc = _load_sfx_clip(tag, video_dir, ref_header)
            slot_start = round(cursor, 4)
            slot_end = round(cursor + sfx_dur, 4)
            sfx_slots.append(
                {
                    "id": f"sfx_{tag.lower()}_{sfx_counts[tag]}",
                    "tag": tag,
                    "file": asset_rel,
                    "start": slot_start,
                    "end": slot_end,
                    "duration": round(sfx_dur, 4),
                    "splicedInVoice": spliced,
                    "source": source_desc,
                }
            )
            stitched_chunks.append(sfx_bytes)
            cursor = slot_end
            if not spliced:
                print(f"[voice] SFX slot [{tag}] reserved ({sfx_dur:.2f}s): {source_desc}")

    if not all_words:
        raise RuntimeError("No spoken words generated by edge-tts.")
    if all_words[0]["start"] > MAX_FIRST_WORD_START:
        raise RuntimeError(
            f"First word starts at {all_words[0]['start']:.4f}s, exceeding {MAX_FIRST_WORD_START:.2f}s"
        )

    audio_path.parent.mkdir(parents=True, exist_ok=True)
    audio_path.write_bytes(b"".join(stitched_chunks))

    total_duration = _get_audio_duration(audio_path, cursor)
    scenes = build_scene_timings(scenes_config, all_words, sfx_slots, total_duration)

    words_path.parent.mkdir(parents=True, exist_ok=True)
    words_path.write_text(json.dumps(all_words, indent=2) + "\n", encoding="utf-8")

    timing_data = {
        "engine": "edge-tts",
        "voice": EDGE_VOICE,
        "rate": RATE,
        "pitch": PITCH,
        "fps": FPS,
        "totalDuration": total_duration,
        "firstWordStart": all_words[0]["start"],
        "trimApplied": round(trim_applied, 4),
        "gapsTrimmedCount": gaps_trimmed_count,
        "gapsTrimmedSec": gaps_trimmed_sec,
        "sfxSlots": sfx_slots,
        "scenes": scenes,
    }

    timing_json_str = json.dumps(timing_data, indent=2) + "\n"
    timing_json_path.write_text(timing_json_str, encoding="utf-8")
    timing_js_path.write_text(
        f"window.TIMING = {timing_json_str.rstrip()};\n",
        encoding="utf-8",
    )

    write_report(
        report_path,
        lines,
        all_words,
        scenes,
        sfx_slots,
        total_duration,
        raw_first_start,
        trim_applied,
        gaps_trimmed_count,
        gaps_trimmed_sec,
    )
    print(f"Saved {audio_path}, {words_path}, {timing_json_path}, {timing_js_path}, {report_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate snappy Edge TTS voiceover with [SFX:...] splicing.")
    parser.add_argument("name", help="Video folder name under videos/")
    args = parser.parse_args()
    asyncio.run(run_voice(args.name))


if __name__ == "__main__":
    main()
