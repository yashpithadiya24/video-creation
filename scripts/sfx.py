"""Generate short editorial WAV sound effects using only Python's standard library."""

from __future__ import annotations

import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 44100
OUT_DIR = Path(__file__).resolve().parent.parent / "video" / "assets" / "sfx"


def _clamp(val: float) -> float:
    return max(-1.0, min(1.0, val))


def _envelope(t: float, attack: float, decay: float, duration: float) -> float:
    if t < 0.0 or t > duration:
        return 0.0
    env = 1.0
    if attack > 0.0 and t < attack:
        env *= t / attack
    if decay > 0.0:
        env *= math.exp(-t / decay)
    tail = max(0.005, duration - t)
    if tail < 0.015:
        env *= tail / 0.015
    return env


def _normalize(samples: list[float], target_peak: float = 0.70) -> list[float]:
    peak = max((abs(s) for s in samples), default=0.0)
    if peak <= 1e-9:
        return samples
    scale = target_peak / peak
    return [_clamp(s * scale) for s in samples]


def _write_wav(filename: str, samples: list[float], target_peak: float = 0.70) -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / filename
    norm = _normalize(samples, target_peak=target_peak)

    # Smooth 4ms fade-out at the very end to guarantee zero click.
    fade_len = min(len(norm), int(SAMPLE_RATE * 0.004))
    for i in range(fade_len):
        idx = len(norm) - 1 - i
        norm[idx] *= i / float(max(1, fade_len))

    pcm = bytearray()
    for s in norm:
        pcm.extend(struct.pack("<h", int(round(_clamp(s) * 32767.0))))

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(pcm))

    return out_path


def make_key_slam() -> list[float]:
    """Mechanical keycap slam: crisp click transient + solid desk thud."""
    dur = 0.18
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(101)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 165.0 * math.exp(-t * 18.0) + 58.0
        thud = math.sin(2.0 * math.pi * freq * t) * _envelope(t, 0.002, 0.042, dur)
        lp = 0.65 * lp + 0.35 * rng.uniform(-1.0, 1.0)
        click = lp * _envelope(t, 0.0005, 0.010, dur) * 0.65
        ping = math.sin(2.0 * math.pi * 1450.0 * t) * _envelope(t, 0.001, 0.012, dur) * 0.25
        out.append(thud + click + ping)
    return out


def make_key_tick() -> list[float]:
    """Clean short tactile pip for arrow key light-up steps."""
    dur = 0.09
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(102)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        tone = math.sin(2.0 * math.pi * 980.0 * t) * _envelope(t, 0.001, 0.018, dur)
        sub = math.sin(2.0 * math.pi * 490.0 * t) * _envelope(t, 0.001, 0.022, dur) * 0.45
        snap = rng.uniform(-1.0, 1.0) * _envelope(t, 0.0005, 0.004, dur) * 0.35
        out.append(tone + sub + snap)
    return out


def make_speaker_pop() -> list[float]:
    """Warm pop-open transient + brief speaker wake chime."""
    dur = 0.26
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        pop_freq = 140.0 + 380.0 * (1.0 - math.exp(-t * 32.0))
        pop = math.sin(2.0 * math.pi * pop_freq * t) * _envelope(t, 0.002, 0.032, dur) * 0.75
        chime_t = max(0.0, t - 0.035)
        chime = (
            math.sin(2.0 * math.pi * 660.0 * chime_t) * 0.55
            + math.sin(2.0 * math.pi * 990.0 * chime_t) * 0.25
        ) * _envelope(chime_t, 0.004, 0.075, dur - 0.035)
        out.append(pop + chime)
    return out


def make_flick_whoosh() -> list[float]:
    """Restrained finger-flick air swoosh + light wooden piece tap."""
    dur = 0.26
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(104)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        tap = math.sin(2.0 * math.pi * 420.0 * math.exp(-t * 25.0) * t) * _envelope(t, 0.001, 0.016, dur) * 0.65
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.78 * lp1 + 0.22 * noise
        lp2 = 0.92 * lp2 + 0.08 * lp1
        band = lp1 - lp2
        swish_env = math.sin(math.pi * min(1.0, t / dur)) ** 1.4
        out.append(tap + band * swish_env * 1.4)
    return out


