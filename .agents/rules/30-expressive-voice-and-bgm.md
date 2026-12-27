---
trigger: always_on
description: Enforces snappy single-pass Edge TTS (+10%, +4Hz), silence tightening (0.20s -> 0.12s), [SFX:...] splicing, and 3-Act BGM.
---

# Expressive Voice & Dynamic BGM Rule

1. **Primary Engine — Snappy Single-Pass Edge TTS:** Use `edge-tts` (`EDGE_VOICE` default `en-US-AndrewNeural`) as the default voice engine via `scripts/voice.sh <name>` with **`RATE="+10%"`** and **`PITCH="+4Hz"`** for bright, deadpan-energetic viral Shorts pacing (**`35–42s`** target). Run continuous narration in a single pass (never split every sentence into separate TTS calls).
2. **Tight Timing & Silence Compaction:** Strip stale `Xing`/`Info` headers, trim leading silence so **Word 1 lands at `<= 0.15s`**, and tighten any internal silence **`> 0.20s` down to `0.12s`**, shifting all `words.json` / `timing.json` timestamps identically.
3. **Dedicated `[SFX:...]` Splice Markers:** Never let TTS read meme/panting sounds like `"huss, huss, huss"`. Place `[SFX:HUSS]` in `script.txt`; `scripts/voice.sh` auto-generates a fallback `shared/sfx/huss_huss.mp3` (~`1.4s` 6-beat Edge TTS `"huss!"` at `+45%` / `+16Hz`, trimmed to `~0.19s` via FFmpeg in a `3 + 0.14s + 3` rhythm) if missing and `ffmpeg` is available, or uses your custom file there. `voice.py` splits narration ONLY around `[SFX:...]`, splices `shared/sfx/huss_huss.mp3` (or reserves a `1.40s` slot paired with `assets/sfx/huss_huss.wav`), records it in `timing.json.sfxSlots`, and excludes it from `words.json` captions.
4. **Story-Matched 3-Act BGM & Mastering:** Continuous dreamy-synth/genre bed (`-19 dB` Act 1, `-20 dB` Act 2, `-17 dB` Act 3 peak) with **`0.6s–1.0s` true `-inf dB` hard mutes** right on `"Here's the crazy part"` / key twist and climax reveal, hard cutoff on the final word, and FFmpeg mastering to **`-14.1 LUFS` / `<= -2.2 dBFS`** (`TP=-2.5` pre-AAC).
5. **Style Profile Isolation:** If `CURRENT_VIDEO.md` specifies a non-default `Style Profile` (such as `style/STYLE_ROBLOX_PARODY.md`), load that add-on profile for the active video ONLY—never overwrite `style/STYLE.md` or `style/characters.json`.
