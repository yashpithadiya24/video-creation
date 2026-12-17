"""Generate short editorial WAV sound effects and scene-synced BGM using Python's stdlib."""

from __future__ import annotations

import argparse
import json
import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 44100
BGM_SAMPLE_RATE = 22050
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


def _write_wav(
    out_dir: Path,
    filename: str,
    samples: list[float],
    target_peak: float = 0.70,
    sample_rate: int = SAMPLE_RATE,
) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / filename
    norm = _normalize(samples, target_peak=target_peak)

    # Smooth 4ms fade-out at the very end to guarantee zero click.
    fade_len = min(len(norm), int(sample_rate * 0.004))
    for i in range(fade_len):
        idx = len(norm) - 1 - i
        norm[idx] *= i / float(max(1, fade_len))

    pcm = bytearray()
    for s in norm:
        pcm.extend(struct.pack("<h", int(round(_clamp(s) * 32767.0))))

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(bytes(pcm))

    return out_path


def make_paper_slide() -> list[float]:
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
        env = (math.sin(math.pi * min(1.0, t / dur)) ** 1.2) * _envelope(t, 0.02, 0.13, dur)
        out.append(rustle * env)
    return out


def make_paper_flick() -> list[float]:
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


def make_whoosh(dur: float, seed: int, cutoff: float) -> list[float]:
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


def make_tick(pitch: float = 1280.0, dur: float = 0.09, seed: int = 301) -> list[float]:
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(seed)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        tone = (
            math.sin(2.0 * math.pi * pitch * t) * 0.65
            + math.sin(2.0 * math.pi * (pitch * 1.9) * t) * 0.25
        ) * _envelope(t, 0.0005, 0.012, dur)
        transient = rng.uniform(-1.0, 1.0) * _envelope(t, 0.0004, 0.004, dur) * 0.45
        out.append(tone + transient)
    return out


def make_rift_tear() -> list[float]:
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(302)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        sub_f = 155.0 * math.exp(-t * 8.5) + 46.0
        sub = math.sin(2.0 * math.pi * sub_f * t) * _envelope(t, 0.004, 0.16, dur) * 0.85
        lp = 0.35 * lp + 0.65 * rng.uniform(-1.0, 1.0)
        zaps = (
            math.sin(2.0 * math.pi * (620.0 + 980.0 * (t / dur)) * t) * 0.30
            + lp * 0.70
        ) * _envelope(t, 0.002, 0.09, dur)
        out.append(sub + zaps)
    return out


def make_shutter_snap() -> list[float]:
    dur = 0.12
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(303)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.45 * lp + 0.55 * rng.uniform(-1.0, 1.0)
        click1 = (lp * 0.8 + math.sin(2.0 * math.pi * 1950.0 * t) * 0.35) * _envelope(t, 0.0004, 0.009, dur)
        dt = max(0.0, t - 0.032)
        click2 = (lp * 0.65 + math.sin(2.0 * math.pi * 1450.0 * dt) * 0.30) * _envelope(dt, 0.0004, 0.011, dur - 0.032)
        out.append(click1 + (click2 if t >= 0.032 else 0.0))
    return out


def make_record_scratch() -> list[float]:
    dur = 0.22
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(304)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        phase = t / dur
        freq = 920.0 - 690.0 * (phase ** 0.7) + 120.0 * math.sin(2.0 * math.pi * 24.0 * t)
        lp = 0.55 * lp + 0.45 * rng.uniform(-1.0, 1.0)
        zip_sig = math.sin(2.0 * math.pi * freq * t) * 0.60 + lp * 0.40
        out.append(zip_sig * _envelope(t, 0.005, 0.09, dur))
    return out


def make_chime_swell() -> list[float]:
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    notes = [(0.0, 587.33), (0.14, 739.99), (0.28, 987.77)]
    out = [0.0] * n
    for start, freq in notes:
        for i in range(int(start * SAMPLE_RATE), n):
            dt = (i / SAMPLE_RATE) - start
            sig = (
                math.sin(2.0 * math.pi * freq * dt) * 0.70
                + math.sin(2.0 * math.pi * (freq * 2.0) * dt) * 0.20
            ) * _envelope(dt, 0.004, 0.14, dur - start)
            out[i] += sig
    return out


def make_blub_squeak() -> list[float]:
    dur = 0.24
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        # Cute rising bunny-like squeak chirp + soft bounce pop
        f = 760.0 + 780.0 * math.sin(math.pi * min(1.0, t / 0.14))
        squeak = math.sin(2.0 * math.pi * f * t) * _envelope(t, 0.005, 0.055, dur) * 0.75
        pop = math.sin(2.0 * math.pi * 320.0 * max(0.0, t - 0.11)) * _envelope(max(0.0, t - 0.11), 0.002, 0.04, dur) * 0.35
        out.append(squeak + (pop if t >= 0.11 else 0.0))
    return out


