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


def make_pig_oink(tiny: bool = False) -> list[float]:
    dur = 0.24 if tiny else 0.34
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    p1_f = 340.0 if tiny else 245.0
    for i in range(n):
        t = i / SAMPLE_RATE
        # Double nasal pig grunt/oink with pitch bend
        env1 = _envelope(t, 0.012, 0.045, 0.12)
        f1 = p1_f + 85.0 * math.sin(math.pi * min(1.0, t / 0.11))
        oink1 = (math.sin(2.0 * math.pi * f1 * t) * 0.62 + math.sin(4.0 * math.pi * f1 * t) * 0.28 + math.sin(6.0 * math.pi * f1 * t) * 0.14) * env1
        oink2 = 0.0
        if not tiny and t >= 0.13:
            dt = t - 0.13
            f2 = 270.0 + 95.0 * math.sin(math.pi * min(1.0, dt / 0.14))
            env2 = _envelope(dt, 0.010, 0.065, dur - 0.13)
            oink2 = (math.sin(2.0 * math.pi * f2 * dt) * 0.65 + math.sin(4.0 * math.pi * f2 * dt) * 0.26) * env2
        out.append(oink1 + oink2)
    return out


def make_creeper_hiss(dur: float = 0.95) -> list[float]:
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(401)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        phase = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.22 * lp1 + 0.78 * noise
        lp2 = 0.74 * lp2 + 0.26 * lp1
        hiss = lp1 - lp2
        riser = (0.35 + 0.65 * (phase ** 1.35)) * math.sin(math.pi * min(1.0, phase * 0.96))
        sizzle = math.sin(2.0 * math.pi * (2400.0 + 1800.0 * phase) * t) * 0.10 * phase
        out.append((hiss * 0.90 + sizzle) * riser)
    return out


def make_key_clack() -> list[float]:
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(402)
    out = [0.0] * n
    hits = [0.02, 0.09, 0.15, 0.22, 0.28, 0.35, 0.42, 0.48]
    for idx, ht in enumerate(hits):
        pitch = 1050.0 + (idx % 3) * 180.0
        for i in range(int(ht * SAMPLE_RATE), n):
            dt = (i / SAMPLE_RATE) - ht
            if dt > 0.05:
                break
            sig = (math.sin(2.0 * math.pi * pitch * dt) * 0.45 + rng.uniform(-1.0, 1.0) * 0.55) * _envelope(dt, 0.0005, 0.011, 0.05)
            out[i] += sig
    return out


def make_key_thunk() -> list[float]:
    dur = 0.26
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(403)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        thud = math.sin(2.0 * math.pi * (165.0 * math.exp(-t * 14.0) + 55.0) * t) * _envelope(t, 0.001, 0.085, dur) * 0.90
        clack = rng.uniform(-1.0, 1.0) * _envelope(t, 0.0005, 0.012, dur) * 0.42
        out.append(thud + clack)
    return out


def make_rubber_boing() -> list[float]:
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        wobble = 210.0 + 340.0 * (t / dur) + 85.0 * math.sin(2.0 * math.pi * 16.0 * t)
        sig = (math.sin(2.0 * math.pi * wobble * t) * 0.72 + math.sin(4.0 * math.pi * wobble * t) * 0.20) * _envelope(t, 0.006, 0.16, dur)
        out.append(sig)
    return out


def make_bonk_pop() -> list[float]:
    dur = 0.20
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 580.0 * math.exp(-t * 14.0) + 190.0
        sig = math.sin(2.0 * math.pi * f * t) * _envelope(t, 0.001, 0.05, dur)
        out.append(sig)
    return out


def make_cricket_blink() -> list[float]:
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        pulse = 0.5 + 0.5 * math.sin(2.0 * math.pi * 28.0 * t)
        chirp = math.sin(2.0 * math.pi * 4150.0 * t) * pulse * _envelope(t, 0.01, 0.14, 0.28) * 0.40
        blink = 0.0
        if t >= 0.30:
            dt = t - 0.30
            blink = math.sin(2.0 * math.pi * (460.0 + 280.0 * dt / 0.14) * dt) * _envelope(dt, 0.002, 0.035, dur - 0.30) * 0.65
        out.append(chirp + blink)
    return out


def make_paint_splat() -> list[float]:
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(404)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.58 * lp + 0.42 * rng.uniform(-1.0, 1.0)
        squish = (lp * 0.72 + math.sin(2.0 * math.pi * (280.0 - 110.0 * (t / dur)) * t) * 0.35) * _envelope(t, 0.004, 0.09, 0.24)
        ding = 0.0
        if t >= 0.14:
            dt = t - 0.14
            ding = math.sin(2.0 * math.pi * 1318.5 * dt) * _envelope(dt, 0.002, 0.08, dur - 0.14) * 0.45
        out.append(squish + ding)
    return out


def make_lid_pop_tnt() -> list[float]:
    dur = 0.46
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        pop = math.sin(2.0 * math.pi * (380.0 + 440.0 * min(1.0, t / 0.08)) * t) * _envelope(t, 0.002, 0.035, 0.12) * 0.65
        thud = 0.0
        if t >= 0.18:
            dt = t - 0.18
            thud = math.sin(2.0 * math.pi * (140.0 * math.exp(-dt * 12.0) + 48.0) * dt) * _envelope(dt, 0.002, 0.09, dur - 0.18) * 0.85
        out.append(pop + thud)
    return out


def make_tiptoe_xylo() -> list[float]:
    dur = 0.72
    n = int(SAMPLE_RATE * dur)
    notes = [(0.0, 523.25), (0.18, 659.25), (0.36, 587.33), (0.54, 783.99)]
    out = [0.0] * n
    for start, freq in notes:
        for i in range(int(start * SAMPLE_RATE), n):
            dt = (i / SAMPLE_RATE) - start
            sig = (math.sin(2.0 * math.pi * freq * dt) * 0.75 + math.sin(6.0 * math.pi * freq * dt) * 0.15) * _envelope(dt, 0.001, 0.045, dur - start)
            out[i] += sig
    return out


def make_steam_whistle() -> list[float]:
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(405)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.35 * lp + 0.65 * rng.uniform(-1.0, 1.0)
        whistle = math.sin(2.0 * math.pi * (1560.0 + 380.0 * (t / dur)) * t) * 0.55 + lp * 0.45
        out.append(whistle * _envelope(t, 0.015, 0.18, dur))
    return out


def make_mega_explosion() -> list[float]:
    dur = 1.05
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(406)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.72 * lp1 + 0.28 * noise
        lp2 = 0.91 * lp2 + 0.09 * lp1
        boom = math.sin(2.0 * math.pi * (135.0 * math.exp(-t * 6.5) + 34.0) * t) * _envelope(t, 0.002, 0.36, dur) * 0.92
        blast = (lp1 * 0.7 + lp2 * 0.4) * _envelope(t, 0.003, 0.28, dur) * 0.85
        out.append(boom + blast)
    return out


def make_creeper_bgm(timing_path: Path) -> list[float]:
    """Scene-aware upbeat plucky -> tense -> sneaky -> climax BGM synced to data/timing.json."""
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

    beat_dur = 0.4615  # 130 BPM
    plucky_c = [261.63, 329.63, 392.00, 523.25]
    sneaky_am = [220.00, 261.63, 329.63, 246.94]
    tense_dm = [146.83, 174.61, 220.00, 277.18]

    for i in range(n):
        t = i / BGM_SAMPLE_RATE
        sid = scene_at(t)
        beat_idx = int(t / beat_dur)
        beat_t = t - beat_idx * beat_dur
        sub_idx = int(t / (beat_dur * 0.5))
        sub_t = t - sub_idx * (beat_dur * 0.5)

        val = 0.0
        if sid == "scene1":
            if t < 4.2:
                note = plucky_c[sub_idx % len(plucky_c)]
                pluck = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 13.0) * 0.36
                bass = math.sin(2.0 * math.pi * 130.81 * t) * math.exp(-beat_t * 9.0) * 0.34
                val = pluck + bass
            else:
                # Dark emerald Creeper shadow snap
                sub = math.sin(2.0 * math.pi * 65.41 * t) * 0.42
                pulse = math.sin(2.0 * math.pi * 196.0 * t) * math.exp(-beat_t * 12.0) * 0.22
                val = sub + pulse
        elif sid in ("scene2", "scene3"):
            bass = math.sin(2.0 * math.pi * 110.0 * t) * math.exp(-beat_t * 11.0) * 0.28
            arp = math.sin(2.0 * math.pi * plucky_c[sub_idx % len(plucky_c)] * t) * math.exp(-sub_t * 16.0) * 0.16
            val = bass + arp
        elif sid == "scene4":
            # Awkward pause / low curious drone
            val = math.sin(2.0 * math.pi * 98.0 * t) * 0.18 + math.sin(2.0 * math.pi * 293.66 * t) * math.exp(-beat_t * 15.0) * 0.08
        elif sid in ("scene5", "scene6"):
            # Sneaky mischievous groove
            note = sneaky_am[sub_idx % len(sneaky_am)]
            pizz = (math.sin(2.0 * math.pi * note * t) + 0.25 * math.sin(4.0 * math.pi * note * t)) * math.exp(-sub_t * 14.0) * 0.36
            walk = math.sin(2.0 * math.pi * (110.0 if beat_idx % 2 == 0 else 130.81) * t) * math.exp(-beat_t * 9.0) * 0.30
            val = pizz + walk
        elif sid == "scene7":
            # Cheerful tiptoe -> building tension
            note = tense_dm[sub_idx % len(tense_dm)]
            kick = math.sin(2.0 * math.pi * (110.0 * math.exp(-beat_t * 18.0) + 46.0) * beat_t) * math.exp(-beat_t * 10.0) * 0.38
            synth = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 10.0) * 0.28
            val = kick + synth
        else:
            # Final blast punch + quick fade to silence before hard cut
            val = math.sin(2.0 * math.pi * 73.42 * t) * math.exp(-beat_t * 10.0) * 0.24

        env = 1.0
        if t < 0.04:
            env *= t / 0.04
        elif t > total_dur - 0.12:
            env *= max(0.0, (total_dur - t) / 0.12)
        out[i] = val * env

    return out


