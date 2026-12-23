# Video Production Process (Rick's Clips × Minecraft v2)

- `CURRENT_VIDEO.md` = the active episode (the ONLY file edited to start a new video).
- `style/STYLE.md`, `style/tokens.json`, `style/CHARACTER_RIG_GUIDE.md`, `style/characters.json` = locked look, 3D cel-shaded rigs, motion, and sound.
- `LEARNINGS.md` = compounding quality memory updated after every video.

## Fixed Toolchain
- **Engine:** HyperFrames `0.9.104` (local only) + local **Three.js** (`WebGLRenderer` driven by `hf-seek`) + paused **GSAP** + Edge TTS `7.2.8` + FFmpeg.
- **Split Workflow:** Laptop (Antigravity) = authoring, local Edge TTS (`voice.sh`), frame QA, learning sync, Git. Codespaces = install, lint/check, high-quality render.
- **Companion Skills:** Reference `mromidev/claude-animated-shorts` (MIT) for lighting/camera measurement and `artemnovitckii/claude-animation-skills` for Three.js voxel scenes inside HyperFrames.

## Folder Structure
- Root: `CURRENT_VIDEO.md`, `AGENTS.md`, `PROCESS.md`, `LEARNINGS.md`
- `.agents/`: `rules/` (`00-core-pipeline.md`, `10-ricks-minecraft-visual-qa.md`, `20-threejs-hyperframes-engine.md`), `workflows/` (`/new-video`, `/post-video-learn`), `skills/ricks-minecraft-director/SKILL.md`
- `style/`: `STYLE.md`, `CHARACTER_RIG_GUIDE.md`, `tokens.json`, `characters.json`, `notes.md`
- `shared/`: `three/` (local Three.js modules + reusable `VoxelRigFactory.js` + `FaceCanvas.js`), `fonts/`, `sfx/`, `music/`, `official/`
- `scripts/`: `setup.sh`, `voice.sh`, `check.sh`, `render.sh`, `sync.sh`
- `videos/<name>/`: `script.txt`, `brief.md`, `sources.md`, `style-used.md`, `data/`, `video/`, `reports/`, `renders/`

## Shared Scripts Contract
- `setup.sh`: `npm install` (includes local `three` package), copy HyperFrames skills/docs into `docs/`.
- `voice.sh <name>`: `.venv`, `edge-tts` (`en-US-AndrewNeural`, rate `+6%`, `WordBoundary`). Outputs `video/assets/voice.mp3`, `words.json`, `timing.json`, `timing.js`, `reports/voice.txt`. First word `<= 0.25s`.
- `check.sh <name>`: verify SFX, browser + FFmpeg, `hyperframes lint`, `check --safe-zone shorts --no-browser-gpu`, capture snapshots (`0.000s`, `0.75s` hook zoom, start & mid of each shot, climax, final frame), run 3s draft test. Save logs + PNGs in `reports/`.
- `render.sh <name>`: `render --fps 30 --quality high --workers 1` → `renders/final.mp4` + `ffprobe` & `ebur128` loudness report (`-14.1 LUFS` / `-2.2 dBFS`).
- `sync.sh "message"`: `git add -A`, commit, `git pull --rebase`, push.

## 8-Step Execution Loop (Stop Where Marked `STOP`)

1. **Intake (Auto from `CURRENT_VIDEO.md`).** Create `videos/<name>/`, save Clean Read-Through to `script.txt`, snapshot `style/STYLE.md` to `style-used.md`.
2. **Fact-Check (`sources.md`).** Verify every claim in Section 5 of `CURRENT_VIDEO.md` with URL + date. Never change `script.txt` without asking.
3. **Plan (`brief.md` + `data/scenes.json`).** Map cast IDs from `style/characters.json`, biome palette, 3D camera moves, and SFX. Ask at most 3 questions if blocked. **STOP for `"Approved"`.**
4. **Voice (Local).** Run `scripts/voice.sh <name>` locally, inspect `reports/voice.txt` (`30–45s`, word 1 `<= 0.25s`), and verify audio. **STOP for `"Voice OK"`.**
5. **Build Prototype (Hook + Climax First).** Verify `shared/three/VoxelRigFactory.js` has all active cast IDs. Build **Clip 1 (Hook)** + **Climax Shot** using Three.js + `hf-seek` + `data/timing.json`. **STOP for `"Go"`**, then build remaining shots.
6. **Check & Visual Measure (Codespaces → Antigravity).** User runs `scripts/check.sh <name>`. Antigravity inspects EVERY snapshot against `10-ricks-minecraft-visual-qa.md` and `20-threejs-hyperframes-engine.md`, fixes all defects, and repeats until clean.
7. **Render (Codespaces).** User runs `scripts/render.sh <name>`. Verify `ffprobe` + loudness (`~-14.1 LUFS`). Do NOT write titles/descriptions/hashtags unless asked in chat.
8. **Post-Video Learn (Mandatory).** Run `/post-video-learn` to update `LEARNINGS.md` and refine shared Three.js rigs/tokens.
