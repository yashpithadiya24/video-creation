---
trigger: always_on
description: Enforces ElevenLabs single-take Audio-Tag narration (with edge-tts fallback), tag-stripped timing.json, and 3-Act story-matched BGM.
---

# Expressive Voice & Dynamic BGM Rule

1. **Primary Engine — ElevenLabs Single-Take Audio Tags:** Load `ELEVENLABS_API_KEY` from gitignored `.env` (never commit `.env` or echo keys). Call `/v1/text-to-speech/{voice_id}/with-timestamps` (`eleven_v3` or `eleven_v4`, default `speed` `1.12–1.18`, youthful energetic male storyteller `ELEVENLABS_VOICE_ID`) using `videos/<name>/data/voice_tagged.txt` so the Short records in **ONE continuous emotionally dynamic take** targeting **`38–42s`** (zero robotic beat-stitching gaps). Keep `edge-tts` (`data/voice_beats.json`) strictly as fallback when `ELEVENLABS_API_KEY` is unset.
2. **Tag Stripping & Fast Hook Trim:** Strip all bracketed `[audio tags]` from `words.json` and `timing.json` so tags NEVER appear in on-screen captions, preserve exact word start/end timestamps, normalize pronunciation spellings (`Mo-jang` → `Mojang`) for display, and trim leading silence so **Word 1 lands at `<= 0.18s`** (shifting all timestamps identically).
3. **Optional Non-Verbal SFX Slots:** Export `sfxSlots` in `timing.json` for panting/reaction bursts (e.g., `sfx_huss_pant.mp3`, `0.8s`), supporting `--generate-huss-sfx` (ElevenLabs Sound Effects API) and `--replace-huss` splicing when spoken TTS panting sounds too verbal.
4. **Story-Matched 3-Act BGM & Mastering:** Every `brief.md` and audio mix MUST define a genre-matched 3-Act BGM curve (`-19 dB` Act 1, `-20 dB` Act 2, `-17 dB` Act 3 peak), **1–2 true `-inf dB` hard drop-outs (`0.8s–1.2s`)** on whisper/comedy beats, instant hard cutoff on the final word, and final FFmpeg mastering to **`-14.1 LUFS` integrated / `<= -2.2 dBFS` true peak** (`TP=-2.5` pre-AAC).
5. **Style Profile Isolation:** If `CURRENT_VIDEO.md` specifies a non-default `Style Profile` (such as `style/STYLE_ROBLOX_PARODY.md`), load that add-on profile for the active video ONLY—never overwrite `style/STYLE.md` or `style/characters.json`.
