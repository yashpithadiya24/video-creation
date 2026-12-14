"""Generate short editorial WAV sound effects using only Python's standard library."""

from __future__ import annotations

import argparse
import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 44100
ROOT = Path(__file__).resolve().parent.parent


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


def _write_wav(out_dir: Path, filename: str, samples: list[float], target_peak: float = 0.70) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / filename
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


def make_ice_crack(pitch_hz: float, seed: int) -> list[float]:
    """Sharp crystalline crack tick with escalating pitch."""
    dur = 0.14
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(seed)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        c1 = math.sin(2.0 * math.pi * pitch_hz * t) * _envelope(t, 0.0005, 0.016, dur) * 0.60
        c2 = math.sin(2.0 * math.pi * (pitch_hz * 1.62) * t) * _envelope(t, 0.0005, 0.012, dur) * 0.40
        lp = 0.45 * lp + 0.55 * rng.uniform(-1.0, 1.0)
        snap = lp * _envelope(t, 0.0004, 0.008, dur) * 0.85
        thump = math.sin(2.0 * math.pi * 190.0 * math.exp(-t * 22.0) * t) * _envelope(t, 0.001, 0.022, dur) * 0.35
        out.append(c1 + c2 + snap + thump)
    return out


def make_ice_shatter() -> list[float]:
    """Crisp brittle ice shatter + hollow drop pop."""
    dur = 0.32
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(204)
    lp = 0.0
    out: list[float] = []
    shard_times = [0.0, 0.028, 0.055, 0.09, 0.13]
    shard_freqs = [1650.0, 2180.0, 1420.0, 2490.0, 1890.0]
    for i in range(n):
        t = i / SAMPLE_RATE
        shards = 0.0
        for st, sf in zip(shard_times, shard_freqs):
            dt = t - st
            if dt >= 0.0:
                shards += math.sin(2.0 * math.pi * sf * dt) * _envelope(dt, 0.0008, 0.028, dur - st) * 0.32
        lp = 0.38 * lp + 0.62 * rng.uniform(-1.0, 1.0)
        burst = lp * _envelope(t, 0.001, 0.035, dur) * 0.70
        drop = math.sin(2.0 * math.pi * (160.0 * math.exp(-t * 14.0) + 52.0) * t) * _envelope(t, 0.002, 0.06, dur) * 0.55
        out.append(shards + burst + drop)
    return out


def make_paper_slide() -> list[float]:
    """Soft editorial paper card brush."""
    dur = 0.26
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(205)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.55 * lp1 + 0.45 * noise
        lp2 = 0.88 * lp2 + 0.12 * lp1
        rustle = lp1 - lp2
        env = math.sin(math.pi * min(1.0, t / dur)) ** 1.2 * _envelope(t, 0.02, 0.13, dur)
        out.append(rustle * env)
    return out


def make_paper_flick() -> list[float]:
    """Quick crisp card flick."""
    dur = 0.16
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(206)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.50 * lp1 + 0.50 * noise
        lp2 = 0.86 * lp2 + 0.14 * lp1
        flick = (lp1 - lp2) * _envelope(t, 0.004, 0.045, dur)
        tap = math.sin(2.0 * math.pi * 520.0 * t) * _envelope(t, 0.001, 0.015, dur) * 0.35
        out.append(flick + tap)
    return out


def make_block_click() -> list[float]:
    """Short blocky place click."""
    dur = 0.11
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(207)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        body = math.sin(2.0 * math.pi * (380.0 * math.exp(-t * 28.0) + 140.0) * t) * _envelope(t, 0.001, 0.024, dur)
        snap = rng.uniform(-1.0, 1.0) * _envelope(t, 0.0005, 0.006, dur) * 0.40
        out.append(body + snap)
    return out


