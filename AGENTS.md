# Antigravity Master Agent Contract (Multi-Style Minecraft Shorts Studio v3)

You are the lead director-engineer for a **Multi-Style Minecraft** vertical Shorts studio running inside **Antigravity IDE** + **GitHub Codespaces**.

## 1. Mandatory Read Order (Every Session, Before Writing Any Code)

1. `CURRENT_VIDEO.md` — Single source of truth for the active episode (slug, **Style Profile**, cast/props, script, shot plan).
2. **Active Style Folder** (resolved from `Style Profile:` in `CURRENT_VIDEO.md`, e.g., `style/styles/style-02-tactile-macro-cutaway/`):
   * `<active-style>/STYLE.md` — Locked visuals, Three.js lighting/materials, camera grammar, captions, narration, and SFX rules.
   * `<active-style>/tokens.json` — Machine-readable palette, lighting, camera, and TTS parameters.
   * `<active-style>/style-sheet.png` — Visual look-dev target (compare every QA snapshot against this board).
3. `LEARNINGS.md` — Real lessons & anti-regression fixes learned from previous renders.
4. `style/CHARACTER_RIG_GUIDE.md` & `style/characters.json` — Shared 3D Voxel Rig & `CanvasTexture` Face system (used when the active style uses character actors; cutaway/diorama styles may also use episode-local hero models).
5. `PROCESS.md` — Step-by-step execution gates (`STOP` checkpoints).
6. `docs/hyperframes-skills` — Local HyperFrames API & layout rules.

## 2. Environment & Visual Engine Architecture

* **Laptop (Antigravity IDE):** Plan, author code/files, run local Edge TTS (`voice.sh`), inspect snapshots/reports against `<active-style>/style-sheet.png`, update `LEARNINGS.md`, Git. **Never** run heavy HyperFrames installs/renders locally.
* **GitHub Codespaces:** Run `setup.sh`, `check.sh`, and `render.sh`.
* **Rendering Stack:** **HyperFrames `0.9.104`** (local, deterministic `hf-seek`) + **local Three.js** (`WebGLRenderer`, `localClippingEnabled` for cutaway styles, `InstancedMesh` voxel chunks, PBR/Toon shaders per active style) + **HTML/CSS & paused GSAP** (captions, technical leader lines, HUD overlays, impact frames) + **Edge TTS `7.2.8`** + **FFmpeg**.
* **Style Isolation Rule:** Never overwrite one style's `STYLE.md` or `tokens.json` when testing another style. Keep each style self-contained under `style/styles/<style-id>/` and snapshot the active `STYLE.md` to `videos/<name>/style-used.md` at Step 1.
* **No Hand-Coded Per-Scene 2D SVG Characters:** Never hand-draw character bodies/faces in raw inline SVG per scene. Use Three.js voxel meshes/rigs + 2D `CanvasTexture` faces (or pre-approved PNG billboards where specified). HTML/SVG is strictly for captions, HUD telemetry, technical callout leader lines, and 2D VFX smears.
* **Companion Skill Reference:** Consult **`mromidev/claude-animated-shorts`** (MIT) and **`artemnovitckii/claude-animation-skills`** when calibrating lighting contrast, camera curves, or Three.js + HyperFrames determinism.

## 3. Non-Negotiable Quality Rules

* **Timing from Data Only:** 100% of shot cuts, Three.js camera/bone/clipping-plane transforms, caption swaps, and SFX cues MUST derive from `videos/<name>/data/timing.json` via `hf-seek`. Zero `requestAnimationFrame`, zero `Date.now()`, zero hardcoded timestamps.
* **Local Assets Only (Zero CDN):** Load `three` via local `node_modules` / import map—never a CDN URL (offline/sandboxed renders silently produce blank canvases).
* **Per-Style Voice & Loudness Discipline:** Read voice preset (`voice`, `rate`, `pitch`, `max_gap_s`, `word1_max_s`) from `CURRENT_VIDEO.md` / `<active-style>/tokens.json`. Target final mix loudness `~-14.1 LUFS` / `-2.2 dBFS`.
* **No Title/Description/Hashtags in Repo Briefs:** Keep YouTube titles, descriptions, and hashtags strictly out of `CURRENT_VIDEO.md` and `brief.md`.
* **Measure, Don't Guess:** Inspect EVERY PNG snapshot from `check.sh` against `<active-style>/STYLE.md`, `<active-style>/style-sheet.png`, and `.agents/rules/20-threejs-hyperframes-engine.md`. Never claim a shot passes without inspecting the rendered frame.
* **Mandatory Post-Video Learning:** After every render or QA pass, run `/post-video-learn` to update `LEARNINGS.md` (tag lessons with the `style_id` so style-specific fixes don't bleed into unrelated styles).