def make_dark_drop() -> list[float]:
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(305)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        bass = math.sin(2.0 * math.pi * (120.0 * math.exp(-t * 6.5) + 42.0) * t) * _envelope(t, 0.002, 0.22, dur) * 0.90
        clang = (
            math.sin(2.0 * math.pi * 412.0 * t) * 0.30
            + math.sin(2.0 * math.pi * 691.0 * t) * 0.25
            + math.sin(2.0 * math.pi * 968.0 * t) * 0.18
        ) * _envelope(t, 0.001, 0.14, dur)
        lp = 0.5 * lp + 0.5 * rng.uniform(-1.0, 1.0)
        hit = lp * _envelope(t, 0.001, 0.03, dur) * 0.45
        out.append(bass + clang + hit)
    return out


def make_synth_stab() -> list[float]:
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    freqs = [196.0, 293.66, 392.0, 466.16]
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        chord = sum(math.sin(2.0 * math.pi * f * t) + 0.25 * math.sin(4.0 * math.pi * f * t) for f in freqs)
        out.append(chord * _envelope(t, 0.004, 0.11, dur) * 0.25)
    return out


def make_wind_bone() -> list[float]:
    dur = 0.52
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(306)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    clacks = [0.16, 0.24, 0.31]
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.80 * lp1 + 0.20 * noise
        lp2 = 0.96 * lp2 + 0.04 * lp1
        wind = (lp1 - lp2) * math.sin(math.pi * min(1.0, t / dur)) * 0.85
        rattle = 0.0
        for idx, ct in enumerate(clacks):
            if t >= ct:
                dt = t - ct
                cf = 1120.0 + idx * 190.0
                rattle += (math.sin(2.0 * math.pi * cf * dt) * 0.6 + lp1 * 0.4) * _envelope(dt, 0.0005, 0.016, dur - ct)
        out.append(wind + rattle * 0.8)
    return out


def make_heartbeat_echo() -> list[float]:
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        b1 = math.sin(2.0 * math.pi * (88.0 * math.exp(-t * 14.0) + 42.0) * t) * _envelope(t, 0.003, 0.055, 0.16)
        b2 = 0.0
        if t >= 0.18:
            dt = t - 0.18
            b2 = math.sin(2.0 * math.pi * (76.0 * math.exp(-dt * 12.0) + 38.0) * dt) * _envelope(dt, 0.003, 0.075, dur - 0.18) * 0.82
        out.append(b1 + b2)
    return out


def make_warden_rumble() -> list[float]:
    dur = 0.50
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(307)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.72 * lp + 0.28 * rng.uniform(-1.0, 1.0)
        rumble = (
            math.sin(2.0 * math.pi * 55.0 * t) * 0.65
            + math.sin(2.0 * math.pi * 82.41 * t) * 0.40
            + lp * 0.35
        ) * _envelope(t, 0.02, 0.24, dur)
        out.append(rumble)
    return out


def make_crystal_chime() -> list[float]:
    dur = 0.40
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        c1 = math.sin(2.0 * math.pi * 1046.5 * t) * _envelope(t, 0.002, 0.11, dur) * 0.55
        c2 = math.sin(2.0 * math.pi * 1567.98 * max(0.0, t - 0.055)) * _envelope(max(0.0, t - 0.055), 0.002, 0.14, dur) * (0.60 if t >= 0.055 else 0.0)
        out.append(c1 + c2)
    return out


