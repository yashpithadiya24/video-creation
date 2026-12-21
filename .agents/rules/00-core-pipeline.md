---
trigger: always_on
description: Core Antigravity workspace rule for Rick's Clips x Minecraft Shorts production.
---

# Core Pipeline Rule

1. **Read First:** Before planning or editing any video code, read `CURRENT_VIDEO.md`, `LEARNINGS.md`, `style/STYLE.md`, `style/tokens.json`, and `style/characters.json`.
2. **Single Intake File:** Treat `CURRENT_VIDEO.md` as the sole episode brief. Never ask the user to paste scripts into multiple files, and never add YouTube titles, descriptions, or hashtags inside `CURRENT_VIDEO.md` or `brief.md`.
3. **Environment Split:** Never install or execute HyperFrames renders, Playwright/Chromium, or Edge TTS on the local laptop. Author code/files locally and instruct the user to run `scripts/*.sh` inside GitHub Codespaces.
4. **Data-Driven Timing:** Every shot cut, camera keyframe, caption swap, and SFX cue MUST pull from `videos/<name>/data/timing.json`. Hardcoded timestamps are forbidden.
5. **Proof Before Claims:** Never say a scene, audio mix, or render passes unless verified against a rendered PNG snapshot or log inside `videos/<name>/reports/`.
6. **Mandatory Learning:** After every render or visual QA cycle, update `LEARNINGS.md` via `/post-video-learn`.