MCCA_GENERATORS = {
    **BASE_GENERATORS,
    "pig_oink.wav": (lambda: make_pig_oink(False), 0.62),
    "pig_oink_tiny.wav": (lambda: make_pig_oink(True), 0.56),
    "creeper_hiss.wav": (lambda: make_creeper_hiss(0.95), 0.64),
    "sub_boom.wav": (make_dark_drop, 0.72),
    "key_clack.wav": (make_key_clack, 0.52),
    "key_thunk.wav": (make_key_thunk, 0.68),
    "record_scratch.wav": (make_record_scratch, 0.60),
    "rubber_boing.wav": (make_rubber_boing, 0.58),
    "bonk_pop.wav": (make_bonk_pop, 0.58),
    "cricket_blink.wav": (make_cricket_blink, 0.54),
    "clock_tick.wav": (lambda: make_tick(1280.0, 0.09, 410), 0.52),
    "mischief_chime.wav": (make_chime_swell, 0.54),
    "paint_splat.wav": (make_paint_splat, 0.60),
    "lid_pop_tnt.wav": (make_lid_pop_tnt, 0.64),
    "tiptoe_xylo.wav": (make_tiptoe_xylo, 0.56),
    "steam_whistle.wav": (make_steam_whistle, 0.58),
    "mega_explosion.wav": (make_mega_explosion, 0.78),
    "whoosh_whip.wav": (lambda: make_whoosh(0.22, 420, 0.55), 0.52),
}


def make_enderman_screech_rev() -> list[float]:
    dur = 0.88
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(601)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        # Reversed-envelope eerie vocal formant warble + sub drone
        rev_env = (p ** 1.7) * (1.0 - max(0.0, (p - 0.90) / 0.10))
        warble = math.sin(2.0 * math.pi * 17.0 * t) * 95.0
        f1 = 210.0 + 480.0 * (p ** 1.3) + warble
        f2 = 520.0 - 180.0 * p + math.sin(2.0 * math.pi * 9.5 * t) * 65.0
        lp = 0.55 * lp + 0.45 * rng.uniform(-1.0, 1.0)
        sig = (
            math.sin(2.0 * math.pi * f1 * t) * 0.42
            + math.sin(2.0 * math.pi * f2 * t) * 0.28
            + math.sin(2.0 * math.pi * 68.0 * t) * 0.34
            + lp * 0.22
        )
        out.append(sig * rev_env)
    return out


def make_teleport_vwoop() -> list[float]:
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f = 190.0 + 640.0 * (math.sin(math.pi * p) ** 0.7)
        mod = math.sin(2.0 * math.pi * 29.0 * t) * 0.4 + 0.6
        sig = (
            math.sin(2.0 * math.pi * f * t) * 0.65
            + math.sin(2.0 * math.pi * f * 1.5 * t) * 0.25
        ) * mod
        out.append(sig * _envelope(t, 0.015, 0.22, dur))
    return out


def make_slap_pow() -> list[float]:
    dur = 0.50
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(602)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp = 0.38 * lp + 0.62 * noise
        crack = lp * _envelope(t, 0.0005, 0.032, dur) * 0.95
        thump = math.sin(2.0 * math.pi * (240.0 * math.exp(-t * 14.0) + 46.0) * t) * _envelope(t, 0.001, 0.14, dur) * 0.85
        boing = math.sin(2.0 * math.pi * (310.0 + 180.0 * math.sin(2.0 * math.pi * 12.0 * t)) * t) * _envelope(t, 0.01, 0.16, dur) * 0.22
        out.append(crack + thump + boing)
    return out


def make_slide_whistle_down() -> list[float]:
    dur = 0.68
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f = 1320.0 * math.exp(-p * 1.95)
        sig = math.sin(2.0 * math.pi * f * t) * 0.72 + math.sin(4.0 * math.pi * f * t) * 0.14
        out.append(sig * _envelope(t, 0.012, 0.38, dur))
    return out


def make_tape_rewind_zip() -> list[float]:
    dur = 0.44
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(603)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f = 340.0 + 1850.0 * (p ** 1.4) + math.sin(2.0 * math.pi * 42.0 * t) * 140.0
        sig = math.sin(2.0 * math.pi * f * t) * 0.55 + rng.uniform(-0.2, 0.2) * (1.0 - p * 0.4)
        out.append(sig * _envelope(t, 0.008, 0.24, dur))
    return out


def make_cricket_chirp() -> list[float]:
    dur = 0.92
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    chirps = [0.04, 0.36, 0.66]
    for st in chirps:
        for i in range(int(st * SAMPLE_RATE), min(n, int((st + 0.16) * SAMPLE_RATE))):
            dt = (i / SAMPLE_RATE) - st
            pulse = 0.5 + 0.5 * math.sin(2.0 * math.pi * 34.0 * dt)
            tone = math.sin(2.0 * math.pi * 4120.0 * dt) * pulse * _envelope(dt, 0.008, 0.075, 0.16)
            out[i] += tone * 0.75
    return out


def make_standoff_whistle() -> list[float]:
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f = 620.0 + 460.0 * p + math.sin(2.0 * math.pi * 6.5 * t) * 16.0
        out.append(math.sin(2.0 * math.pi * f * t) * _envelope(t, 0.04, 0.46, dur) * 0.72)
    return out


def make_run_patter() -> list[float]:
    dur = 0.78
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(604)
    out = [0.0] * n
    for step in range(9):
        st = step * 0.082
        start_i = int(st * SAMPLE_RATE)
        pitch = 260.0 + (step % 2) * 55.0
        for i in range(start_i, min(n, start_i + int(0.06 * SAMPLE_RATE))):
            dt = (i / SAMPLE_RATE) - st
            thud = math.sin(2.0 * math.pi * pitch * dt) * _envelope(dt, 0.001, 0.015, 0.06)
            tap = rng.uniform(-1.0, 1.0) * _envelope(dt, 0.0005, 0.008, 0.06) * 0.35
            out[i] += thud + tap
    return out


def make_enderman_bgm(timing_path: Path) -> list[float]:
    """Sneaky eerie-comedic mystery beat synced to data/timing.json for enderman-reversed-voice."""
    timing = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(timing["totalDuration"])
    scenes = timing.get("scenes", [])
    n = int(BGM_SAMPLE_RATE * total_dur)
    out = [0.0] * n

    def scene_at(t: float) -> str:
        for sc in scenes:
            if float(sc["start"]) <= t < float(sc["end"]):
                return sc["id"]
        return scenes[-1]["id"] if scenes else "s01_hook_screech"

    beat_dur = 0.48  # 125 BPM sneaky mystery groove
    sneaky_em = [164.81, 196.00, 246.94, 220.00]
    playful_g = [196.00, 246.94, 293.66, 220.00]
    tense_b = [123.47, 146.83, 185.00, 233.08]

    for i in range(n):
        t = i / BGM_SAMPLE_RATE
        sid = scene_at(t)
        beat_idx = int(t / beat_dur)
        beat_t = t - beat_idx * beat_dur
        sub_idx = int(t / (beat_dur * 0.5))
        sub_t = t - sub_idx * (beat_dur * 0.5)

        val = 0.0
        if sid == "s01_hook_screech":
            # Moody mysterious purple sub pulse
            sub = math.sin(2.0 * math.pi * 82.41 * t) * 0.36
            pluck = math.sin(2.0 * math.pi * 329.63 * t) * math.exp(-beat_t * 11.0) * 0.22
            val = sub + pluck
        elif sid == "s02_saying_hello":
            # Cute playful bounce chime feel
            note = playful_g[sub_idx % len(playful_g)]
            val = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 12.0) * 0.28
        elif sid in ("s03_sound_designer", "s04_grabbed_mic"):
            # Cozy sneaky bassline groove
            note = sneaky_em[sub_idx % len(sneaky_em)]
            bass = math.sin(2.0 * math.pi * (82.41 if beat_idx % 2 == 0 else 98.00) * t) * math.exp(-beat_t * 8.5) * 0.34
            pizz = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 15.0) * 0.22
            val = bass + pizz
        elif sid in ("s05_slowed_dropped", "s06_flipped_backward", "s07_nightmare_fuel"):
            # Escalating weird wobble + synth pulse
            note = tense_b[sub_idx % len(tense_b)]
            bass = math.sin(2.0 * math.pi * 61.74 * t) * 0.32
            arp = (math.sin(2.0 * math.pi * note * t) + 0.2 * math.sin(4.0 * math.pi * note * t)) * math.exp(-sub_t * 11.0) * 0.25
            val = bass + arp
        elif sid == "s08_sprinting_panic":
            # Fast frantic sprint pulse
            kick = math.sin(2.0 * math.pi * (120.0 * math.exp(-sub_t * 18.0) + 48.0) * sub_t) * math.exp(-sub_t * 12.0) * 0.36
            hi = math.sin(2.0 * math.pi * playful_g[sub_idx % len(playful_g)] * 2.0 * t) * math.exp(-sub_t * 18.0) * 0.14
            val = kick + hi
        elif sid == "s09_dirt_block_hi":
            # Hard drop to near silence for awkward cricket chirp gag!
            val = math.sin(2.0 * math.pi * 110.0 * t) * 0.03
        elif sid == "s10_not_monsters":
            # Playful detective bass groove returns
            note = sneaky_em[sub_idx % len(sneaky_em)]
            bass = math.sin(2.0 * math.pi * (110.0 if beat_idx % 2 == 0 else 130.81) * t) * math.exp(-beat_t * 9.0) * 0.34
            pizz = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 13.0) * 0.24
            val = bass + pizz
        elif sid == "s11_reverse_greeting":
            # Tense rising standoff drone
            val = math.sin(2.0 * math.pi * 73.42 * t) * 0.34 + math.sin(2.0 * math.pi * 220.0 * t) * math.exp(-beat_t * 10.0) * 0.18
        else:
            # Final sting cut sharply right before slap punchline end
            val = math.sin(2.0 * math.pi * 65.41 * t) * 0.28

        env = 1.0
        if t < 0.04:
            env *= t / 0.04
        elif t > total_dur - 0.10:
            env *= max(0.0, (total_dur - t) / 0.10)
        out[i] = val * env

    return out


def make_villager_snore() -> list[float]:
    dur = 0.72
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(701)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        # Nasal Villager "hrmm" snore + rising bubble pop
        f = 135.0 + 18.0 * math.sin(2.0 * math.pi * 16.0 * t)
        hum = (
            math.sin(2.0 * math.pi * f * t) * 0.55
            + math.sin(2.0 * math.pi * (f * 2.0) * t) * 0.28
            + rng.uniform(-0.15, 0.15)
        ) * _envelope(t, 0.04, 0.28, 0.56)
        pop = 0.0
        if t >= 0.54:
            dt = t - 0.54
            pop = math.sin(2.0 * math.pi * (420.0 + 380.0 * (dt / 0.16)) * dt) * _envelope(dt, 0.004, 0.05, 0.18) * 0.45
        out.append(hum + pop)
    return out