def make_sift_bgm(timing_path: Path) -> list[float]:
    """Synthesize a clean scene-aware music bed matched to data/timing.json."""
    timing = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(timing["totalDuration"])
    scenes = timing.get("scenes", [])
    n = int(BGM_SAMPLE_RATE * total_dur)
    out = [0.0] * n

    def scene_at(t: float) -> str:
        for sc in scenes:
            if float(sc["start"]) <= t < float(sc["end"]):
                return sc["id"]
        return scenes[-1]["id"] if scenes else "scene1"

    beat_dur = 0.46  # ~130 BPM crisp pulse
    scale_bright = [293.66, 369.99, 440.00, 587.33]  # D major mystery
    scale_blub = [329.63, 440.00, 523.25, 659.25]    # cheerful bounce
    scale_dark = [146.83, 174.61, 220.00, 261.63]    # Dm urgent pulse

    for i in range(n):
        t = i / BGM_SAMPLE_RATE
        sid = scene_at(t)
        beat_idx = int(t / beat_dur)
        beat_t = t - beat_idx * beat_dur
        sub_idx = int(t / (beat_dur * 0.5))
        sub_t = t - sub_idx * (beat_dur * 0.5)

        val = 0.0
        if sid == "scene1":
            # Tension hum early -> bright mystery synth pulse around reveal
            f_bass = 73.42 if t < 5.7 else 146.83
            pad = math.sin(2.0 * math.pi * f_bass * t) * 0.35 + math.sin(2.0 * math.pi * 220.0 * t) * 0.16
            note = scale_bright[sub_idx % len(scale_bright)]
            arp = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 11.0) * (0.14 if t < 5.7 else 0.34)
            pulse = math.sin(2.0 * math.pi * (90.0 * math.exp(-beat_t * 18.0) + 45.0) * beat_t) * math.exp(-beat_t * 12.0) * 0.25
            val = pad + arp + pulse
        elif sid == "scene2":
            # Ducked Q&A pulse + soft ticking suspense bass
            pad = math.sin(2.0 * math.pi * 110.0 * t) * 0.16
            pulse = math.sin(2.0 * math.pi * 293.66 * t) * math.exp(-beat_t * 16.0) * 0.12
            val = pad + pulse
        elif sid == "scene3":
            # Playful bouncy marimba/synth pop for The Blub
            note = scale_blub[sub_idx % len(scale_blub)]
            marimba = (math.sin(2.0 * math.pi * note * t) + 0.3 * math.sin(4.0 * math.pi * note * t)) * math.exp(-sub_t * 13.0) * 0.44
            bass = math.sin(2.0 * math.pi * 130.81 * t) * math.exp(-beat_t * 8.0) * 0.30
            val = marimba + bass
        elif sid == "scene4":
            # Dark Side / Dungeons II driving minor beat
            note = scale_dark[sub_idx % len(scale_dark)]
            kick = math.sin(2.0 * math.pi * (115.0 * math.exp(-beat_t * 20.0) + 44.0) * beat_t) * math.exp(-beat_t * 10.0) * 0.42
            synth = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 9.0) * 0.34
            val = kick + synth
        elif sid == "scene5":
            # Ethereal whisper -> hollow Carapace drone
            pad = (
                math.sin(2.0 * math.pi * 196.0 * t) * 0.22
                + math.sin(2.0 * math.pi * 110.0 * t) * 0.28
            )
            val = pad
        elif sid == "scene6":
            # Deep mysterious portal drone
            drone = (
                math.sin(2.0 * math.pi * 65.41 * t) * 0.38
                + math.sin(2.0 * math.pi * 146.83 * t) * 0.20
            )
            chime = math.sin(2.0 * math.pi * 440.0 * t) * math.exp(-beat_t * 10.0) * 0.16
            val = drone + chime
        else:
            # CTA rising loop momentum
            note = scale_bright[sub_idx % len(scale_bright)]
            arp = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 10.0) * 0.36
            sub = math.sin(2.0 * math.pi * 73.42 * t) * 0.35
            val = arp + sub

        # Smooth fade in at 0s (40ms) and smooth fade out at end (60ms) for clean loop seam
        env = 1.0
        if t < 0.04:
            env *= t / 0.04
        elif t > total_dur - 0.06:
            env *= max(0.0, (total_dur - t) / 0.06)
        out[i] = val * env

    return out


BASE_GENERATORS = {
    "paper_slide.wav": (make_paper_slide, 0.46),
    "paper_flick.wav": (make_paper_flick, 0.48),
    "block_click.wav": (make_block_click, 0.50),
    "whoosh_fast.wav": (lambda: make_whoosh(0.24, 210, 0.58), 0.44),
    "whoosh_soft.wav": (lambda: make_whoosh(0.30, 211, 0.70), 0.40),
}

MC4D_GENERATORS = {
    **BASE_GENERATORS,
    "tick_clock.wav": (lambda: make_tick(1280.0, 0.09, 301), 0.50),
    "tick_fast.wav": (lambda: make_tick(1580.0, 0.08, 308), 0.52),
    "rift_tear.wav": (make_rift_tear, 0.68),
    "shutter_snap.wav": (make_shutter_snap, 0.56),
    "record_scratch.wav": (make_record_scratch, 0.58),
    "chime_swell.wav": (make_chime_swell, 0.52),
    "blub_squeak.wav": (make_blub_squeak, 0.54),
    "dark_drop.wav": (make_dark_drop, 0.68),
    "synth_stab.wav": (make_synth_stab, 0.54),
    "wind_bone.wav": (make_wind_bone, 0.56),
    "heartbeat_echo.wav": (make_heartbeat_echo, 0.58),
    "warden_rumble.wav": (make_warden_rumble, 0.62),
    "crystal_chime.wav": (make_crystal_chime, 0.52),
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate WAV sound effects for a video.")
    parser.add_argument("name", nargs="?", default=None, help="Video folder name under videos/")
    args = parser.parse_args()

    if args.name:
        out_dir = ROOT / "videos" / args.name / "video" / "assets" / "sfx"
    else:
        out_dir = ROOT / "video" / "assets" / "sfx"

    gens = MC4D_GENERATORS if args.name == "minecraft-4th-daimetion" else BASE_GENERATORS

    created: list[Path] = []
    for filename, (fn, peak) in gens.items():
        path = _write_wav(out_dir, filename, fn(), target_peak=peak)
        created.append(path)
        print(f"Created {path} ({path.stat().st_size} bytes)")

    if args.name == "minecraft-4th-daimetion":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_sift.wav",
                make_sift_bgm(timing_path),
                target_peak=0.45,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")

    print(f"Generated {len(created)} WAV files in {out_dir}")


if __name__ == "__main__":
    main()
