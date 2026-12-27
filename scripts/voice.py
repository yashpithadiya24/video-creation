"""Generate voiceover audio, word timings, scene timings, and pace report for a named video.

Primary engine (when ELEVENLABS_API_KEY is set):
  ElevenLabs single-take /v1/text-to-speech/{voice_id}/with-timestamps (eleven_v3 / eleven_v4)
  with inline [audio tags] stripped cleanly from words.json and timing.json.
Fallback engine (when ELEVENLABS_API_KEY is unset):
  Local edge-tts (data/voice_beats.json -> data/voice_plan.json -> script.txt).
"""

import argparse
import asyncio
import base64
import difflib
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

# Edge TTS fallback defaults
VOICE = os.environ.get("VOICE", "en-US-AndrewNeural")
RATE = os.environ.get("RATE", "+6%")

# ElevenLabs primary defaults (youthful, energetic male storytelling voice: Liam)
ELEVENLABS_BASE_URL = os.environ.get("ELEVENLABS_BASE_URL", "https://api.elevenlabs.io").rstrip("/")
DEFAULT_ELEVEN_VOICE_ID = "TX3LPaxmHKxFdv7VOQHJ"
DEFAULT_ELEVEN_MODEL_ID = "eleven_v3"
DEFAULT_ELEVEN_SPEED = 1.16
DEFAULT_ELEVEN_STABILITY = 0.60
DEFAULT_ELEVEN_SIMILARITY = 0.75
DEFAULT_ELEVEN_STYLE = 0.15
MAX_INTERNAL_GAP_SEC = 0.30
TRIMMED_INTERNAL_GAP_SEC = 0.22
TARGET_MAX_DURATION_SEC = 43.0

MAX_FIRST_WORD_START_EDGE = 0.25
MAX_FIRST_WORD_START_ELEVEN = 0.18
TARGET_FIRST_WORD_START = 0.05
WPS_MIN = 2.5
WPS_MAX = 3.1
FPS = 30
TICKS_PER_SECOND = 10_000_000.0

ROOT = Path(__file__).resolve().parent.parent


def load_dotenv(env_path: Path) -> None:
    """Safely load KEY=value (or KEY = value) entries from .env without echoing secrets."""
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export "):].strip()
        if "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if not key or not re.match(r"^[A-Za-z_][A-Za-z0-9_]*$", key):
            continue
        if len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"'):
            val = val[1:-1]
        if key not in os.environ or not os.environ[key].strip():
            os.environ[key] = val

_BITRATES_MPEG1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
_BITRATES_MPEG2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
_SAMPLE_RATES = {
    3: [44100, 48000, 32000, 0],  # MPEG 1
    2: [22050, 24000, 16000, 0],  # MPEG 2
    0: [11025, 12000, 8000, 0],   # MPEG 2.5
}

_STRIP_EDGE_CHARS = "\"'\u201c\u201d\u2018\u2019.,!?;:()[]{}\u2014\u2013-…"
_DISPLAY_WORD_FIXES = {
    "mo-jang": "Mojang",
}


def strip_audio_tags(text: str) -> str:
    """Remove bracketed ElevenLabs [audio tags] while collapsing extra spaces."""
    cleaned = re.sub(r"\[[^\]]*\]", " ", text)
    return re.sub(r"\s+", " ", cleaned).strip()


def tokenize_words(text: str) -> list[str]:
    """Split text into normalized word tokens for alignment."""
    return re.findall(r"[A-Za-z0-9']+", strip_audio_tags(text).lower())


def _normalize_display_word(raw_word: str) -> str:
    """Clean edge punctuation and apply pronunciation-to-caption display fixes."""
    word = raw_word.strip(_STRIP_EDGE_CHARS)
    if not word:
        return ""
    if not re.search(r"[A-Za-z0-9]", word):
        return ""
    fixed = _DISPLAY_WORD_FIXES.get(word.lower())
    return fixed if fixed is not None else word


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


