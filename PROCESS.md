# Video Production Process (Multi-Style Minecraft Shorts Studio v3)

* `CURRENT_VIDEO.md` = the active episode (the ONLY file edited to start a new video).
* `style/styles/<style-id>/` = isolated visual style folders (`STYLE.md`, `tokens.json`, `style-sheet.png`).
* `style/CHARACTER_RIG_GUIDE.md`, `style/characters.json` = shared 3D voxel rig definitions.
* `LEARNINGS.md` = compounding quality memory updated after every video (tagged by `style_id`).

## Fixed Toolchain

* **Engine:** HyperFrames `0.9.104` (local only) + local **Three.js** (`WebGLRenderer` driven by `hf-seek`) + paused **GSAP** + Edge TTS `7.2.8` + FFmpeg.
* **Split Workflow:** Laptop (Antigravity) = authoring, local Edge TTS (`voice.sh`), frame QA against `style-sheet.png`, learning sync, Git. Codespaces = install, lint/check, high-quality render.

## Folder Structure

* Root: `CURRENT_VIDEO.md`, `AGENTS.md`, `PROCESS.md`, `LEARNINGS.md`
* `.agents/`: `rules/` (`00-core-pipeline.md`, `10-ricks-minecraft-visual-qa.md`, `20-threejs-hyperframes-engine.md`), `workflows/` (`/new-video`, `/post-video-learn`), `skills/`
* `style/`:
  * `styles/style-01-ink-craft-25d-noir/` (`STYLE.md`, `tokens.json`, `style-sheet.png`)
  * `styles/style-02-tactile-macro-cutaway/` (`STYLE.md`, `tokens.json`, `style-sheet.png`)
  * `styles/style-03-golden-hour-toon-diorama/` (`STYLE.md`, `tokens.json`, `style-sheet.png`)
  * `styles/style-04-isometric-casefile/` (`STYLE.md`, `tokens.json`, `style-sheet.png`)
  * `styles/style-05-neon-papercraft-arcade/` (`STYLE.md`, `tokens.json`, `style-sheet.png`)
  * `CHARACTER_RIG_GUIDE.md`, `characters.json`, `notes.md`
* `shared/`: `three/` (local Three.js modules + `VoxelRigFactory.js` + `FaceCanvas.js` + `CutawayHelpers.js`), `fonts/`, `sfx/`, `music/`
* `scripts/`: `setup.sh`, `voice.sh`, `check.sh`, `render.sh`, `sync.sh`
* `videos/<name>/`: `script.txt`, `brief.md`, `sources.md`, `style-used.md`, `data/`, `video/`, `reports/`, `renders/`

## Shared Scripts Contract

* `setup.sh`: `npm install` (includes local `three` package), copy HyperFrames skills/docs into `docs/`.
* `voice.sh <name>`: `.venv`, `edge-tts` using the voice/rate/pitch specified in `CURRENT_VIDEO.md` (fallback: `<active-style>/tokens.json` → default `en-US-AndrewNeural`, `+6%`). Outputs `video/assets/voice.mp3`, `words.json`, `timing.json`, `timing.js`, `reports/voice.txt`. Tighten pauses per style spec (`<= 0.16s`–`0.22s`), Word 1 `<= 0.20s`.
* `check.sh <name>`: verify SFX, browser + FFmpeg, `hyperframes lint`, `check --safe-zone shorts --no-browser-gpu`, capture snapshots (`0.000s`, hook beat `~0.75s`, start & mid of each shot, climax, final frame), run 3s draft test. Save logs + PNGs in `reports/`.
* `render.sh <name>`: `render --fps 30 --quality high --workers 1` → `renders/final.mp4` + `ffprobe` & `ebur128` loudness report (`-14.1 LUFS` / `-2.2 dBFS`).
* `sync.sh "message"`: `git add -A`, commit, `git pull --rebase`, push.

## 8-Step Execution Loop (Stop Where Marked `STOP`)

1. **Intake (Auto from `CURRENT_VIDEO.md`).** Read `Style Profile:` from Section 1. Create `videos/<name>/`, save Clean Read-Through to `script.txt`, and snapshot the active `<active-style>/STYLE.md` to `videos/<name>/style-used.md`.
2. **Fact-Check (`sources.md`).** Verify every claim in Section 5 of `CURRENT_VIDEO.md` with URL + date. Never change `script.txt` without asking.
3. **Plan (`brief.md` + `data/scenes.json`).** Load `<active-style>/tokens.json`. Map cast/prop IDs, lighting preset, 3D camera moves, cutaway/HUD cues, and SFX timeline. Ask at most 3 questions if blocked. **STOP for `"Approved"`.**
4. **Voice (Local).** Run `scripts/voice.sh <name>` locally using the episode's voice preset, inspect `reports/voice.txt` (`30–45s`, word 1 `<= 0.20s`), and verify audio pacing. **STOP for `"Voice OK"`.**
5. **Build Prototype (Hook + Climax First).** Verify required Three.js factories/materials exist for the active style. Build **Clip 1 (Hook)** + **Climax Shot** using Three.js + `hf-seek` + `data/timing.json`. **STOP for `"Go"`**, then build remaining shots.
6. **Check & Visual Measure (Codespaces → Antigravity).** User runs `scripts/check.sh <name>`. Antigravity inspects EVERY snapshot side-by-side against `<active-style>/style-sheet.png` and `<active-style>/STYLE.md` QA checklist, fixes all defects, and repeats until clean.
7. **Render (Codespaces).** User runs `scripts/render.sh <name>`. Verify `ffprobe` + loudness (`~-14.1 LUFS`). Do NOT write titles/descriptions/hashtags unless asked in chat.
8. **Post-Video Learn (Mandatory).** Run `/post-video-learn` to update `LEARNINGS.md` (tagged with `style_id`) and refine shared Three.js rigs/shaders/tokens.