def make_freeze_chime() -> list[float]:
    """Crisp two-note icy chime for recipe conversion and loop question."""
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        n1 = (
            math.sin(2.0 * math.pi * 659.25 * t)
            + 0.25 * math.sin(2.0 * math.pi * 1318.5 * t)
        ) * _envelope(t, 0.004, 0.12, dur) * 0.55
        t2 = max(0.0, t - 0.10)
        n2 = (
            math.sin(2.0 * math.pi * 880.0 * t2)
            + 0.22 * math.sin(2.0 * math.pi * 1760.0 * t2)
        ) * _envelope(t2, 0.004, 0.16, dur - 0.10) * 0.65
        out.append(n1 + n2)
    return out


def make_frostbite_thud() -> list[float]:
    """Heavy dark-beat impact thud when Frostbite ruins the trap."""
    dur = 0.30
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(208)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 140.0 * math.exp(-t * 15.0) + 48.0
        punch = math.sin(2.0 * math.pi * freq * t) * _envelope(t, 0.002, 0.08, dur)
        lp = 0.60 * lp + 0.40 * rng.uniform(-1.0, 1.0)
        slap = lp * _envelope(t, 0.001, 0.020, dur) * 0.55
        out.append(punch + slap)
    return out


def make_ice_step() -> list[float]:
    """Solid muted ice footstep (no crack)."""
    dur = 0.12
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(209)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        thud = math.sin(2.0 * math.pi * (190.0 * math.exp(-t * 24.0) + 75.0) * t) * _envelope(t, 0.002, 0.028, dur) * 0.70
        lp = 0.75 * lp + 0.25 * rng.uniform(-1.0, 1.0)
        crunch = lp * _envelope(t, 0.001, 0.015, dur) * 0.45
        out.append(thud + crunch)
    return out


def make_whoosh(dur: float, seed: int, cutoff: float) -> list[float]:
    """Smooth air whoosh for whip-zooms and scene transitions."""
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(seed)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        phase = min(1.0, t / dur)
        noise = rng.uniform(-1.0, 1.0)
        lp1 = cutoff * lp1 + (1.0 - cutoff) * noise
        lp2 = 0.90 * lp2 + 0.10 * lp1
        air = (lp1 - lp2) * (math.sin(math.pi * phase) ** 1.6)
        sub = math.sin(2.0 * math.pi * (140.0 - 65.0 * phase) * t) * (math.sin(math.pi * phase) ** 2.0) * 0.20
        out.append(air + sub)
    return out


GENERATORS = {
    "ice_crack_1.wav": (lambda: make_ice_crack(1050.0, 201), 0.52),
    "ice_crack_2.wav": (lambda: make_ice_crack(1320.0, 202), 0.56),
    "ice_crack_3.wav": (lambda: make_ice_crack(1620.0, 203), 0.62),
    "ice_shatter.wav": (make_ice_shatter, 0.64),
    "paper_slide.wav": (make_paper_slide, 0.46),
    "paper_flick.wav": (make_paper_flick, 0.48),
    "block_click.wav": (make_block_click, 0.50),
    "freeze_chime.wav": (make_freeze_chime, 0.50),
    "frostbite_thud.wav": (make_frostbite_thud, 0.66),
    "ice_step.wav": (make_ice_step, 0.48),
    "whoosh_fast.wav": (lambda: make_whoosh(0.24, 210, 0.58), 0.44),
    "whoosh_soft.wav": (lambda: make_whoosh(0.30, 211, 0.70), 0.40),
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate WAV sound effects for a video.")
    parser.add_argument("name", nargs="?", default=None, help="Video folder name under videos/")
    args = parser.parse_args()

    if args.name:
        out_dir = ROOT / "videos" / args.name / "video" / "assets" / "sfx"
    else:
        out_dir = ROOT / "video" / "assets" / "sfx"

    created: list[Path] = []
    for filename, (fn, peak) in GENERATORS.items():
        path = _write_wav(out_dir, filename, fn(), target_peak=peak)
        created.append(path)
        print(f"Created {path} ({path.stat().st_size} bytes)")
    print(f"Generated {len(created)} WAV files in {out_dir}")


if __name__ == "__main__":
    main()
