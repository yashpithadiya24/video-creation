# Video Production Process (Rick's Clips × Minecraft)

- `CURRENT_VIDEO.md` = the active episode (the ONLY file edited to start a new video).
- `PROCESS.md` = exact steps, folder layout, and `STOP` gates.
- `style/STYLE.md`, `style/tokens.json`, `style/characters.json` = locked look, cast, motion, and sound.
- `LEARNINGS.md` = compounding quality memory updated after every video.

Never duplicate hex colors, font sizes, or camera constants into `PROCESS.md` or shared scripts—always load them dynamically from `style/tokens.json`.

## Fixed Toolchain
- **Engine:** HyperFrames `0.9.104` (local only, no paid/cloud features), Edge TTS `7.2.8`, FFmpeg.
- **Split Workflow:** Laptop (Antigravity) = authoring, frame inspection, learning sync, Git. Codespaces = install, TTS, lint/check, high-quality render.
- **Companion Reference Skill:** Consult `mromidev/claude-animated-shorts` (MIT) patterns whenever upgrading 3D voxel lighting, shadow contrast, or 2D-in-3D character compositing.
- **Pre-Code Requirement:** Always read `docs/hyperframes-skills` and `LEARNINGS.md` before writing video code.

## Folder Structure
- Root: `CURRENT_VIDEO.md`, `AGENTS.md`, `PROCESS.md`, `LEARNINGS.md`
- `.agents/`: `rules/` (auto-loaded), `workflows/` (`/new-video`, `/post-video-learn`), `skills/ricks-minecraft-director/SKILL.md`
- `style/`: `STYLE.md`, `tokens.json`, `characters.json`, `notes.md`
- `scripts/`: `setup.sh`, `voice.sh`, `check.sh`, `render.sh`, `sync.sh`
- `shared/`: `fonts/`, `sfx/`, `music/`, `official/` (user-supplied art)
- `videos/<name>/`:
  - `script.txt`, `brief.md`, `sources.md`, `style-used.md`
  - `data/` (`scenes.json`, `words.json`, `timing.json`, `timing.js`)
  - `video/` (HyperFrames project + local asset copies)
  - `reports/` (logs, snapshots, visual QA audit) & `renders/` (`final.mp4`, gitignored)

## Shared Scripts Contract (take `<name>` as input)
- `setup.sh`: `npm install`, copy HyperFrames skills/docs into `docs/`.
- `voice.sh <name>`: `.venv`, `edge-tts` (default `en-US-AndrewNeural`, rate from `CURRENT_VIDEO.md` or `tokens.json`, `boundary="WordBoundary"`). Reads `script.txt` and `data/scenes.json`. Outputs `video/assets/voice.mp3`, `words.json`, `timing.json`, `timing.js`, and `reports/voice.txt` (total duration, WPS per clip). First word MUST start within `0.25s`; if leading silence is trimmed, shift all timestamps identically.
- `check.sh <name>`: generate/verify SFX, check browser + FFmpeg, run `hyperframes lint`, `check --safe-zone shorts --no-browser-gpu`, capture snapshots (`frame 0`, `0.75s` hook zoom, start & middle of every shot, climax VFX frame, final frame), run 3s draft render test. Save all logs and PNGs in `reports/`.
- `render.sh <name>`: `render --fps 30 --quality high --workers 1` → `renders/final.mp4`, plus `ffprobe` & `ebur128` loudness report (`-14.1 LUFS` / `-2.2 dBFS` target).
- `sync.sh "message"`: `git add -A`, commit, `git pull --rebase`, push.
- `.gitignore`: `node_modules/`, `.venv/`, `renders/`, `refs/`, `.hyperframes/`

## 8-Step Execution Loop (Stop Where Marked `STOP`)

1. **Intake (Auto from `CURRENT_VIDEO.md`).**
   - Read `CURRENT_VIDEO.md`, `LEARNINGS.md`, `style/STYLE.md`, `style/tokens.json`, and `style/characters.json`.
   - Create `videos/<name>/`. Copy the Clean Read-Through verbatim into `script.txt`. Snapshot `style/STYLE.md` into `style-used.md`.
2. **Fact-Check (`sources.md`).**
   - Verify every claim listed in `CURRENT_VIDEO.md` Section 5. Write claim, verified source URL, and date in `sources.md`. Flag any unproven claim. Never alter `script.txt` without asking.
3. **Plan (`brief.md` + `data/scenes.json`).**
   - Translate `CURRENT_VIDEO.md` into `brief.md` (locked cast IDs, biome palette, shot table, SFX list) and `data/scenes.json`.
   - Ask at most 3 clarifying questions only if something is genuinely ambiguous. **STOP for `"Approved"`.**
4. **Voice (Codespaces).**
   - Instruct user to run `scripts/voice.sh <name>` in Codespaces. Verify `reports/voice.txt` (target `30–45s`, first word `<= 0.25s`). User listens. **STOP for `"Voice OK"`.**
5. **Build Prototype (Hook + Climax First).**
   - Generate/prepare locked cast SVGs/rigs from `style/characters.json` and SFX assets.
   - Build **Clip 1 (Hook)** and the **Key Climax Shot** first, bound strictly to `data/timing.json`. **STOP for `"Go"`** after user approves still/hook look, then build remaining shots.
6. **Check & Visual Measure (Codespaces → Antigravity).**
   - User runs `scripts/check.sh <name>`.
   - Antigravity opens EVERY rendered snapshot and log in `reports/`, audits against `.agents/rules/10-ricks-minecraft-visual-qa.md` (brightness, contrast, safe zones, ink line weight, zero prop text, mouth-on-quote-only), lists concrete defects, fixes them, and repeats until clean.
7. **Render (Codespaces).**
   - User runs `scripts/render.sh <name>`. Verify `ffprobe` + loudness report (`~-14.1 LUFS`, `<= -2.0 dBFS`). Deliver final checklist. Do NOT write titles/descriptions/hashtags unless asked in chat.
8. **Post-Video Learn (Mandatory).**
   - Run `/post-video-learn` to record what worked, what failed, and any token/rig improvements into `LEARNINGS.md` so the next video starts smarter.

## Precedence & Commands
- Latest user chat message > `CURRENT_VIDEO.md` > `style/STYLE.md` & `style/tokens.json` > `brief.md`.
- `"Continue"` means: read `CURRENT_VIDEO.md`, `LEARNINGS.md`, and the latest `videos/<name>/reports/`, state the current step, and execute the next step.