def make_paper_slide() -> list[float]:
    """Soft editorial paper/cardboard brush for cards and packing boxes."""
    dur = 0.28
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(105)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.55 * lp1 + 0.45 * noise
        lp2 = 0.88 * lp2 + 0.12 * lp1
        rustle = lp1 - lp2
        env = math.sin(math.pi * min(1.0, t / dur)) ** 1.2 * _envelope(t, 0.02, 0.14, dur)
        out.append(rustle * env)
    return out


def make_belt_step() -> list[float]:
    """Short mechanical conveyor / robot step click."""
    dur = 0.20
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(106)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        servo = math.sin(2.0 * math.pi * 240.0 * t) * _envelope(t, 0.002, 0.035, dur) * 0.55
        hum = math.sin(2.0 * math.pi * 120.0 * t) * _envelope(t, 0.01, 0.09, dur) * 0.35
        lp = 0.70 * lp + 0.30 * rng.uniform(-1.0, 1.0)
        latch = lp * _envelope(t, 0.001, 0.012, dur) * 0.50
        out.append(servo + hum + latch)
    return out


def make_stamp_impact() -> list[float]:
    """Heavy rubber-stamp slam for WRONG MOVE beat."""
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(107)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        sub_freq = 135.0 * math.exp(-t * 14.0) + 46.0
        punch = math.sin(2.0 * math.pi * sub_freq * t) * _envelope(t, 0.002, 0.085, dur)
        body = math.sin(2.0 * math.pi * 210.0 * t) * _envelope(t, 0.002, 0.045, dur) * 0.45
        lp = 0.62 * lp + 0.38 * rng.uniform(-1.0, 1.0)
        slap = lp * _envelope(t, 0.001, 0.024, dur) * 0.75
        out.append(punch + body + slap)
    return out


def make_eraser_wipe() -> list[float]:
    """Dry rubber-on-board wipe sound for giant eraser."""
    dur = 0.34
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(108)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.68 * lp1 + 0.32 * noise
        lp2 = 0.90 * lp2 + 0.10 * lp1
        rub = lp1 - lp2
        # Slight two-stroke wipe contour
        pulse = 0.65 + 0.35 * math.sin(2.0 * math.pi * 6.0 * t)
        env = math.sin(math.pi * min(1.0, t / dur)) * pulse
        out.append(rub * env)
    return out


def make_reveal_chime() -> list[float]:
    """Restrained two-note editorial chime for twist or ending question."""
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        n1 = (
            math.sin(2.0 * math.pi * 523.25 * t)
            + 0.25 * math.sin(2.0 * math.pi * 1046.5 * t)
        ) * _envelope(t, 0.006, 0.14, dur) * 0.55
        t2 = max(0.0, t - 0.11)
        n2 = (
            math.sin(2.0 * math.pi * 659.25 * t2)
            + 0.20 * math.sin(2.0 * math.pi * 1318.5 * t2)
        ) * _envelope(t2, 0.006, 0.18, dur - 0.11) * 0.70
        out.append(n1 + n2)
    return out


GENERATORS = {
    "key_slam.wav": (make_key_slam, 0.68),
    "key_tick.wav": (make_key_tick, 0.50),
    "speaker_pop.wav": (make_speaker_pop, 0.65),
    "flick_whoosh.wav": (make_flick_whoosh, 0.60),
    "paper_slide.wav": (make_paper_slide, 0.48),
    "belt_step.wav": (make_belt_step, 0.55),
    "stamp_impact.wav": (make_stamp_impact, 0.75),
    "eraser_wipe.wav": (make_eraser_wipe, 0.52),
    "reveal_chime.wav": (make_reveal_chime, 0.55),
}


def main() -> None:
    created: list[Path] = []
    for filename, (fn, peak) in GENERATORS.items():
        path = _write_wav(filename, fn(), target_peak=peak)
        created.append(path)
        print(f"Created {path} ({path.stat().st_size} bytes)")
    print(f"Generated {len(created)} WAV files in {OUT_DIR}")


if __name__ == "__main__":
    main()