def trim_leading_audio(raw_bytes: bytes, target_trim: float, out_path: Path, *, lossless_frames: bool = False) -> float:
    """Trim up to target_trim seconds from start of MP3 and return actual shift."""
    if target_trim <= 0.0:
        out_path.write_bytes(raw_bytes)
        return 0.0

    # Frame-exact MP3 slicing avoids re-encoding loss on ElevenLabs 128k output.
    if lossless_frames or not shutil.which("ffmpeg"):
        frames = parse_mp3_frames(raw_bytes)
        if not frames:
            out_path.write_bytes(raw_bytes)
            return 0.0

        trimmed = 0.0
        cut_offset = frames[0][0]
        for offset, length, duration in frames:
            if trimmed + duration <= target_trim + 1e-6:
                trimmed += duration
                cut_offset = offset + length
            else:
                break

        if cut_offset < len(raw_bytes):
            out_path.write_bytes(raw_bytes[cut_offset:])
            return round(trimmed, 4)

        out_path.write_bytes(raw_bytes)
        return 0.0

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
            "128k",
            str(out_path),
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if result.returncode == 0 and out_path.exists() and out_path.stat().st_size > 0:
            return round(target_trim, 4)
    finally:
        tmp_path.unlink(missing_ok=True)

    out_path.write_bytes(raw_bytes)
    return 0.0


def elevenlabs_alignment_to_words(alignment: dict) -> list[dict]:
    """Convert ElevenLabs character-level alignment into word timestamps, stripping [audio tags]."""
    chars = alignment.get("characters") or []
    starts = alignment.get("character_start_times_seconds") or []
    ends = alignment.get("character_end_times_seconds") or []
    n = min(len(chars), len(starts), len(ends))

    words: list[dict] = []
    bracket_depth = 0
    buf_chars: list[str] = []
    buf_starts: list[float] = []
    buf_ends: list[float] = []

    def flush() -> None:
        if not buf_chars:
            return
        # Trim edge punctuation while keeping timestamps tied to the actual word characters.
        lo = 0
        hi = len(buf_chars) - 1
        while lo <= hi and buf_chars[lo] in _STRIP_EDGE_CHARS:
            lo += 1
        while hi >= lo and buf_chars[hi] in _STRIP_EDGE_CHARS:
            hi -= 1
        if lo <= hi:
            raw_word = "".join(buf_chars[lo : hi + 1])
            clean_word = _normalize_display_word(raw_word)
            if clean_word:
                w_start = round(float(buf_starts[lo]), 4)
                w_end = round(max(w_start, float(buf_ends[hi])), 4)
                words.append(
                    {
                        "id": f"w{len(words)}",
                        "text": clean_word,
                        "start": w_start,
                        "end": w_end,
                    }
                )
        buf_chars.clear()
        buf_starts.clear()
        buf_ends.clear()

    for i in range(n):
        ch = str(chars[i])
        if ch == "[":
            flush()
            bracket_depth += 1
            continue
        if ch == "]":
            if bracket_depth > 0:
                bracket_depth -= 1
            continue
        if bracket_depth > 0:
            continue

        if ch.isspace() or ch in ("\u2014", "\u2013"):
            flush()
            continue

        buf_chars.append(ch)
        buf_starts.append(float(starts[i]))
        buf_ends.append(float(ends[i]))

    flush()
    return words


def prepare_elevenlabs_single_paragraph(text: str) -> str:
    """Collapse newlines to single spaces and strip ellipses to avoid theatrical pauses."""
    single = text.replace("...", " ").replace("\u2026", " ")
    return re.sub(r"\s+", " ", single).strip()


def _http_post_json(url: str, payload: dict, api_key: str, timeout: int = 120) -> tuple[bytes, dict[str, str]]:
    """POST JSON with ElevenLabs xi-api-key header (never logs the key)."""
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        method="POST",
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "application/json, audio/mpeg",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        hdrs = {k.lower(): v for k, v in resp.headers.items()}
        return resp.read(), hdrs


