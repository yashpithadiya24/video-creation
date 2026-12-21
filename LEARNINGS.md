# Studio Learnings & Anti-Regression Log

> **Antigravity Rule:** Read this file BEFORE building any new video, and UPDATE it via `/post-video-learn` after every completed render or major visual fix. Keep entries concise, measurable, and actionable.

## 1. Visual & Lighting Rules (Measure, Don't Guess)
- **Light separates pro from cheap:** Flat unlit 3D blocks look amateur. Always apply warm directional sunlight (`keyLight`), cool sky/shadow fill (`fillLight`), soft bloom on highlights/emissives, and subtle background depth-of-field blur so 2D inked characters pop cleanly off the 3D voxel world.
- **No fade-in on Frame 0:** Frame `0.000s` MUST already show the hero subject mid-action with full brightness (zero black fade, zero intro card).
- **No readable text on props:** Computer monitors, signs, books, and calendars inside Minecraft scenes must use icons, pixel squiggles, or solid shapes—never readable words that clash with captions or break immersion.

## 2. Character Rig & Anti-Drift Guardrails
- **Single source of truth for cast:** Always import character geometry, colors, and stroke widths (`#1A1A1A`, `4–6px` at 1080p) from `style/characters.json`. Never redraw a character from scratch per scene.
- **Mouth animation rule:** Keep mouths closed/static during narrator lines; animate mouths ONLY on explicitly quoted dialogue lines (e.g., `"That's actually pretty creepy."`).
- **One signature costume item per character:** Keeps silhouettes instantly readable during `1.5–2.5s` fast cuts.

## 3. Camera, Pacing & Retention Rules
- **Never hold a dead static frame:** Every shot must have continuous subtle drift (`scale 1.00 -> 1.06` or slow pan/orbit) plus a `0.30–0.38s` whip-zoom or hard cut every `1.5–3.0s`.
- **Impact shakes:** Pair comedic/dramatic hits (explosions, rage-purple shifts, slams) with a `0.35s` damped screen shake + radial speed lines.
- **Word-locked timing:** All shot transitions and SFX hits must read directly from `data/timing.json`. Never guess timestamps.

## 4. Audio & Loudness Guardrails
- **Loudness target:** Match Rick's Clips punch at `-14.1 LUFS` integrated, `-2.2 dBFS` true peak, `1.5–3.2 LU` loudness range.
- **Music ducking:** Keep energetic background music at `-18 dB` to `-22 dB` under voiceover, ducking sharply on record-scratch/silence beats.
- **Edge TTS rhythm:** Use `en-US-AndrewNeural` at `+4%` to `+8%` rate for 30–45s high-retention Shorts; verify first spoken word lands within `0.25s`.

## 5. Episode Run History (Append After Every Render)
| Date | Video Slug | Duration | Biggest Win | Defect Caught & Fixed | Token/Rule Updated |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-20 | `baseline-migration` | — | Migrated from draft Chessboard Office template to locked Rick's Clips × Minecraft architecture | Removed draft ambiguity & unanswered style questions; locked `characters.json` & `.agents/` QA rules | `style/STYLE.md`, `style/tokens.json`, `style/characters.json` |