def make_comic_growl() -> list[float]:
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(702)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 88.0 + 16.0 * math.sin(2.0 * math.pi * 22.0 * t)
        sig = math.sin(2.0 * math.pi * f * t) * 0.65 + math.sin(2.0 * math.pi * f * 2.0 * t) * 0.25 + rng.uniform(-0.15, 0.15)
        out.append(sig * _envelope(t, 0.02, 0.22, dur))
    return out


def make_sunglasses_shing() -> list[float]:
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        sig = (
            math.sin(2.0 * math.pi * 1760.0 * t) * 0.45
            + math.sin(2.0 * math.pi * 2637.0 * t) * 0.35
            + math.sin(2.0 * math.pi * 3520.0 * t) * 0.25
        ) * _envelope(t, 0.002, 0.14, dur)
        out.append(sig)
    return out


def make_kaching() -> list[float]:
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    for st, freq in [(0.0, 1318.5), (0.09, 1975.5)]:
        for i in range(int(st * SAMPLE_RATE), n):
            dt = (i / SAMPLE_RATE) - st
            sig = (math.sin(2.0 * math.pi * freq * dt) * 0.65 + math.sin(2.0 * math.pi * freq * 2.0 * dt) * 0.25) * _envelope(dt, 0.002, 0.12, dur - st)
            out[i] += sig
    return out


def make_dragon_roar() -> list[float]:
    dur = 0.88
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(703)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        lp = 0.52 * lp + 0.48 * rng.uniform(-1.0, 1.0)
        f = 190.0 - 95.0 * p + 18.0 * math.sin(2.0 * math.pi * 28.0 * t)
        growl = math.sin(2.0 * math.pi * f * t) * 0.55 + lp * 0.55
        out.append(growl * _envelope(t, 0.05, 0.42, dur))
    return out


def make_pillow_poof() -> list[float]:
    dur = 0.24
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(704)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.72 * lp + 0.28 * rng.uniform(-1.0, 1.0)
        thump = math.sin(2.0 * math.pi * (210.0 * math.exp(-t * 14.0) + 90.0) * t) * _envelope(t, 0.003, 0.06, dur) * 0.65
        air = lp * _envelope(t, 0.004, 0.08, dur) * 0.45
        out.append(thump + air)
    return out


def make_nether_bed_bgm(timing_path: Path) -> list[float]:
    """Mischievous orchestral-adventure groove that cuts dead on Shot 2 Villager gag and swells into Shot 12."""
    timing = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(timing["totalDuration"])
    scenes = timing.get("scenes", [])
    n = int(BGM_SAMPLE_RATE * total_dur)
    out = [0.0] * n

    def scene_at(t: float) -> str:
        for sc in scenes:
            if float(sc["start"]) <= t < float(sc["end"]):
                return sc["id"]
        return scenes[-1]["id"] if scenes else "s01_hook_explode"

    beat_dur = 0.46  # ~130 BPM punchy groove
    riff = [196.00, 233.08, 293.66, 261.63]
    bass_notes = [98.00, 98.00, 116.54, 130.81]

    for i in range(n):
        t = i / BGM_SAMPLE_RATE
        sid = scene_at(t)
        beat_idx = int(t / beat_dur)
        beat_t = t - beat_idx * beat_dur
        sub_idx = int(t / (beat_dur * 0.5))
        sub_t = t - sub_idx * (beat_dur * 0.5)

        val = 0.0
        if sid == "s02_villager_sleep":
            # Dead-cut comedic silence on Villager sleeping gag
            val = 0.0
        elif sid == "s03_rage_disbelief":
            # Soft lullaby chime then tension sub
            note = riff[sub_idx % len(riff)] * 2.0
            val = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 10.0) * 0.20
        elif sid in ("s09_flipped_script", "s10_crafting_math", "s11_dragon_trap", "s12_dragon_mattress"):
            # Swelling energetic action adventure finale
            if t < total_dur - 0.35:
                kick = math.sin(2.0 * math.pi * (125.0 * math.exp(-beat_t * 18.0) + 48.0) * beat_t) * math.exp(-beat_t * 10.0) * 0.38
                note = riff[sub_idx % len(riff)]
                lead = (math.sin(2.0 * math.pi * note * t) + 0.25 * math.sin(4.0 * math.pi * note * t)) * math.exp(-sub_t * 10.0) * 0.28
                bass = math.sin(2.0 * math.pi * bass_notes[beat_idx % len(bass_notes)] * t) * 0.22
                val = kick + lead + bass
        else:
            # Mischievous rhythmic pizzicato + bassline
            note = riff[sub_idx % len(riff)]
            bass = math.sin(2.0 * math.pi * bass_notes[beat_idx % len(bass_notes)] * t) * math.exp(-beat_t * 8.5) * 0.32
            pluck = math.sin(2.0 * math.pi * note * t) * math.exp(-sub_t * 14.0) * 0.22
            val = bass + pluck

        env = 1.0
        if t < 0.03:
            env *= t / 0.03
        elif t > total_dur - 0.20:
            env *= max(0.0, (total_dur - t) / 0.20)
        out[i] = val * env

    return out


def make_sheep_baa() -> list[float]:
    dur = 0.38
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        vib = 1.0 + 0.06 * math.sin(2.0 * math.pi * 24.0 * t)
        f = (260.0 - 35.0 * (t / dur)) * vib
        sig = (
            math.sin(2.0 * math.pi * f * t) * 0.55
            + math.sin(4.0 * math.pi * f * t) * 0.30
            + math.sin(6.0 * math.pi * f * t) * 0.15
        )
        out.append(sig * _envelope(t, 0.015, 0.22, dur))
    return out


def make_buzzer_nope() -> list[float]:
    dur = 0.28
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        s1 = math.sin(2.0 * math.pi * 138.0 * t)
        s2 = math.sin(2.0 * math.pi * 147.0 * t)
        buzz = math.tanh((s1 + s2) * 1.9) * 0.70
        out.append(buzz * _envelope(t, 0.005, 0.14, dur))
    return out


def make_water_splash() -> list[float]:
    dur = 0.34
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(801)
    lp1 = 0.0
    lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 = 0.42 * lp1 + 0.58 * noise
        lp2 = 0.85 * lp2 + 0.15 * lp1
        splash = (lp1 - lp2) * _envelope(t, 0.008, 0.13, dur)
        bloop = math.sin(2.0 * math.pi * (420.0 + 480.0 * (t / dur)) * t) * _envelope(t, 0.01, 0.09, dur) * 0.45
        out.append(splash + bloop)
    return out


def make_chicken_cluck() -> list[float]:
    dur = 0.22
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 540.0 + 380.0 * math.exp(-t * 18.0) + 90.0 * math.sin(2.0 * math.pi * 38.0 * t)
        sig = math.sin(2.0 * math.pi * f * t) * 0.65 + math.sin(4.0 * math.pi * f * t) * 0.25
        out.append(sig * _envelope(t, 0.003, 0.065, dur))
    return out


def make_armor_clanks() -> list[float]:
    dur = 1.65
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    hits = [(0.02, 740.0), (0.42, 880.0), (0.82, 1046.5), (1.22, 1318.5)]
    for st, freq in hits:
        for i in range(int(st * SAMPLE_RATE), min(n, int((st + 0.34) * SAMPLE_RATE))):
            dt = (i / SAMPLE_RATE) - st
            clang = (
                math.sin(2.0 * math.pi * freq * dt) * 0.55
                + math.sin(2.0 * math.pi * (freq * 1.48) * dt) * 0.32
                + math.sin(2.0 * math.pi * (freq * 2.31) * dt) * 0.20
            ) * _envelope(dt, 0.002, 0.09, 0.34)
            out[i] += clang
    return out


def make_sword_swish() -> list[float]:
    dur = 0.26
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(802)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.38 * lp + 0.62 * rng.uniform(-1.0, 1.0)
        shing = math.sin(2.0 * math.pi * (1480.0 + 780.0 * (t / dur)) * t) * 0.35
        out.append((lp * 0.6 + shing) * _envelope(t, 0.01, 0.08, dur))
    return out


