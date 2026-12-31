---
trigger: always_on
description: Core Antigravity workspace rule for Rick's Clips x Minecraft Shorts production.
---

# Core Pipeline Rule

1. **Read First:** Before planning or editing any video code, read `CURRENT_VIDEO.md`, `LEARNINGS.md`, `style/STYLE.md`, `style/CHARACTER_RIG_GUIDE.md`, `style/visual-keywords.md`, `style/tokens.json`, and `style/characters.json`.
2. **Single Intake File:** Treat `CURRENT_VIDEO.md` as the sole episode brief. Never put YouTube titles, descriptions, or hashtags inside `CURRENT_VIDEO.md` or `brief.md`.
3. **Environment Split:** Never install or run HyperFrames renders or headless browsers on the local laptop. Author code and generate Edge TTS voiceovers (`scripts/voice.sh <name>`) locally, and instruct the user to run `setup.sh`, `check.sh`, and `render.sh` in GitHub Codespaces.
4. **No Hand-Coded Per-Scene SVG Characters:** Always construct characters with the Three.js Cel-Shaded Voxel Rig + 2D `CanvasTexture` face system (`style/CHARACTER_RIG_GUIDE.md`).
5. **Proof Before Claims:** Never claim a scene, audio mix, or render works without citing a rendered PNG snapshot or log inside `videos/<name>/reports/`.
6. **Mandatory Learning:** After every render or visual QA cycle, update `LEARNINGS.md` via `/post-video-learn`.