def fetch_elevenlabs_subscription(api_key: str) -> dict | None:
    """Fetch character quota stats via GET /v1/user/subscription (graceful on missing scope)."""
    url = f"{ELEVENLABS_BASE_URL}/v1/user/subscription"
    req = urllib.request.Request(
        url,
        method="GET",
        headers={"xi-api-key": api_key, "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            used = int(data.get("character_count", 0))
            limit = int(data.get("character_limit", 0))
            return {
                "tier": data.get("tier", "unknown"),
                "characterCount": used,
                "characterLimit": limit,
                "remaining": max(0, limit - used),
            }
    except Exception:
        return None


def strip_xing_info_frame(mp3_bytes: bytes) -> tuple[bytes, bool]:
    """Remove a leading Xing/Info VBR/CBR header frame so players read exact trimmed duration."""
    frames = parse_mp3_frames(mp3_bytes)
    if not frames:
        return mp3_bytes, False
    off0, len0, _dur0 = frames[0]
    frame0 = mp3_bytes[off0 : off0 + len0]
    # Xing/Info tag lives immediately after the 4-byte MPEG header + side info (within bytes 4..48).
    if b"Xing" in frame0[4:48] or b"Info" in frame0[4:48]:
        return mp3_bytes[off0 + len0 :], True
    return mp3_bytes, False


def compact_internal_gaps(
    mp3_bytes: bytes,
    words: list[dict],
    *,
    max_gap: float = MAX_INTERNAL_GAP_SEC,
    keep_gap: float = TRIMMED_INTERNAL_GAP_SEC,
    protected_indices: set[int] | None = None,
) -> tuple[bytes, list[dict], float, int]:
    """Losslessly cut excess MP3 frames inside internal gaps > max_gap and shift word timings."""
    mp3_bytes, _stripped_info = strip_xing_info_frame(mp3_bytes)
    frames = parse_mp3_frames(mp3_bytes)
    if not frames or len(words) < 2:
        return mp3_bytes, words, 0.0, 0

    protected = protected_indices or set()
    # Collect cuts as (cut_start_sec, cut_end_sec) inside gaps exceeding max_gap
    cuts: list[tuple[float, float]] = []
    for i in range(len(words) - 1):
        if i in protected:
            continue
        w_end = float(words[i]["end"])
        nxt_start = float(words[i + 1]["start"])
        gap = nxt_start - w_end
        if gap > max_gap:
            half_keep = keep_gap * 0.5
            cut_s = w_end + half_keep
            cut_e = nxt_start - half_keep
            if cut_e > cut_s + 0.03:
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


def synthesize_elevenlabs_with_timestamps(text: str) -> tuple[bytes, list[dict], dict]:
    """Generate a single expressive take via ElevenLabs /with-timestamps API."""
    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("ELEVENLABS_API_KEY is not set.")

    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", DEFAULT_ELEVEN_VOICE_ID).strip() or DEFAULT_ELEVEN_VOICE_ID
    model_id = os.environ.get("ELEVENLABS_MODEL_ID", DEFAULT_ELEVEN_MODEL_ID).strip() or DEFAULT_ELEVEN_MODEL_ID
    speed = float(os.environ.get("ELEVENLABS_SPEED", str(DEFAULT_ELEVEN_SPEED)))
    stability = float(os.environ.get("ELEVENLABS_STABILITY", str(DEFAULT_ELEVEN_STABILITY)))
    similarity = float(os.environ.get("ELEVENLABS_SIMILARITY_BOOST", str(DEFAULT_ELEVEN_SIMILARITY)))
    style = float(os.environ.get("ELEVENLABS_STYLE", str(DEFAULT_ELEVEN_STYLE)))
    output_format = os.environ.get("ELEVENLABS_OUTPUT_FORMAT", "mp3_44100_128").strip() or "mp3_44100_128"

    query = urllib.parse.urlencode({"output_format": output_format})
    url = f"{ELEVENLABS_BASE_URL}/v1/text-to-speech/{urllib.parse.quote(voice_id)}/with-timestamps?{query}"

    settings_candidates = [
        {
            "stability": stability,
            "similarity_boost": similarity,
            "style": style,
            "use_speaker_boost": True,
            "speed": speed,
        },
        {
            "stability": stability,
            "similarity_boost": similarity,
            "speed": speed,
        },
        {
            # Fallback to discrete "Natural" preset (0.5) if model rejects 0.60
            "stability": 0.5,
            "similarity_boost": similarity,
            "speed": speed,
        },
        {
            "stability": 0.5,
            "similarity_boost": similarity,
        },
    ]

    prepared_text = prepare_elevenlabs_single_paragraph(text)
    last_err: Exception | None = None
    for settings in settings_candidates:
        payload = {
            "text": prepared_text,
            "model_id": model_id,
            "voice_settings": settings,
        }
        for attempt in range(1, 4):
            try:
                raw_resp, resp_headers = _http_post_json(url, payload, api_key)
                parsed = json.loads(raw_resp.decode("utf-8"))
                audio_b64 = parsed.get("audio_base64")
                if not audio_b64:
                    raise RuntimeError("ElevenLabs response missing audio_base64.")
                audio_bytes = base64.b64decode(audio_b64)
                audio_bytes, _stripped = strip_xing_info_frame(audio_bytes)
                # Prefer raw alignment so bracketed [audio tags] are stripped deterministically.
                alignment = parsed.get("alignment") or parsed.get("normalized_alignment")
                if not alignment:
                    raise RuntimeError("ElevenLabs response missing alignment data.")
                words = elevenlabs_alignment_to_words(alignment)
                if not words:
                    raise RuntimeError("No spoken words extracted from ElevenLabs alignment.")
                meta = {
                    "engine": "elevenlabs",
                    "voice": voice_id,
                    "modelId": model_id,
                    "rate": f"speed={settings.get('speed', 1.0):.2f}",
                    "stability": settings.get("stability"),
                    "style": settings.get("style"),
                    "charCost": resp_headers.get("character-cost") or resp_headers.get("x-character-count"),
                    "requestId": resp_headers.get("request-id"),
                    "inputChars": len(prepared_text),
                    "spokenCharsNoTags": len(strip_audio_tags(prepared_text)),
                }
                return audio_bytes, words, meta
            except urllib.error.HTTPError as exc:
                err_body = exc.read().decode("utf-8", errors="replace")[:400]
                last_err = RuntimeError(f"ElevenLabs HTTP {exc.code}: {err_body}")
                if exc.code == 400 and settings is not settings_candidates[-1]:
                    print(f"[voice] ElevenLabs HTTP 400 with voice_settings keys {list(settings.keys())}; retrying minimal settings...")
                    break
                if exc.code in (429, 500, 502, 503, 504) and attempt < 3:
                    wait_s = 2.0 * attempt
                    print(f"[voice] ElevenLabs HTTP {exc.code}; retry {attempt}/2 in {wait_s:.1f}s...")
                    time.sleep(wait_s)
                    continue
                raise last_err from exc
            except Exception as exc:
                last_err = exc
                if attempt < 3:
                    wait_s = 1.5 * attempt
                    print(f"[voice] ElevenLabs retry {attempt}/2: {exc}")
                    time.sleep(wait_s)
                    continue
                raise

    if last_err:
        raise last_err
    raise RuntimeError("ElevenLabs synthesis failed unexpectedly.")


def generate_elevenlabs_huss_sfx(out_paths: list[Path], duration_seconds: float = 0.8) -> None:
    """Generate a rapid boxing-exhale 'huss huss huss' panting SFX via ElevenLabs Sound Effects API."""
    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("ELEVENLABS_API_KEY is required to generate sfx_huss_pant.mp3.")

    url = f"{ELEVENLABS_BASE_URL}/v1/sound-generation"
    payload: dict = {
        "text": "Rapid sharp rhythmic boxing exhale panting sounds, huss huss huss, dry close-mic male breath bursts, no music",
        "duration_seconds": duration_seconds,
        "prompt_influence": 0.65,
    }
    sfx_model = os.environ.get("ELEVENLABS_SFX_MODEL_ID", "").strip()
    if sfx_model:
        payload["model_id"] = sfx_model

    audio_bytes, _hdrs = _http_post_json(url, payload, api_key, timeout=90)
    for path in out_paths:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(audio_bytes)
        print(f"Saved SFX {path} ({len(audio_bytes)} bytes)")


def find_huss_windows(words: list[dict], target_slot_duration: float = 0.8) -> list[dict]:
    """Locate consecutive 'huss' panting bursts for optional sfx_huss_pant.mp3 replacement."""
    windows: list[dict] = []
    i = 0
    while i < len(words):
        norm = re.sub(r"[^a-z]+", "", words[i]["text"].lower())
        if norm != "huss":
            i += 1
            continue
        j = i
        while j + 1 < len(words):
            nxt_norm = re.sub(r"[^a-z]+", "", words[j + 1]["text"].lower())
            if nxt_norm == "huss" and (words[j + 1]["start"] - words[j]["end"]) <= 0.55:
                j += 1
            else:
                break
        if j > i:
            w_start = round(float(words[i]["start"]), 4)
            w_end = round(float(words[j]["end"]), 4)
            dur = round(max(target_slot_duration, w_end - w_start), 4)
            windows.append(
                {
                    "id": f"sfx_huss_pant_{len(windows) + 1}",
                    "file": "assets/sfx/sfx_huss_pant.mp3",
                    "wordStartIndex": i,
                    "wordEndIndex": j,
                    "start": w_start,
                    "end": w_end,
                    "duration": dur,
                }
            )
        i = j + 1
    return windows


def splice_huss_sfx_into_voice(voice_path: Path, sfx_path: Path, windows: list[dict]) -> bool:
    """Mute spoken 'HUSS' windows inside voice.mp3 and overlay sfx_huss_pant.mp3 via ffmpeg."""
    if not windows or not sfx_path.exists() or not shutil.which("ffmpeg"):
        return False

    mute_expr = "+".join(f"between(t,{w['start']:.4f},{w['end']:.4f})" for w in windows)
    filter_parts = [f"[0:a]volume=0:enable='{mute_expr}'[vo]"]
    mix_inputs = ["[vo]"]
    cmd = ["ffmpeg", "-y", "-i", str(voice_path)]

    for idx, w in enumerate(windows, start=1):
        cmd.extend(["-i", str(sfx_path)])
        delay_ms = max(0, int(round(w["start"] * 1000)))
        filter_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},volume=1.0[h{idx}]")
        mix_inputs.append(f"[h{idx}]")

    filter_parts.append(
        f"{''.join(mix_inputs)}amix=inputs={len(mix_inputs)}:duration=first:dropout_transition=0:normalize=0[out]"
    )

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        cmd.extend(
            [
                "-filter_complex",
                ";".join(filter_parts),
                "-map",
                "[out]",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "128k",
                str(tmp_path),
            ]
        )
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.returncode == 0 and tmp_path.exists() and tmp_path.stat().st_size > 0:
            shutil.move(str(tmp_path), str(voice_path))
            print(f"[voice] Replaced {len(windows)} HUSS burst(s) with {sfx_path.name}")
            return True
        print(f"[voice] WARNING: failed to splice {sfx_path.name}: {res.stderr[-300:]}")
        return False
    finally:
        tmp_path.unlink(missing_ok=True)


async def synthesize_edge(
    full_text: str,
    *,
    voice: str = VOICE,
    rate: str = RATE,
    pitch: str = "+0Hz",
    volume: str = "+0%",
) -> tuple[bytes, list[dict]]:
    """Synthesize speech with WordBoundary timestamps using edge-tts (fallback)."""
    import edge_tts  # Lazy import so ElevenLabs-only setups don't need edge-tts installed.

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
    """Synthesize expressive per-beat edge-tts segments and stitch exact MP3 frames."""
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
                seg_bytes, seg_words = await synthesize_edge(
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
            raise RuntimeError(f"Failed to parse MP3 frames for voice plan segment {idx}: {seg_text!r}")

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
                    "text": _normalize_display_word(w["text"]) or w["text"],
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
    meta: dict,
    max_first_word: float,
    sfx_slots: list[dict],
    huss_replaced: bool,
) -> None:
    """Write pace, audio engine, SFX slots, and timing summary to reports/voice.txt."""
    line_ranges = align_segments(lines, words)

    report_lines = [
        "=== Voice Report ===",
        f"Engine: {meta.get('engine', 'edge-tts')}",
        f"Voice: {meta.get('voice', VOICE)}",
        f"Model: {meta.get('modelId', 'edge-tts')}",
        f"Rate: {meta.get('rate', RATE)}",
        f"Stability: {meta.get('stability', 'default')}",
        f"Style: {meta.get('style', 'n/a')}",
        f"Total length: {total_duration:.4f}s",
        f"Raw first word start: {raw_first_start:.4f}s",
        f"Trim applied: {trim_applied:.4f}s",
        f"Internal gaps trimmed: {meta.get('gapsTrimmedCount', 0)} ({meta.get('gapsTrimmedSec', 0.0):.4f}s)",
        f"Final first word start: {words[0]['start']:.4f}s (limit <= {max_first_word:.2f}s)",
        f"Total words: {len(words)}",
        f"HUSS SFX slots: {len(sfx_slots)} (replaced={huss_replaced})",
        f"API input chars: {meta.get('inputChars', 'n/a')} | char-cost header: {meta.get('charCost', 'n/a')}",
        f"Request ID: {meta.get('requestId', 'n/a')}",
        "",
        "=== Line Pace (target 2.5 to 3.1 words/sec) ===",
    ]
    sub_after = meta.get("subscriptionAfter")
    sub_before = meta.get("subscriptionBefore")
    if sub_after:
        delta = (
            sub_after["characterCount"] - sub_before["characterCount"]
            if sub_before
            else "n/a"
        )
        report_lines.insert(
            15,
            f"Credits used (subscription delta): {delta} | account: {sub_after['characterCount']}/{sub_after['characterLimit']} (remaining {sub_after['remaining']}, tier={sub_after['tier']})",
        )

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

    if sfx_slots:
        report_lines.extend(["", "=== Optional SFX Slots ==="])
        for slot in sfx_slots:
            report_lines.append(
                f"{slot['id']} ({slot['file']}): {slot['start']:.4f}s -> {slot['end']:.4f}s (slot {slot['duration']:.4f}s)"
            )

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


async def run_voice(
    video_name: str,
    *,
    generate_huss_sfx: bool = False,
    replace_huss: bool = False,
) -> None:
    load_dotenv(ROOT / ".env")
    video_dir = ROOT / "videos" / video_name
    script_path = video_dir / "script.txt"
    voice_tagged_path = video_dir / "data" / "voice_tagged.txt"
    scenes_path = video_dir / "data" / "scenes.json"
    audio_path = video_dir / "video" / "assets" / "voice.mp3"
    local_huss_sfx = video_dir / "video" / "assets" / "sfx" / "sfx_huss_pant.mp3"
    shared_huss_sfx = ROOT / "shared" / "sfx" / "huss_pant.mp3"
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
    audio_path.parent.mkdir(parents=True, exist_ok=True)
    use_eleven = bool(os.environ.get("ELEVENLABS_API_KEY", "").strip())

    if use_eleven:
        api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
        sub_before = fetch_elevenlabs_subscription(api_key)
        tagged_text = (
            voice_tagged_path.read_text(encoding="utf-8").strip()
            if voice_tagged_path.exists()
            else full_text
        )
        print(
            f"[voice] Using ElevenLabs single-take API "
            f"(model={os.environ.get('ELEVENLABS_MODEL_ID', DEFAULT_ELEVEN_MODEL_ID)}, "
            f"voice={os.environ.get('ELEVENLABS_VOICE_ID', DEFAULT_ELEVEN_VOICE_ID)}, "
            f"stability={os.environ.get('ELEVENLABS_STABILITY', DEFAULT_ELEVEN_STABILITY)}, "
            f"style={os.environ.get('ELEVENLABS_STYLE', DEFAULT_ELEVEN_STYLE)}, "
            f"speed={os.environ.get('ELEVENLABS_SPEED', DEFAULT_ELEVEN_SPEED)})"
        )
        raw_audio, words, meta = synthesize_elevenlabs_with_timestamps(tagged_text)
        meta["subscriptionBefore"] = sub_before
        meta["subscriptionAfter"] = fetch_elevenlabs_subscription(api_key)
        max_first_word = MAX_FIRST_WORD_START_ELEVEN
        raw_first_start = words[0]["start"]
        trim_target = max(0.0, raw_first_start - TARGET_FIRST_WORD_START) if raw_first_start > max_first_word else 0.0
        trim_applied = trim_leading_audio(raw_audio, trim_target, audio_path, lossless_frames=True)

        if trim_applied > 0.0:
            for w in words:
                w["start"] = round(max(0.0, w["start"] - trim_applied), 4)
                w["end"] = round(max(w["start"], w["end"] - trim_applied), 4)

        # Internal gap safety net: if duration > 43s or any internal pause > 0.30s, compact excess dead air.
        cur_dur = get_audio_duration(audio_path, words[-1]["end"])
        protected_gap_idx: set[int] = set()
        for slot in find_huss_windows(words, target_slot_duration=0.8):
            for k in range(slot["wordStartIndex"], slot["wordEndIndex"]):
                protected_gap_idx.add(k)
        has_long_gap = any(
            (i not in protected_gap_idx) and (words[i + 1]["start"] - words[i]["end"] > MAX_INTERNAL_GAP_SEC)
            for i in range(len(words) - 1)
        )
        if cur_dur > TARGET_MAX_DURATION_SEC or has_long_gap:
            compacted, words, removed_sec, gap_count = compact_internal_gaps(
                audio_path.read_bytes(),
                words,
                max_gap=MAX_INTERNAL_GAP_SEC,
                keep_gap=TRIMMED_INTERNAL_GAP_SEC,
                protected_indices=protected_gap_idx,
            )
            if removed_sec > 0.0:
                audio_path.write_bytes(compacted)
                meta["gapsTrimmedCount"] = gap_count
                meta["gapsTrimmedSec"] = removed_sec
                print(f"[voice] Compacted {gap_count} internal gap(s) > {MAX_INTERNAL_GAP_SEC:.2f}s (-{removed_sec:.3f}s)")
    else:
        print("[voice] ELEVENLABS_API_KEY not set; falling back to local edge-tts.")
        voice_beats_path = video_dir / "data" / "voice_beats.json"
        voice_plan_path = video_dir / "data" / "voice_plan.json"
        plan_source = (
            voice_beats_path
            if voice_beats_path.exists()
            else (voice_plan_path if voice_plan_path.exists() else None)
        )
        max_first_word = MAX_FIRST_WORD_START_EDGE
        meta = {"engine": "edge-tts", "voice": VOICE, "modelId": "edge-tts", "rate": RATE}

        if plan_source is not None:
            plan = json.loads(plan_source.read_text(encoding="utf-8"))
            plan_text = " ".join(str(seg["text"]).strip() for seg in plan)
            if tokenize_words(plan_text) != tokenize_words(full_text):
                raise RuntimeError(f"{plan_source.name} tokens do not match script.txt verbatim.")
            final_audio, words, raw_first_start, trim_applied = await synthesize_voice_plan(plan)
            audio_path.write_bytes(final_audio)
        else:
            raw_audio, words = await synthesize_edge(full_text)
            raw_first_start = words[0]["start"]
            trim_target = (
                max(0.0, raw_first_start - TARGET_FIRST_WORD_START)
                if raw_first_start > max_first_word
                else 0.0
            )
            trim_applied = trim_leading_audio(raw_audio, trim_target, audio_path)
            if trim_applied > 0.0:
                for w in words:
                    w["start"] = round(max(0.0, w["start"] - trim_applied), 4)
                    w["end"] = round(max(w["start"], w["end"] - trim_applied), 4)

    if words[0]["start"] > max_first_word:
        raise RuntimeError(
            f"First word starts at {words[0]['start']:.4f}s, exceeding {max_first_word:.2f}s"
        )

    sfx_slots = find_huss_windows(words, target_slot_duration=0.8)
    if generate_huss_sfx and sfx_slots:
        generate_elevenlabs_huss_sfx([shared_huss_sfx, local_huss_sfx], duration_seconds=0.8)
    elif shared_huss_sfx.exists() and not local_huss_sfx.exists() and sfx_slots:
        local_huss_sfx.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(shared_huss_sfx, local_huss_sfx)

    huss_replaced = False
    want_replace = replace_huss or os.environ.get("REPLACE_HUSS_WITH_SFX", "").strip() in ("1", "true", "yes")
    if want_replace and sfx_slots:
        src_sfx = local_huss_sfx if local_huss_sfx.exists() else shared_huss_sfx
        if src_sfx.exists():
            huss_replaced = splice_huss_sfx_into_voice(audio_path, src_sfx, sfx_slots)
        else:
            print(f"[voice] WARNING: {src_sfx} not found; leaving TTS HUSS audio unchanged.")

    total_duration = get_audio_duration(audio_path, words[-1]["end"])
    scenes = build_scene_timings(scenes_config, words, total_duration)

    words_path.parent.mkdir(parents=True, exist_ok=True)
    words_path.write_text(json.dumps(words, indent=2) + "\n", encoding="utf-8")

    timing_data = {
        "engine": meta.get("engine"),
        "voice": meta.get("voice"),
        "modelId": meta.get("modelId"),
        "rate": meta.get("rate"),
        "fps": FPS,
        "totalDuration": total_duration,
        "firstWordStart": words[0]["start"],
        "trimApplied": round(trim_applied, 4),
        "sfxSlots": sfx_slots,
        "hussReplaced": huss_replaced,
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
        words,
        scenes,
        total_duration,
        raw_first_start,
        trim_applied,
        meta,
        max_first_word,
        sfx_slots,
        huss_replaced,
    )
    print(f"Saved {audio_path}, {words_path}, {timing_json_path}, {timing_js_path}, {report_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate voiceover and timings for a video.")
    parser.add_argument("name", help="Video folder name under videos/")
    parser.add_argument(
        "--generate-huss-sfx",
        action="store_true",
        help="Generate shared/sfx/huss_pant.mp3 (0.8s) via ElevenLabs Sound Effects API.",
    )
    parser.add_argument(
        "--replace-huss",
        action="store_true",
        help="Splice sfx_huss_pant.mp3 over detected 'HUSS! HUSS! HUSS!' bursts in voice.mp3.",
    )
    args = parser.parse_args()
    asyncio.run(
        run_voice(
            args.name,
            generate_huss_sfx=args.generate_huss_sfx,
            replace_huss=args.replace_huss,
        )
    )


if __name__ == "__main__":
    main()