def make_rarest_mob_bgm(timing_path: Path) -> list[float]:
    """Story-synced multi-layered orchestral/adventure soundtrack at 22.05 kHz."""
    timing = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(timing["totalDuration"])
    scenes = timing.get("scenes", [])
    words_path = timing_path.parent / "words.json"
    words = json.loads(words_path.read_text(encoding="utf-8")) if words_path.exists() else []
    sr = BGM_SAMPLE_RATE
    n = int(sr * total_dur)
    out = [0.0] * n

    def scene_at(t: float) -> tuple[str, float, float]:
        for sc in scenes:
            st = float(sc["start"])
            en = float(sc["end"])
            if st <= t < en:
                return sc["id"], st, en
        return (scenes[-1]["id"], float(scenes[-1]["start"]), total_dur) if scenes else ("s01_silhouette_hook", 0.0, total_dur)

    mute_windows: list[tuple[float, float]] = []
    for w in words:
        txt = w["text"].lower().strip(".,!?\"")
        if txt == "nope" and 11.5 <= w["start"] <= 15.5:
            mute_windows.append((w["start"] - 0.04, w["end"] + 0.06))
        if txt == "nope" and 29.5 <= w["start"] <= 36.0:
            mute_windows.append((w["start"] - 0.05, w["end"] + 0.90))
    final_speech_end = float(words[-1]["end"]) if words else total_dur - 0.35

    beat_dur = 0.44  # ~136 BPM
    rng = random.Random(808)

    # 4-bar chord progressions: [bass_hz, chord_root_hz, third_hz, fifth_hz]
    dm_prog = [
        (73.42, 293.66, 349.23, 440.00),  # Dm
        (58.27, 233.08, 293.66, 349.23),  # Bb
        (87.31, 349.23, 440.00, 523.25),  # F
        (65.41, 261.63, 329.63, 392.00),  # C
    ]
    ow_prog = [
        (87.31, 349.23, 440.00, 523.25),  # F
        (65.41, 261.63, 329.63, 392.00),  # C
        (73.42, 293.66, 349.23, 440.00),  # Dm
        (58.27, 233.08, 293.66, 349.23),  # Bb
    ]
    lush_prog = [
        (98.00, 392.00, 493.88, 587.33),  # G
        (82.41, 329.63, 392.00, 493.88),  # Em
        (65.41, 261.63, 329.63, 392.00),  # C
        (73.42, 293.66, 369.99, 440.00),  # D
    ]
    boss_prog = [
        (73.42, 293.66, 349.23, 440.00),  # Dm
        (58.27, 233.08, 293.66, 349.23),  # Bb
        (98.00, 392.00, 466.16, 587.33),  # Gm
        (110.00, 440.00, 554.37, 659.25), # A
    ]
    melody_steps = [0, 2, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 3, 1, 2, 0]

    lp_bass = 0.0
    lp_pad = 0.0
    shaker_lp = 0.0
    snare_lp = 0.0

    for i in range(n):
        t = i / sr
        sid, s_st, s_en = scene_at(t)

        if t >= final_speech_end + 0.05:
            out[i] = 0.0
            continue

        muted = any(ms <= t <= me for ms, me in mute_windows)
        beat_idx = int(t / beat_dur)
        beat_t = t - beat_idx * beat_dur
        bar_idx = beat_idx // 4
        beat_in_bar = beat_idx % 4
        eighth_idx = int(t / (beat_dur * 0.5))
        eighth_t = t - eighth_idx * (beat_dur * 0.5)
        sixteenth_idx = int(t / (beat_dur * 0.25))
        sixteenth_t = t - sixteenth_idx * (beat_dur * 0.25)

        if sid in ("s02_pink_sheep_bonk", "s03_pink_sheep_odds", "s11_spyglass_cta"):
            prog = ow_prog
        elif sid == "s04_blue_axolotl":
            prog = lush_prog
        elif sid in ("s07_diamond_armor", "s08_markus_impossible", "s09_slot_cascade", "s10_thirty_two_zeros"):
            prog = boss_prog
        else:
            prog = dm_prog

        bass_f, c1, c2, c3 = prog[bar_idx % 4]
        chord_freqs = (c1, c2, c3, c1 * 2.0)

        # Warm filtered bass + pad
        raw_bass = math.sin(2.0 * math.pi * bass_f * t) + 0.35 * math.sin(4.0 * math.pi * bass_f * t)
        lp_bass = 0.86 * lp_bass + 0.14 * raw_bass
        bass = lp_bass * (0.65 + 0.35 * math.exp(-beat_t * 6.5))

        raw_pad = (
            math.sin(2.0 * math.pi * (c1 * 0.5) * t) * 0.45
            + math.sin(2.0 * math.pi * (c2 * 0.5) * t) * 0.32
            + math.sin(2.0 * math.pi * (c3 * 0.5) * t) * 0.28
        )
        lp_pad = 0.90 * lp_pad + 0.10 * raw_pad

        # Soft percussion kit: warm kick (beats 0, 2), crisp rim/snare (beats 1, 3), airy shaker
        noise = rng.uniform(-1.0, 1.0)
        shaker_lp = 0.52 * shaker_lp + 0.48 * noise
        shaker = (noise - shaker_lp) * math.exp(-eighth_t * 42.0) * 0.065

        snare_lp = 0.70 * snare_lp + 0.30 * noise
        snare = (
            (snare_lp * 0.6 + math.sin(2.0 * math.pi * 195.0 * beat_t) * 0.4)
            * math.exp(-beat_t * 22.0)
            * (0.18 if beat_in_bar in (1, 3) else 0.0)
        )
        kick = (
            math.sin(2.0 * math.pi * (112.0 * math.exp(-beat_t * 20.0) + 46.0) * beat_t)
            * math.exp(-beat_t * 12.0)
            * (0.34 if beat_in_bar in (0, 2) else 0.10)
        )

        # Gentle melodic pluck pattern (sparse, supportive under voice)
        mel_note = chord_freqs[melody_steps[eighth_idx % len(melody_steps)]]
        pluck_on = 1.0 if (eighth_idx % 2 == 0 or eighth_idx % 8 in (3, 5)) else 0.45
        pluck = (
            math.sin(2.0 * math.pi * mel_note * t)
            + 0.18 * math.sin(4.0 * math.pi * mel_note * t)
        ) * math.exp(-eighth_t * 11.0) * 0.15 * pluck_on

        val = 0.0
        if sid == "s01_silhouette_hook":
            # Intriguing warm mystery pad + subtle marimba pulse
            val = lp_pad * 0.24 + bass * 0.24 + pluck * 0.75 + shaker * 0.5
        elif sid in ("s02_pink_sheep_bonk", "s03_pink_sheep_odds"):
            # Upbeat warm Overworld adventure bounce
            val = lp_pad * 0.18 + bass * 0.26 + pluck * 1.0 + kick * 0.75 + snare * 0.75 + shaker
        elif sid == "s04_blue_axolotl":
            # Lush Cave water-shimmer pad + gentle celesta bells
            celesta = math.sin(2.0 * math.pi * (mel_note * 2.0) * t) * math.exp(-eighth_t * 9.0) * 0.09
            val = lp_pad * 0.30 + bass * 0.20 + pluck * 0.65 + celesta + shaker * 0.5
        elif sid == "s05_baby_zombie_villager":
            # Darker sneaky minor tension groove
            val = lp_pad * 0.22 + bass * 0.30 + pluck * 0.65 + kick * 0.7 + shaker * 0.5
        elif sid in ("s06_chicken_stack", "s07_diamond_armor", "s08_markus_impossible"):
            # Layered full groove stacking rhythm + shimmering octave harmony
            layer_boost = 1.0 if sid == "s06_chicken_stack" else 1.22
            val = (lp_pad * 0.24 + bass * 0.30 + pluck * 1.05 * layer_boost + kick + snare + shaker * 1.2)
        elif sid == "s09_slot_cascade":
            # Accelerating 16th-note tension riser
            s_prog = max(0.0, min(1.0, (t - s_st) / max(0.2, s_en - s_st)))
            r_note = chord_freqs[sixteenth_idx % 4] * (1.0 + 0.18 * s_prog)
            arp = math.sin(2.0 * math.pi * r_note * t) * math.exp(-sixteenth_t * 20.0) * 0.18
            val = lp_pad * 0.26 + bass * 0.32 + arp + kick * 1.1 + snare + shaker * 1.3
        elif sid == "s10_thirty_two_zeros":
            # Grand boss chord swell + triumphant brass fifths
            val = lp_pad * 0.42 + bass * 0.36 + pluck * 1.1 + kick * 1.15 + snare * 1.1
        elif sid == "s11_spyglass_cta":
            # Warm uplifting adventure outro
            val = lp_pad * 0.24 + bass * 0.26 + pluck * 0.9 + kick * 0.75 + snare * 0.7 + shaker * 0.9
        else:
            # Shot 12 banned mob dark suspense drone + heartbeat + horror riser
            s_prog = max(0.0, min(1.0, (t - s_st) / max(0.2, s_en - s_st)))
            drone = math.sin(2.0 * math.pi * 61.74 * t) * 0.34 + math.sin(2.0 * math.pi * 92.50 * t) * 0.16
            riser = math.sin(2.0 * math.pi * (185.0 + 360.0 * (s_prog ** 1.7)) * t) * (0.04 + 0.14 * s_prog)
            hb = kick * 1.1 if (beat_in_bar in (0, 2)) else 0.0
            val = drone + riser + hb

        if muted:
            val *= 0.08

        env = 1.0
        if t < 0.04:
            env *= t / 0.04
        elif t > final_speech_end - 0.10:
            env *= max(0.0, (final_speech_end + 0.05 - t) / 0.15)
        out[i] = val * env

    return out


def make_huss_pant(dur: float = 0.80) -> list[float]:
    """Synthesize 3 sharp rapid breathy boxing-exhale bursts ('huss, huss, huss')."""
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    rng = random.Random(909)
    lp = 0.0
    for st in (0.02, 0.28, 0.54):
        burst_len = 0.20
        for i in range(int(st * SAMPLE_RATE), min(n, int((st + burst_len) * SAMPLE_RATE))):
            dt = (i / SAMPLE_RATE) - st
            noise = rng.uniform(-1.0, 1.0)
            lp = 0.55 * lp + 0.45 * noise
            hiss = noise - lp
            chest = math.sin(2.0 * math.pi * (145.0 * math.exp(-dt * 12.0) + 75.0) * dt) * 0.22
            env = _envelope(dt, 0.008, 0.04, burst_len)
            out[i] += (hiss * 0.85 + lp * 0.25 + chest) * env
    return out


def make_huss_huss_6beat(dur: float = 1.40) -> list[float]:
    """Synthesize a snappy 6-beat rhythmic boxing-exhale burst ('huss-huss-huss x2', 1.40s)."""
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    rng = random.Random(910)
    lp = 0.0
    for st in (0.02, 0.24, 0.46, 0.68, 0.90, 1.12):
        burst_len = 0.17
        for i in range(int(st * SAMPLE_RATE), min(n, int((st + burst_len) * SAMPLE_RATE))):
            dt = (i / SAMPLE_RATE) - st
            noise = rng.uniform(-1.0, 1.0)
            lp = 0.50 * lp + 0.50 * noise
            hiss = noise - lp
            chest = math.sin(2.0 * math.pi * (165.0 * math.exp(-dt * 14.0) + 82.0) * dt) * 0.26
            env = _envelope(dt, 0.006, 0.035, burst_len)
            out[i] += (hiss * 0.90 + lp * 0.24 + chest) * env
    return out


