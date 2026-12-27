# Expressive Voice Narration & Story-Matched BGM Guide

> **Locked Standard — Primary Engine: Edge TTS (Single-Pass, Snappy Shorts Tuning + `[SFX:...]` Splice):** Generate continuous narration via `scripts/voice.sh <name>` using **`en-US-AndrewNeural`** (configurable via `EDGE_VOICE`), **`RATE="+10%"`**, and **`PITCH="+4Hz"`**. Tighten dead air losslessly so Word 1 lands at **`<= 0.15s`** and internal gaps `> 0.20s` compress to **`0.12s`**. Never let TTS read meme/panting sounds like `"huss, huss, huss"` — use **`[SFX:HUSS]`** markers spliced directly from `shared/sfx/huss_huss.mp3` (auto-generated via Edge TTS + FFmpeg if missing, or drop in your own clip).

---

## 1. Snappy Viral Shorts Defaults (`scripts/voice.sh`)

| Setting | Default | Env Override | Purpose |
| :--- | :--- | :--- | :--- |
| **Voice** | `en-US-AndrewNeural` | `EDGE_VOICE` (`en-US-GuyNeural`, etc.) | Crisp, deadpan-energetic viral Shorts narrator |
| **Rate** | **`+10%`** | `RATE` | High-retention Shorts pace (`~36–42s` target on tight scripts) |
| **Pitch** | **`+4Hz`** | `PITCH` | Bright, youthful energy (removes heavy documentary tone) |
| **Lead Trim** | `<= 0.15s` | — | Word 1 hits immediately (target `0.04s`) |
| **Internal Gap Cap** | `> 0.20s → 0.12s` | — | Lossless MP3-frame compaction so sentences flow seamlessly |
| **SFX Marker** | `[SFX:HUSS]` | drop `shared/sfx/huss_huss.mp3` | Splits narration ONLY around SFX; excluded from caption `words.json` |

### How `[SFX:HUSS]` Splicing Works
1. Place `[SFX:HUSS]` right inside `videos/<name>/script.txt` (and corresponding scene in `data/scenes.json`):
   ```text
   ...suddenly yelling, "In this town," [SFX:HUSS] One weird Roblox clip...
   ```
2. `scripts/voice.sh` runs **one continuous `edge-tts` pass per text span** between `[SFX:...]` markers (never sentence-by-sentence stitching!).
3. If **`shared/sfx/huss_huss.mp3`** is missing and `ffmpeg` is available, `scripts/voice.sh` auto-generates a ~`1.4s` 6-beat fallback (`"huss!"` via Edge TTS at `+45%` rate, `+16Hz` pitch, trimmed to `~0.19s`, repeated `3 + 0.14s gap + 3` with `0.02s` intra-beat spacing) before invoking `voice.py`. Dropping your own `shared/sfx/huss_huss.mp3` there overrides the fallback automatically.
4. `voice.py` transcodes `shared/sfx/huss_huss.mp3` via FFmpeg (`24 kHz 48 kbps mono MP3`, stripping stale `Xing`/`Info` headers) and bakes it directly into `voice.mp3`, shifting all downstream `words.json` and `timing.json` timestamps cleanly. If neither `shared/sfx/huss_huss.mp3` nor `ffmpeg` is present, `voice.py` reserves a `1.40s` silent slot referenced under `timing.json.sfxSlots` (`assets/sfx/huss_huss.wav`). `[SFX:HUSS]` NEVER appears in on-screen captions.
5. **Note on `edge-tts` version:** `scripts/voice.sh` installs `edge-tts==7.4.2` (`7.2.8+` API-compatible) to avoid Microsoft Bing Sec-MS-GEC `403` rejections.

---

## 2. Dynamic 3-Act Story-Matched BGM System

Every episode pairs snappy Edge TTS with a **3-Act procedural BGM curve** synced dynamically to `data/timing.json`:

| Act | Timing | Musical Role | Mix Level Under Voice |
| :--- | :--- | :--- | :--- |
| **Act 1 — Hook & Setup** | `0:00` → Mute #1 | Quirky dreamy weirdcore synth bed, full energy on Frame 0. | `-19 dB` |
| **Hard Drop-Out #1** | `0.6s–1.0s` | **True `-inf dB` hard mute** right on `"Here's the crazy part"` twist beat. | `-inf dB` |
| **Act 2 — Slow Reveal** | after Mute #1 → Mute #2 | Bouncy comedic bassline + crisp drum groove. | `-20 dB` |
| **Hard Drop-Out #2** | `0.6s–1.0s` | **True `-inf dB` hard mute** right on the climax / 2nd `[SFX:HUSS]` reveal. | `-inf dB` |
| **Act 3 — Climax & Sting** | after Mute #2 → end | Cheeky phonk-lite / triumphant swell → **hard cutoff** on final word. | `-17 dB` → instant cut |

### Final Audio Mastering Target (`scripts/render.sh`)
- FFmpeg `loudnorm=I=-14.1:TP=-2.5:LRA=2.5` (final AAC mix hits **`-14.1 LUFS` integrated** and strictly **`<= -2.2 dBFS` true peak**, `1.5–3.2 LU` LRA).
