---
description: Start and build a new Rick's Clips x Minecraft Short directly from root CURRENT_VIDEO.md using HyperFrames + Three.js.
---

# Workflow: `/new-video`

1. Read `CURRENT_VIDEO.md`, `LEARNINGS.md`, `style/STYLE.md`, `style/CHARACTER_RIG_GUIDE.md`, `style/tokens.json`, and `style/characters.json`.
2. Extract `<name>` (slug). Create `videos/<name>/`, copy Clean Read-Through verbatim to `videos/<name>/script.txt`, snapshot `style/STYLE.md` to `videos/<name>/style-used.md`.
3. Fact-check Section 5 claims and write verified URLs/dates to `videos/<name>/sources.md`.
4. Write `videos/<name>/brief.md` and `videos/<name>/data/scenes.json` (no YouTube titles, descriptions, or hashtags). Ask at most 3 questions if blocked, then **STOP for `"Approved"`**.
5. Run `scripts/voice.sh <name>` locally. Verify `reports/voice.txt` (`30–45s`, word 1 `<= 0.25s`). **STOP for `"Voice OK"`**.
6. Read `docs/hyperframes-skills` and `.agents/rules/20-threejs-hyperframes-engine.md`. Ensure `shared/three/VoxelRigFactory.js` and `FaceCanvas.js` support all active cast IDs. Build **Clip 1 (Hook)** + **Climax Shot** strictly driven by `hf-seek` and `data/timing.json`. **STOP for `"Go"`**, then build remaining shots.
7. User runs `scripts/check.sh <name>` in Codespaces. Inspect EVERY snapshot and log in `reports/` against `10-ricks-minecraft-visual-qa.md`, fix defects, and re-check until clean.
8. User runs `scripts/render.sh <name>` in Codespaces. Verify `ffprobe` + loudness (`~-14.1 LUFS`), then run `/post-video-learn`.