def make_in_this_town_bgm(timing_path: Path) -> list[float]:
    """3-Act Weirdcore -> Comedy -> Phonk-lite BGM synced to timing.json with 2 hard mutes."""
    timing = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(timing.get("totalDuration", 39.0))
    scenes = {s["id"]: s for s in timing.get("scenes", [])}
    slots = timing.get("sfxSlots", [])

    s04 = scenes.get("s04_play_button_shatter", {"start": 11.0, "speechStart": 11.15, "end": 14.5})
    s08 = scenes.get("s08_huss_rage_peak", {"start": 27.5, "speechStart": 27.7, "end": 29.8})
    s09 = scenes.get("s09_algorithm_collage", {"start": 29.8, "end": 34.5})
    s11 = scenes.get("s11_minecraft_deepslate_tease", {"start": 35.5, "speechEnd": total_dur - 0.12, "end": total_dur})

    final_speech_end = float(s11.get("speechEnd", total_dur - 0.12))
    # Hard mute #1 (0.85s) right on "Here's the crazy part"
    m1_start = float(s04.get("speechStart", s04["start"])) - 0.05
    m1_end = m1_start + 0.85
    # Hard mute #2 (0.95s) right on the climax reveal / 2nd [SFX:HUSS] burst
    if len(slots) >= 2:
        m2_start = float(slots[1]["start"]) - 0.04
        m2_end = m2_start + 0.95
    else:
        m2_start = float(s08.get("speechStart", s08["start"]))
        m2_end = m2_start + 0.95

    act2_start = m1_end
    act3_start = float(s09["start"])
    tease_start = float(s11["start"])

    sr = BGM_SAMPLE_RATE
    n = int(sr * total_dur)
    out = [0.0] * n
    rng = random.Random(2026)

    # Dreamy weirdcore chords (Fmaj7 - Em7 - Dm7 - Cmaj7)
    weird_chords = [
        (174.61, 220.00, 261.63, 329.63),
        (164.81, 196.00, 246.94, 293.66),
        (146.83, 174.61, 220.00, 261.63),
        (130.81, 164.81, 196.00, 246.94),
    ]
    # Bouncy comedy bass roots
    comedy_roots = [130.81, 146.83, 164.81, 174.61]
    bpm = 122.0
    beat_sec = 60.0 / bpm
    eighth_sec = beat_sec * 0.5

    pad_lp = 0.0
    snare_lp = 0.0
    hat_lp = 0.0

    for i in range(n):
        t = i / float(sr)
        if t > final_speech_end + 0.05:
            out[i] = 0.0
            continue

        # True hard mute (-inf dB) on the two comedy/whisper drop-out beats
        if (m1_start <= t <= m1_end) or (m2_start <= t <= m2_end):
            out[i] = 0.0
            continue

        beat_idx = int(t / beat_sec)
        beat_t = t - beat_idx * beat_sec
        beat_in_bar = beat_idx % 4
        bar_idx = beat_idx // 4
        eighth_idx = int(t / eighth_sec)
        eighth_t = t - eighth_idx * eighth_sec

        noise = rng.uniform(-1.0, 1.0)
        hat_lp = 0.45 * hat_lp + 0.55 * noise
        hat = (noise - hat_lp) * math.exp(-eighth_t * 48.0) * 0.08
        snare_lp = 0.68 * snare_lp + 0.32 * noise
        snare = (
            (snare_lp * 0.6 + math.sin(2.0 * math.pi * 210.0 * beat_t) * 0.4)
            * math.exp(-beat_t * 24.0)
            * (0.20 if beat_in_bar in (1, 3) else 0.0)
        )
        kick = (
            math.sin(2.0 * math.pi * (120.0 * math.exp(-beat_t * 22.0) + 48.0) * beat_t)
            * math.exp(-beat_t * 13.0)
            * (0.36 if beat_in_bar in (0, 2) else 0.08)
        )

        val = 0.0
        if t < act2_start:
            # Act 1: Dreamy liminal weirdcore synth pad + subtle vibrato (-19 dB mix)
            chord = weird_chords[bar_idx % len(weird_chords)]
            vib = 1.0 + 0.004 * math.sin(2.0 * math.pi * 5.2 * t)
            pad_raw = sum(math.sin(2.0 * math.pi * (f * vib) * t) for f in chord) * 0.11
            pad_lp = 0.90 * pad_lp + 0.10 * pad_raw
            pulse = 0.65 + 0.35 * math.sin(2.0 * math.pi * (t / beat_sec) - math.pi / 2)
            spark = math.sin(2.0 * math.pi * chord[eighth_idx % 4] * 2.0 * t) * math.exp(-eighth_t * 10.0) * 0.06
            val = pad_lp * 1.45 * pulse + spark + kick * 0.45 + hat * 0.45
        elif t < act3_start:
            # Act 2: Bouncy comedic bassline + light drum groove (-20 dB mix)
            root = comedy_roots[bar_idx % len(comedy_roots)]
            step_mult = (1.0, 1.5, 1.25, 2.0)[eighth_idx % 4]
            bass = (
                math.sin(2.0 * math.pi * (root * 0.5) * t) * 0.55
                + math.sin(2.0 * math.pi * root * t) * 0.25
            ) * math.exp(-eighth_t * 7.5) * 0.42
            pluck = math.sin(2.0 * math.pi * (root * step_mult * 2.0) * t) * math.exp(-eighth_t * 13.0) * 0.13
            val = bass + pluck + kick * 0.85 + snare * 0.80 + hat * 0.95
        elif t < tease_start:
            # Act 3: Cheeky phonk-lite cowbell + energetic swell (-17 dB mix)
            root = comedy_roots[(bar_idx + 1) % len(comedy_roots)]
            cow_f = (540.0, 800.0, 540.0, 960.0)[eighth_idx % 4]
            cowbell = (
                math.sin(2.0 * math.pi * cow_f * t) * 0.55
                + math.sin(2.0 * math.pi * (cow_f * 1.48) * t) * 0.30
            ) * math.exp(-eighth_t * 18.0) * (0.14 if eighth_idx % 2 == 0 else 0.08)
            sub = math.tanh(math.sin(2.0 * math.pi * (root * 0.5) * t) * 1.8) * 0.24
            val = sub + cowbell + kick * 1.15 + snare * 0.95 + hat * 1.1
        else:
            # Part 2 Minecraft deepslate tease: dark cave drone + riser -> hard cutoff on "spawning"
            prog = max(0.0, min(1.0, (t - tease_start) / max(0.2, final_speech_end - tease_start)))
            drone = math.sin(2.0 * math.pi * 61.74 * t) * 0.30 + math.sin(2.0 * math.pi * 92.50 * t) * 0.14
            riser = math.sin(2.0 * math.pi * (165.0 + 380.0 * (prog ** 1.8)) * t) * (0.04 + 0.16 * prog)
            val = drone + riser

        # Short micro-fades right around hard drop-outs so zero audio click occurs
        env = 1.0
        if t < 0.03:
            env *= t / 0.03
        elif t > final_speech_end - 0.08:
            env *= max(0.0, (final_speech_end + 0.05 - t) / 0.13)
        out[i] = val * env

    return out


ROBLOX_PARODY_GENERATORS = {
    **BASE_GENERATORS,
    "huss_pant.wav": (make_huss_pant, 0.72),
    "huss_huss.wav": (make_huss_huss_6beat, 0.76),
    "counter_tick.wav": (lambda: make_tick(1480.0, 0.10, 901), 0.56),
    "heart_ding.wav": (lambda: make_tick(1568.0, 0.14, 902), 0.58),
    "heart_ding_2.wav": (lambda: make_tick(1975.5, 0.14, 903), 0.58),
    "record_scratch.wav": (make_record_scratch, 0.68),
    "plastic_shatter.wav": (make_armor_clanks, 0.70),
    "comic_pop.wav": (make_bonk_pop, 0.66),
    "blind_snick.wav": (make_block_click, 0.58),
    "basketball_boing.wav": (make_bonk_pop, 0.70),
    "paper_crinkle.wav": (make_paper_flick, 0.62),
    "rage_boom.wav": (make_dark_drop, 0.76),
    "algorithm_boom.wav": (make_mega_explosion, 0.78),
    "cta_chime.wav": (make_crystal_chime, 0.60),
    "cave_riser.wav": (make_standoff_whistle, 0.66),
}


RAREST_MOB_GENERATORS = {
    **BASE_GENERATORS,
    "mystery_swell.wav": (make_chime_swell, 0.54),
    "sparkle_chime.wav": (make_crystal_chime, 0.56),
    "sheep_baa.wav": (make_sheep_baa, 0.60),
    "cartoon_bonk.wav": (make_bonk_pop, 0.72),
    "buzzer.wav": (make_buzzer_nope, 0.62),
    "heart_ding.wav": (lambda: make_tick(1568.0, 0.14, 803), 0.56),
    "heart_ding_2.wav": (lambda: make_tick(1975.5, 0.14, 804), 0.56),
    "water_splash.wav": (make_water_splash, 0.62),
    "axolotl_squeak.wav": (make_blub_squeak, 0.58),
    "heavy_drum.wav": (make_dark_drop, 0.72),
    "zombie_groan.wav": (make_comic_growl, 0.56),
    "chicken_cluck.wav": (make_chicken_cluck, 0.60),
    "heavy_thud.wav": (make_key_thunk, 0.68),
    "slot_click.wav": (make_block_click, 0.58),
    "armor_clanks.wav": (make_armor_clanks, 0.68),
    "sword_swish.wav": (make_sword_swish, 0.64),
    "pc_spark.wav": (make_rift_tear, 0.66),
    "dramatic_sting.wav": (make_synth_stab, 0.70),
    "slot_spin.wav": (make_tape_rewind_zip, 0.58),
    "massive_bass_drop.wav": (make_mega_explosion, 0.80),
    "choir_hit.wav": (make_chime_swell, 0.62),
    "spyglass_click.wav": (make_shutter_snap, 0.58),
    "horror_riser.wav": (make_standoff_whistle, 0.62),
}


NETHER_BED_GENERATORS = {
    **BASE_GENERATORS,
    "bed_click.wav": (make_block_click, 0.58),
    "fuse_zip.wav": (lambda: make_creeper_hiss(0.75), 0.56),
    "tnt_boom.wav": (make_mega_explosion, 0.84),
    "record_scratch.wav": (make_record_scratch, 0.64),
    "villager_snore.wav": (make_villager_snore, 0.64),
    "lullaby_chime.wav": (make_chime_swell, 0.56),
    "steam_whistle.wav": (make_steam_whistle, 0.62),
    "sub_boom.wav": (make_dark_drop, 0.74),
    "comic_growl.wav": (make_comic_growl, 0.58),
    "morning_chime.wav": (make_chime_swell, 0.56),
    "clock_rattle.wav": (lambda: make_tick(1420.0, 0.14, 705), 0.54),
    "electric_zap.wav": (make_rift_tear, 0.64),
    "polite_boop.wav": (make_bonk_pop, 0.56),
    "swat_whoosh.wav": (lambda: make_whoosh(0.24, 706, 0.52), 0.60),
    "button_clack.wav": (make_key_thunk, 0.66),
    "sunglasses_shing.wav": (make_sunglasses_shing, 0.62),
    "craft_thunk.wav": (make_key_clack, 0.58),
    "kaching.wav": (make_kaching, 0.62),
    "dragon_roar.wav": (make_dragon_roar, 0.68),
    "mega_explosion.wav": (make_mega_explosion, 0.86),
    "pillow_poof.wav": (make_pillow_poof, 0.62),
    "whoosh_whip.wav": (lambda: make_whoosh(0.22, 707, 0.54), 0.58),
}


