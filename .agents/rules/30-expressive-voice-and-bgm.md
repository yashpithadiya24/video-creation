---
trigger: always_on
description: Enforces beat-level expressive TTS prosody (voice_beats.json) and 3-Act story-matched BGM on every video.
---

# Expressive Voice & Dynamic BGM Rule

1. **No Flat One-Shot TTS:** Never synthesize an entire `script.txt` with one static `rate` and `pitch`. Always generate `videos/<name>/data/voice_beats.json` using the 6-Emotion Prosody Matrix in `style/VOICE_AND_BGM_GUIDE.md` (`hook_urgent`, `curious_lean_in`, `deadpan_sarcasm`, `whisper_twist`, `quoted_acting`, `hype_payoff`).
2. **Comedic Timing Pauses:** Insert explicit `pauseAfterMs` (`160ms–260ms`) before twists, quoted lines, and punchlines when stitching beats in `voice.sh`, and shift all `words.json` / `timing.json` timestamps identically.
3. **Story-Matched 3-Act BGM:** Every `brief.md` and audio mix MUST define:
   - Genre-matched BGM mood (from `style/VOICE_AND_BGM_GUIDE.md`).
   - At least **one hard music drop-out (`0.6s–1.4s`)** on a comedy/twist beat.
   - Sidechain/ducking level (`-19 dB` to `-20 dB` under voice) and final FFmpeg loudness normalization to **`-14.1 LUFS` / `-2.2 dBFS`**.
4. **Style Profile Isolation:** If `CURRENT_VIDEO.md` specifies a non-default `Style Profile` (such as `style/STYLE_ROBLOX_PARODY.md`), load that add-on profile for the active video ONLY—never overwrite `style/STYLE.md` or `style/characters.json` (which remain locked for Minecraft episodes).
