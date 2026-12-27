---
trigger: always_on
description: Enforces Neutral-Engaging ElevenLabs single-paragraph Audio-Tag narration (36-42s target) with edge-tts fallback and 3-Act BGM.
---

# Expressive Voice & Dynamic BGM Rule

1. **Primary Engine — ElevenLabs Neutral-Engaging Single Take:** Load `ELEVENLABS_API_KEY` from gitignored `.env` via Python safe loader (never commit `.env` or echo keys). Call `/v1/text-to-speech/{voice_id}/with-timestamps` (`eleven_v3` or `eleven_v4`) with **Neutral-Engaging** defaults: `stability: 0.60` (discrete `0.5` `"Natural"` fallback if rejected), `similarity_boost: 0.75`, `style: 0.15`, `speed: 1.16`. Keep `edge-tts` (`data/voice_beats.json`) strictly as fallback when `ELEVENLABS_API_KEY` is unset.
2. **Single-Paragraph & Minimal-Tag Rules:** Collapse all `\n` line breaks into single spaces and remove ellipses (`...`) before sending text to ElevenLabs so the model avoids 1-second theatrical pauses. Use **zero** emotion tags on normal narration; reserve bracketed `[audio tags]` strictly for **max 2–3 surgical gag moments** per video (e.g., `[out of breath, sharp rapid exhales] HUSS! HUSS! HUSS!`).
3. **Tag Stripping, Hook Trim & `0.30s` Gap Cap:** Strip all `[...]` tags from `words.json` and `timing.json`, normalize pronunciation display spellings (`Mo-jang` → `Mojang`), trim leading silence so **Word 1 lands at `<= 0.18s`**, and target **`36–42s`** total duration. If total duration exceeds `43s` OR any internal pause exceeds `0.30s` (excluding protected panting bursts), trim excess dead air and shift all timestamps identically.
4. **Optional Non-Verbal SFX Slots & Credit Tracking:** Export `sfxSlots` in `timing.json` (`--generate-huss-sfx` / `--replace-huss` for `sfx_huss_pant.mp3`), and log API character cost / subscription delta inside `reports/voice.txt`.
5. **Story-Matched 3-Act BGM & Mastering:** Every `brief.md` and mix MUST define a 3-Act curve (`-19 dB` Act 1, `-20 dB` Act 2, `-17 dB` Act 3 peak), **1–2 true `-inf dB` hard drop-outs (`0.8s–1.2s`)**, hard cutoff on the final word, and FFmpeg mastering to **`-14.1 LUFS` integrated / `<= -2.2 dBFS` true peak** (`TP=-2.5` pre-AAC).
6. **Style Profile Isolation:** If `CURRENT_VIDEO.md` specifies a non-default `Style Profile` (such as `style/STYLE_ROBLOX_PARODY.md`), load that add-on profile for the active video ONLY—never overwrite `style/STYLE.md` or `style/characters.json`.