ENDERMAN_GENERATORS = {
    **BASE_GENERATORS,
    "enderman_screech_rev.wav": (make_enderman_screech_rev, 0.72),
    "teleport_vwoop.wav": (make_teleport_vwoop, 0.68),
    "slap_pow.wav": (make_slap_pow, 0.80),
    "slide_whistle_down.wav": (make_slide_whistle_down, 0.60),
    "tape_rewind_zip.wav": (make_tape_rewind_zip, 0.60),
    "cricket_chirp.wav": (make_cricket_chirp, 0.56),
    "standoff_whistle.wav": (make_standoff_whistle, 0.56),
    "run_patter.wav": (make_run_patter, 0.62),
    "sub_boom.wav": (make_dark_drop, 0.72),
    "record_scratch.wav": (make_record_scratch, 0.60),
    "cartoon_chime.wav": (make_chime_swell, 0.56),
    "clock_tick.wav": (lambda: make_tick(1280.0, 0.09, 610), 0.50),
    "mic_click.wav": (make_block_click, 0.52),
    "steam_whistle.wav": (make_steam_whistle, 0.60),
    "heartbeat_thump.wav": (make_heartbeat_echo, 0.66),
    "whoosh_whip.wav": (lambda: make_whoosh(0.22, 620, 0.55), 0.56),
}


def make_giant_zombie_bgm(timing_path: Path) -> list[float]:
    """3-act Minecraft mystery -> Shot 7 hard silence -> quirky bass -> climax synth swell."""
    timing = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(timing["totalDuration"])
    scenes = {s["id"]: s for s in timing["scenes"]}
    sr = BGM_SAMPLE_RATE
    n = int(sr * total_dur)
    out = [0.0] * n

    s07 = scenes.get("s07", {"start": 19.866, "end": 22.317})
    s08 = scenes.get("s08", {"start": 22.317, "end": 25.846})
    s10 = scenes.get("s10", {"start": 28.437, "end": total_dur})
    mute_start = float(s07["start"])
    mute_end = min(float(s07["end"]), mute_start + 1.15)
    act2_start = float(s08["start"])
    act3_start = float(s10["start"])
    hard_cut_at = max(0.0, total_dur - 0.04)

    # C-minor curious marimba pulse (Act 1), quirky bassline (Act 2), heroic synth swell (Act 3)
    act1_notes = [261.63, 311.13, 392.00, 311.13, 233.08, 293.66, 349.23, 293.66]
    act2_bass = [130.81, 130.81, 155.56, 130.81, 116.54, 116.54, 146.83, 123.47]
    beat_sec = 0.25  # 120 BPM upbeat 8th-note groove

    for i in range(n):
        t = i / sr
        if t >= hard_cut_at:
            continue
        # Hard -inf dB silence mute right on "Even weirder, Mojang erased its entire brain."
        if mute_start <= t < mute_end:
            continue

        sample = 0.0
        step = int(t / beat_sec)
        local_t = t - step * beat_sec

        if t < mute_start:
            # Act 1: curious playful marimba-mystery pulse
            freq = act1_notes[step % len(act1_notes)]
            env = math.exp(-local_t * 14.0) * min(1.0, local_t / 0.005)
            marimba = math.sin(2.0 * math.pi * freq * t) + 0.28 * math.sin(4.0 * math.pi * freq * t)
            sub_pulse = 0.35 * math.sin(2.0 * math.pi * (freq * 0.5) * t) * math.exp(-local_t * 9.0)
            tick = (0.06 if step % 2 == 0 else 0.03) * math.sin(2.0 * math.pi * 880.0 * t) * math.exp(-local_t * 50.0)
            sample = (0.28 * marimba * env + sub_pulse * 0.45 + tick) * 0.72
        elif t < act3_start:
            # Act 2: quirky deadpan bassline (quiet fill between s07 mute and climax)
            if t < act2_start:
                # Sparse hollow tick during end of brain-removal gag
                sample = 0.06 * math.sin(2.0 * math.pi * 392.0 * t) * math.exp(-local_t * 28.0)
            else:
                freq = act2_bass[step % len(act2_bass)]
                env = math.exp(-local_t * 10.0) * min(1.0, local_t / 0.006)
                bass = math.sin(2.0 * math.pi * freq * t) + 0.35 * math.sin(4.0 * math.pi * freq * t)
                pluck = 0.22 * math.sin(2.0 * math.pi * (freq * 4.0) * t) * math.exp(-local_t * 22.0)
                sample = (0.36 * bass * env + pluck) * 0.65
        else:
            # Act 3: energetic cinematic synth swell building into stomp climax
            prog = min(1.0, (t - act3_start) / max(0.2, hard_cut_at - act3_start))
            gain = 0.58 + 0.44 * prog
            f1 = 65.41  # C2
            f2 = 130.81  # C3
            f3 = 196.00  # G3
            f4 = 261.63 * (1.0 + 0.02 * prog)
            swell = (
                0.38 * math.sin(2.0 * math.pi * f1 * t)
                + 0.28 * math.sin(2.0 * math.pi * f2 * t)
                + 0.18 * math.sin(2.0 * math.pi * f3 * t)
                + 0.14 * math.sin(2.0 * math.pi * f4 * t)
            )
            pulse = 0.20 * math.sin(2.0 * math.pi * 130.81 * t) * math.exp(-local_t * 11.0)
            sample = (swell + pulse) * gain * 0.85

        out[i] = _clamp(sample)

    return out


GIANT_ZOMBIE_GENERATORS = {
    **BASE_GENERATORS,
    "colossus_boom.wav": (make_dark_drop, 0.78),
    "metallic_slam.wav": (make_key_thunk, 0.82),
    "buzzer_sting.wav": (make_buzzer_nope, 0.66),
    "heart_ding_1.wav": (lambda: make_tick(1568.0, 0.14, 901), 0.58),
    "heart_ding_2.wav": (lambda: make_tick(1975.5, 0.14, 902), 0.58),
    "heart_pop_chime.wav": (make_crystal_chime, 0.62),
    "launch_whistle.wav": (make_slide_whistle_down, 0.60),
    "keyboard_clacks.wav": (make_key_clack, 0.62),
    "electric_short.wav": (make_rift_tear, 0.68),
    "spawner_rattle.wav": (lambda: make_tick(880.0, 0.12, 903), 0.56),
    "record_scratch.wav": (make_record_scratch, 0.66),
    "hollow_lid_pop.wav": (make_lid_pop_tnt, 0.64),
    "cartoon_plop.wav": (make_bonk_pop, 0.62),
    "summon_zap.wav": (make_rift_tear, 0.68),
    "cricket_chirp.wav": (make_cricket_chirp, 0.56),
    "wooden_knock.wav": (make_block_click, 0.60),
    "sunglasses_shing.wav": (make_sunglasses_shing, 0.64),
    "mischievous_chime.wav": (make_chime_swell, 0.58),
    "eyes_powerup.wav": (make_standoff_whistle, 0.68),
    "ground_stomp.wav": (make_mega_explosion, 0.84),
    "synth_hit.wav": (make_synth_stab, 0.72),
}


def make_gta_diorama_bgm(timing_path: Path) -> list[float]:
    """3-act neon synth-crime groove -> Shot 5 vinyl-stop silence -> chase -> Vice swell."""
    timing = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(timing["totalDuration"])
    scenes = {s["id"]: s for s in timing["scenes"]}
    sr = BGM_SAMPLE_RATE
    n = int(sr * total_dur)
    out = [0.0] * n

    s05 = scenes.get("s05", {"start": 15.1405, "end": 16.7086})
    s06 = scenes.get("s06", {"start": 16.7086, "end": 20.8839})
    s10 = scenes.get("s10", {"start": 29.4466, "end": total_dur})
    mute_start = float(s05["start"])
    mute_end = min(float(s05["end"]), mute_start + 1.15)
    act2_start = float(s06["start"])
    act3_start = float(s10["start"])
    hard_cut_at = max(0.0, total_dur - 0.04)

    # A-minor retro synthwave arpeggio / driving bassline
    bass_act1 = [110.0, 110.0, 130.81, 110.0, 98.0, 98.0, 123.47, 103.83]
    bass_act2 = [110.0, 164.81, 110.0, 196.0, 130.81, 164.81, 146.83, 123.47]
    beat_sec = 0.22  # ~136 BPM snappy chase pulse

    for i in range(n):
        t = i / sr
        if t >= hard_cut_at:
            continue
        if mute_start <= t < mute_end:
            continue

        step = int(t / beat_sec)
        local_t = t - step * beat_sec
        sample = 0.0

        if t < mute_start:
            f = bass_act1[step % len(bass_act1)]
            env = math.exp(-local_t * 11.0) * min(1.0, local_t / 0.005)
            saw_like = math.sin(2 * math.pi * f * t) + 0.45 * math.sin(4 * math.pi * f * t) + 0.22 * math.sin(6 * math.pi * f * t)
            arp = 0.14 * math.sin(2 * math.pi * (f * 4.0) * t) * math.exp(-local_t * 18.0)
            kick = 0.26 * math.sin(2 * math.pi * (55.0 + 70.0 * math.exp(-local_t * 32.0)) * t) * math.exp(-local_t * 16.0) if step % 2 == 0 else 0.0
            sample = (0.34 * saw_like * env + arp + kick) * 0.68
        elif t < act3_start:
            if t < act2_start:
                sample = 0.0
            else:
                f = bass_act2[step % len(bass_act2)]
                env = math.exp(-local_t * 13.0) * min(1.0, local_t / 0.004)
                bass = math.sin(2 * math.pi * f * t) + 0.48 * math.sin(4 * math.pi * f * t)
                hat = 0.06 * math.sin(2 * math.pi * 2400.0 * t) * math.exp(-local_t * 55.0)
                siren_lfo = 0.05 * math.sin(2 * math.pi * (620.0 + 180.0 * math.sin(2 * math.pi * 1.8 * t)) * t)
                sample = (0.36 * bass * env + hat + siren_lfo) * 0.72
        else:
            prog = min(1.0, (t - act3_start) / max(0.2, hard_cut_at - act3_start))
            gain = 0.62 + 0.42 * prog
            chord = (
                0.34 * math.sin(2 * math.pi * 110.0 * t)
                + 0.24 * math.sin(2 * math.pi * 164.81 * t)
                + 0.20 * math.sin(2 * math.pi * 220.0 * t)
                + 0.16 * math.sin(2 * math.pi * 261.63 * t)
                + 0.12 * math.sin(2 * math.pi * 329.63 * (1.0 + 0.015 * prog) * t)
            )
            pulse = 0.22 * math.sin(2 * math.pi * 110.0 * t) * math.exp(-local_t * 12.0)
            sample = (chord + pulse) * gain * 0.85

        out[i] = _clamp(sample)

    return out


GTA_DIORAMA_GENERATORS = {
    **BASE_GENERATORS,
    "tire_screech.wav": (lambda: make_whoosh(0.32, 951, 0.70), 0.56),
    "brick_crash.wav": (make_mega_explosion, 0.84),
    "string_zip.wav": (make_tape_rewind_zip, 0.62),
    "pin_thunk.wav": (make_key_thunk, 0.74),
    "sleepy_engine.wav": (make_comic_growl, 0.48),
    "heart_ding_1.wav": (lambda: make_tick(1568.0, 0.14, 952), 0.58),
    "heart_ding_2.wav": (lambda: make_tick(1975.5, 0.14, 953), 0.58),
    "stamp_slam_1.wav": (make_key_thunk, 0.78),
    "stamp_slam_2.wav": (make_slap_pow, 0.78),
    "stamp_slam_3.wav": (make_dark_drop, 0.78),
    "vinyl_stop.wav": (make_record_scratch, 0.68),
    "wire_snap_zap.wav": (make_rift_tear, 0.72),
    "siren_wail.wav": (make_standoff_whistle, 0.64),
    "donut_squeal.wav": (lambda: make_whoosh(0.38, 954, 0.64), 0.58),
    "chaos_bonk.wav": (make_bonk_pop, 0.64),
    "wrench_clatter.wav": (make_block_click, 0.62),
    "mischievous_chime.wav": (make_chime_swell, 0.60),
    "table_flip_whoosh.wav": (lambda: make_whoosh(0.42, 955, 0.52), 0.68),
    "synth_riser.wav": (make_sunglasses_shing, 0.64),
    "empire_bass_drop.wav": (make_mega_explosion, 0.82),
    "coin_star_chime.wav": (make_kaching, 0.66),
    "comic_boing.wav": (make_rubber_boing, 0.68),
    "siren_bloop.wav": (make_blub_squeak, 0.58),
}


# ===== Style 02: Tactile Macro Cutaway Foley & 3-Act Marimba/Pizzicato BGM =====


def make_ceramic_slice() -> list[float]:
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1021)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        lp = 0.25 * lp + 0.75 * rng.uniform(-1.0, 1.0)
        shing = (
            math.sin(2.0 * math.pi * (2400.0 + 1800.0 * (1.0 - p)) * t) * 0.35
            + math.sin(2.0 * math.pi * (4100.0 - 1200.0 * p) * t) * 0.22
        ) * _envelope(t, 0.004, 0.095, dur)
        scrape = lp * _envelope(t, 0.015, 0.14, dur) * 0.55
        out.append(shing + scrape)
    return out


def make_gear_ticks(count: int = 8, spacing: float = 0.22, seed: int = 1022) -> list[float]:
    dur = count * spacing + 0.12
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    rng = random.Random(seed)
    for k in range(count):
        st = int(k * spacing * SAMPLE_RATE)
        pitch = 1620.0 if k % 2 == 0 else 1280.0
        hit_n = int(0.055 * SAMPLE_RATE)
        for j in range(min(hit_n, n - st)):
            dt = j / SAMPLE_RATE
            sig = (
                math.sin(2.0 * math.pi * pitch * dt) * 0.55
                + math.sin(2.0 * math.pi * pitch * 2.4 * dt) * 0.25
                + rng.uniform(-1.0, 1.0) * 0.35
            ) * _envelope(dt, 0.0004, 0.009, 0.055)
            out[st + j] += sig
    return out


def make_clay_plop() -> list[float]:
    dur = 0.19
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 160.0 + 190.0 * math.sin(min(1.0, t / 0.065) * math.pi)
        body = math.sin(2.0 * math.pi * f * t) * _envelope(t, 0.002, 0.048, dur)
        out.append(body)
    return out


def make_dry_oink() -> list[float]:
    dur = 0.28
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f = 220.0 + 150.0 * math.sin(p * math.pi) + 28.0 * math.sin(2.0 * math.pi * 24.0 * t)
        sig = (
            math.sin(2.0 * math.pi * f * t) * 0.65
            + math.sin(2.0 * math.pi * f * 2.0 * t) * 0.28
            + math.sin(2.0 * math.pi * f * 3.0 * t) * 0.15
        ) * _envelope(t, 0.015, 0.095, dur)
        out.append(sig)
    return out


def make_mech_key_clack(seed: int = 1025, pitch: float = 1150.0) -> list[float]:
    dur = 0.11
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(seed)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        down = (math.sin(2.0 * math.pi * pitch * t) * 0.5 + rng.uniform(-1.0, 1.0) * 0.65) * _envelope(t, 0.0004, 0.007, dur)
        dt = max(0.0, t - 0.042)
        up = (math.sin(2.0 * math.pi * (pitch * 0.72) * dt) * 0.4 + rng.uniform(-1.0, 1.0) * 0.45) * _envelope(dt, 0.0004, 0.008, dur - 0.042) if t >= 0.042 else 0.0
        out.append(down + up)
    return out


def make_mag_snap_seq() -> list[float]:
    dur = 2.65
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    rng = random.Random(1028)
    for k in range(11):
        st = int((k * 0.21 + 0.03) * SAMPLE_RATE)
        base_f = 420.0 + k * 42.0
        hit_n = int(0.09 * SAMPLE_RATE)
        for j in range(min(hit_n, n - st)):
            dt = j / SAMPLE_RATE
            sig = (
                math.sin(2.0 * math.pi * (base_f * math.exp(-dt * 26.0) + 180.0) * dt) * 0.68
                + rng.uniform(-1.0, 1.0) * _envelope(dt, 0.0004, 0.005, 0.09) * 0.55
            ) * _envelope(dt, 0.0006, 0.022, 0.09)
            out[st + j] += sig
    return out


def make_clunk_swap() -> list[float]:
    dur = 0.34
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1029)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        c1 = (math.sin(2.0 * math.pi * 195.0 * t) * 0.7 + rng.uniform(-1.0, 1.0) * 0.45) * _envelope(t, 0.001, 0.032, dur)
        dt = max(0.0, t - 0.14)
        c2 = (math.sin(2.0 * math.pi * 270.0 * dt) * 0.75 + rng.uniform(-1.0, 1.0) * 0.45) * _envelope(dt, 0.001, 0.04, dur - 0.14) if t >= 0.14 else 0.0
        out.append(c1 + c2)
    return out


def make_spring_twang() -> list[float]:
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 340.0 + 95.0 * math.sin(2.0 * math.pi * 22.0 * t) * math.exp(-t * 4.5)
        sig = (math.sin(2.0 * math.pi * f * t) + 0.35 * math.sin(2.0 * math.pi * f * 2.0 * t)) * _envelope(t, 0.002, 0.16, dur)
        out.append(sig)
    return out


def make_clay_ratchet() -> list[float]:
    dur = 1.95
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    rng = random.Random(1031)
    for k in range(8):
        st = int((k * 0.21) * SAMPLE_RATE)
        pf = 260.0 + k * 58.0
        for j in range(min(int(0.095 * SAMPLE_RATE), n - st)):
            dt = j / SAMPLE_RATE
            out[st + j] += (
                math.sin(2.0 * math.pi * pf * dt) * 0.65
                + rng.uniform(-1.0, 1.0) * 0.35
            ) * _envelope(dt, 0.001, 0.022, 0.095)
    # Final cartoon pop!
    ps = int(1.68 * SAMPLE_RATE)
    for j in range(min(int(0.16 * SAMPLE_RATE), n - ps)):
        dt = j / SAMPLE_RATE
        out[ps + j] += math.sin(2.0 * math.pi * (420.0 + 520.0 * math.exp(-dt * 20.0)) * dt) * _envelope(dt, 0.001, 0.04, 0.16)
    return out


def make_tiny_feet_taps() -> list[float]:
    dur = 0.72
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    rng = random.Random(1032)
    for k, off in enumerate([0.0, 0.16, 0.31, 0.46]):
        st = int(off * SAMPLE_RATE)
        p = 1480.0 + k * 90.0
        for j in range(min(int(0.06 * SAMPLE_RATE), n - st)):
            dt = j / SAMPLE_RATE
            out[st + j] += (math.sin(2.0 * math.pi * p * dt) * 0.65 + rng.uniform(-1.0, 1.0) * 0.45) * _envelope(dt, 0.0005, 0.011, 0.06)
    return out


def make_clay_carve() -> list[float]:
    dur = 0.46
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1033)
    lp1 = lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp1 = 0.45 * lp1 + 0.55 * rng.uniform(-1.0, 1.0)
        lp2 = 0.85 * lp2 + 0.15 * lp1
        scritch = (lp1 - lp2) * (0.65 + 0.35 * math.sin(2.0 * math.pi * 16.0 * t)) * _envelope(t, 0.02, 0.18, dur)
        out.append(scritch)
    return out


def make_dry_leaf_crunch() -> list[float]:
    dur = 1.65
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1034)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.35 * lp + 0.65 * rng.uniform(-1.0, 1.0)
        crackle = (1.0 if rng.random() > 0.94 else 0.2) * lp
        env = math.sin(min(1.0, t / dur) * math.pi) ** 0.7
        out[i] += crackle * env * 0.55
    # Domino tile clicks sweeping down
    for k in range(14):
        st = int((k * 0.105 + 0.04) * SAMPLE_RATE)
        f = 920.0 - k * 28.0
        for j in range(min(int(0.055 * SAMPLE_RATE), n - st)):
            dt = j / SAMPLE_RATE
            out[st + j] += math.sin(2.0 * math.pi * f * dt) * _envelope(dt, 0.0005, 0.011, 0.055) * 0.45
    return out


def make_tnt_thunk() -> list[float]:
    dur = 0.32
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1035)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 135.0 * math.exp(-t * 14.0) + 52.0
        out.append((math.sin(2.0 * math.pi * f * t) * 0.92 + rng.uniform(-1.0, 1.0) * _envelope(t, 0.0005, 0.012, dur) * 0.4) * _envelope(t, 0.002, 0.085, dur))
    return out


def make_redstone_zzzt() -> list[float]:
    dur = 0.38
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1036)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        buzz = math.sin(2.0 * math.pi * 180.0 * t) + 0.65 * math.sin(2.0 * math.pi * 540.0 * t)
        zap = rng.uniform(-1.0, 1.0) * 0.45
        out.append((buzz * 0.45 + zap) * _envelope(t, 0.005, 0.14, dur))
    return out


def make_fuse_hiss(dur: float = 0.72, swell: bool = False, seed: int = 1037) -> list[float]:
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(seed)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        lp = 0.30 * lp + 0.70 * rng.uniform(-1.0, 1.0)
        crackle = (1.6 if rng.random() > 0.985 else 0.75) * (rng.uniform(-1.0, 1.0) - lp)
        env = (0.28 + 0.72 * p) if swell else math.sin(min(1.0, p) * math.pi) ** 0.4
        out.append(crackle * env * _envelope(t, 0.015, dur * 0.95, dur))
    return out


def make_detonation_thoom() -> list[float]:
    dur = 1.65
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1038)
    lp1 = lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        sub_f = 128.0 * math.exp(-t * 4.2) + 32.0
        sub = math.sin(2.0 * math.pi * sub_f * t) * _envelope(t, 0.003, 0.52, dur) * 0.95
        lp1 = 0.88 * lp1 + 0.12 * rng.uniform(-1.0, 1.0)
        lp2 = 0.92 * lp2 + 0.08 * lp1
        rumble = lp2 * 1.6 * _envelope(t, 0.01, 0.78, dur)
        out.append(sub + rumble)
    return out


def make_debris_clatter() -> list[float]:
    dur = 1.65
    n = int(SAMPLE_RATE * dur)
    out = [0.0] * n
    rng = random.Random(1039)
    for k in range(28):
        st = int((0.06 + (rng.random() ** 1.35) * 1.32) * SAMPLE_RATE)
        pitch = 380.0 + rng.random() * 1150.0
        amp = 0.25 + rng.random() * 0.48
        for j in range(min(int(0.065 * SAMPLE_RATE), n - st)):
            dt = j / SAMPLE_RATE
            out[st + j] += (math.sin(2.0 * math.pi * pitch * dt) * 0.58 + rng.uniform(-1.0, 1.0) * 0.42) * _envelope(dt, 0.0005, 0.012, 0.065) * amp
    return out


def make_smoke_puff() -> list[float]:
    dur = 0.52
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(1040)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.78 * lp + 0.22 * rng.uniform(-1.0, 1.0)
        out.append(lp * _envelope(t, 0.04, 0.18, dur))
    return out


def make_cutaway_creeper_bgm(timing_path: Path) -> list[float]:
    """Minimalist precision curiosity bed: marimba + clock pulse -> mute #1 -> pizzicato -> mute #2 -> pulse."""
    data = json.loads(timing_path.read_text(encoding="utf-8"))
    total_dur = float(data["totalDuration"])
    scenes = {s["id"]: s for s in data["scenes"]}
    sr = BGM_SAMPLE_RATE
    n = int(sr * total_dur)
    out = [0.0] * n

    s05 = scenes.get("s05", {"start": 13.2458, "end": 16.9333})
    s06 = scenes.get("s06", {"start": 16.9333, "end": 22.1583})
    s11 = scenes.get("s11", {"start": 33.6833, "end": 37.4207})

    # Drop-Out #1: hard -inf dB silence on "he accidentally swapped its height and length"
    mute1_s = float(s05["start"]) + 1.32
    mute1_e = float(s06["start"])
    # Drop-Out #2: micro-silence right before detonation
    mute2_s = float(s11["start"]) - 0.65
    mute2_e = float(s11["start"])
    hard_cut_at = max(0.0, total_dur - 0.06)

    # D-minor curious marimba / pizzicato motifs
    marimba_act1 = [293.66, 349.23, 440.0, 349.23, 329.63, 293.66, 261.63, 329.63]
    pizz_act2 = [293.66, 440.0, 349.23, 523.25, 440.0, 392.0, 349.23, 329.63]
    step_sec = 0.28

    for i in range(n):
        t = i / sr
        if t >= hard_cut_at:
            continue
        if mute1_s <= t < mute1_e:
            continue
        if mute2_s <= t < mute2_e:
            continue

        step = int(t / step_sec)
        lt = t - step * step_sec
        sample = 0.0

        if t < mute1_s:
            # Act 1: soft plucked marimba + precision clockwork tick
            f = marimba_act1[step % len(marimba_act1)]
            mar = (math.sin(2.0 * math.pi * f * lt) + 0.25 * math.sin(2.0 * math.pi * f * 4.0 * lt) * math.exp(-lt * 24.0)) * math.exp(-lt * 9.5) * min(1.0, lt / 0.005)
            tick = math.sin(2.0 * math.pi * (1650.0 if step % 2 == 0 else 1240.0) * lt) * math.exp(-lt * 65.0) * 0.14
            sample = mar * 0.42 + tick
        elif t < mute2_s:
            # Act 2: curious pizzicato + gentle rising tension tick
            f = pizz_act2[step % len(pizz_act2)]
            pizz = (math.sin(2.0 * math.pi * f * lt) + 0.42 * math.sin(2.0 * math.pi * f * 2.0 * lt) * math.exp(-lt * 14.0)) * math.exp(-lt * 13.0) * min(1.0, lt / 0.003)
            bass = math.sin(2.0 * math.pi * (f * 0.25) * t) * math.exp(-lt * 7.0) * 0.26
            tick = math.sin(2.0 * math.pi * 1820.0 * lt) * math.exp(-lt * 70.0) * (0.16 if step % 2 == 0 else 0.08)
            sample = (pizz * 0.46 + bass + tick) * 0.92
        else:
            # Act 3: warm low cinematic pulse resolving cleanly into hard cut
            prog = min(1.0, (t - mute2_e) / max(0.2, hard_cut_at - mute2_e))
            sub = (math.sin(2.0 * math.pi * 73.42 * t) * 0.55 + math.sin(2.0 * math.pi * 146.83 * t) * 0.28) * (0.72 + 0.28 * math.sin(2.0 * math.pi * 1.8 * t))
            pad = (math.sin(2.0 * math.pi * 220.0 * t) + math.sin(2.0 * math.pi * 293.66 * t)) * 0.14
            sample = (sub + pad) * (0.78 - 0.18 * prog)

        out[i] = _clamp(sample)

    return out


CUTAWAY_CREEPER_GENERATORS = {
    "ceramic_slice.wav": (make_ceramic_slice, 0.72),
    "gear_ticks.wav": (lambda: make_gear_ticks(10, 0.24, 1022), 0.52),
    "clay_plop.wav": (make_clay_plop, 0.70),
    "dry_oink.wav": (make_dry_oink, 0.62),
    "mech_key_1.wav": (lambda: make_mech_key_clack(1025, 1180.0), 0.64),
    "mech_key_2.wav": (lambda: make_mech_key_clack(1026, 1060.0), 0.64),
    "mech_key_3.wav": (lambda: make_mech_key_clack(1027, 1260.0), 0.64),
    "ui_axis_ping.wav": (lambda: make_tick(1568.0, 0.16, 1024), 0.54),
    "mag_snap_seq.wav": (make_mag_snap_seq, 0.68),
    "clunk_swap.wav": (make_clunk_swap, 0.76),
    "spring_twang.wav": (make_spring_twang, 0.62),
    "clay_ratchet.wav": (make_clay_ratchet, 0.74),
    "tiny_feet_taps.wav": (make_tiny_feet_taps, 0.62),
    "irc_bloop.wav": (lambda: make_tick(980.0, 0.15, 1041), 0.60),
    "clay_carve.wav": (make_clay_carve, 0.62),
    "dry_leaf_crunch.wav": (make_dry_leaf_crunch, 0.66),
    "tnt_thunk.wav": (make_tnt_thunk, 0.78),
    "redstone_zzzt.wav": (make_redstone_zzzt, 0.66),
    "fuse_tssss_short.wav": (lambda: make_fuse_hiss(0.68, False, 1037), 0.62),
    "fuse_tssss_swell.wav": (lambda: make_fuse_hiss(1.85, True, 1042), 0.68),
    "detonation_thoom.wav": (make_detonation_thoom, 0.88),
    "debris_clatter.wav": (make_debris_clatter, 0.72),
    "smoke_puff.wav": (make_smoke_puff, 0.50),
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate WAV sound effects for a video.")
    parser.add_argument("name", nargs="?", default=None, help="Video folder name under videos/")
    args = parser.parse_args()

    if args.name:
        out_dir = ROOT / "videos" / args.name / "video" / "assets" / "sfx"
    else:
        out_dir = ROOT / "video" / "assets" / "sfx"

    if args.name == "minecraft-4th-daimetion":
        gens = MC4D_GENERATORS
    elif args.name == "minecraft-creeper-accident":
        gens = MCCA_GENERATORS
    elif args.name == "enderman-reversed-voice":
        gens = ENDERMAN_GENERATORS
    elif args.name == "nether-bed-explosion-secret":
        gens = NETHER_BED_GENERATORS
    elif args.name == "rarest-minecraft-mob-bore":
        gens = RAREST_MOB_GENERATORS
    elif args.name == "in-this-town-roblox-parody":
        gens = ROBLOX_PARODY_GENERATORS
    elif args.name == "banned-minecraft-giant-zombie":
        gens = GIANT_ZOMBIE_GENERATORS
    elif args.name == "gta-maniac-cop-glitch":
        gens = GTA_DIORAMA_GENERATORS
    elif args.name == "creeper-broken-pig-cutaway":
        gens = CUTAWAY_CREEPER_GENERATORS
    else:
        gens = BASE_GENERATORS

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
    elif args.name == "minecraft-creeper-accident":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_creeper.wav",
                make_creeper_bgm(timing_path),
                target_peak=0.42,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")
    elif args.name == "enderman-reversed-voice":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_enderman.wav",
                make_enderman_bgm(timing_path),
                target_peak=0.40,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")
    elif args.name == "nether-bed-explosion-secret":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_nether_bed.wav",
                make_nether_bed_bgm(timing_path),
                target_peak=0.42,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")
    elif args.name == "rarest-minecraft-mob-bore":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_rarest_mob.wav",
                make_rarest_mob_bgm(timing_path),
                target_peak=0.48,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")
    elif args.name == "in-this-town-roblox-parody":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_in_this_town.wav",
                make_in_this_town_bgm(timing_path),
                target_peak=0.46,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")
    elif args.name == "banned-minecraft-giant-zombie":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_giant_zombie.wav",
                make_giant_zombie_bgm(timing_path),
                target_peak=0.44,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")
    elif args.name == "gta-maniac-cop-glitch":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_gta_diorama.wav",
                make_gta_diorama_bgm(timing_path),
                target_peak=0.44,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")
    elif args.name == "creeper-broken-pig-cutaway":
        timing_path = ROOT / "videos" / args.name / "data" / "timing.json"
        if timing_path.exists():
            bgm_path = _write_wav(
                out_dir,
                "bgm_cutaway_creeper.wav",
                make_cutaway_creeper_bgm(timing_path),
                target_peak=0.36,
                sample_rate=BGM_SAMPLE_RATE,
            )
            created.append(bgm_path)
            print(f"Created {bgm_path} ({bgm_path.stat().st_size} bytes)")

    print(f"Generated {len(created)} WAV files in {out_dir}")


if __name__ == "__main__":
    main()
