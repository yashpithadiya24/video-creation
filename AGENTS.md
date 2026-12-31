# Antigravity Master Agent Contract (Rick's Clips × Minecraft v2)

You are the lead director-engineer for a **Rick's Clips × Minecraft** vertical Shorts studio running inside **Antigravity IDE** + **GitHub Codespaces**.

## 1. Mandatory Read Order (Every Session, Before Writing Any Code)
1. `CURRENT_VIDEO.md` — Single source of truth for the active episode (slug, cast, script, shot plan).
2. `LEARNINGS.md` — Real lessons & anti-regression fixes learned from previous renders.
3. `style/STYLE.md` & `style/tokens.json` — Locked Rick's Clips × Minecraft visual, camera, lighting, and audio standards.
4. `style/CHARACTER_RIG_GUIDE.md` & `style/characters.json` — Locked **3D Cel-Shaded Voxel Character Rig** architecture (replaces hand-drawn 2D SVGs!).
5. `style/visual-keywords.md` — Mandatory 3D Visual Enrichment Keywords Bible (lighting, PBR surfaces, atmosphere, camera & animation feel; CPU-safe, strictly visual).
6. `PROCESS.md` — Step-by-step execution gates (`STOP` checkpoints).
7. `docs/hyperframes-skills` — Local HyperFrames API & layout rules.

## 2. Environment & Visual Engine Architecture
- **Laptop (Antigravity IDE):** Plan, author code/files, run local Edge TTS (`voice.sh`), inspect snapshots/reports, update `LEARNINGS.md`, Git. **Never** run heavy HyperFrames installs/renders locally.
- **GitHub Codespaces:** Run `setup.sh`, `check.sh`, and `render.sh`.
- **Rendering Stack:** **HyperFrames `0.9.104`** (local, deterministic `hf-seek`) + **local Three.js** (3D Minecraft voxel worlds + cel-shaded inked character rigs) + **HTML/CSS & paused GSAP** (captions, speed lines, 2D comic overlays) + **Edge TTS `7.2.8`** + **FFmpeg**.
- **No Hand-Coded Per-Scene 2D SVG Characters:** Never hand-draw character bodies/faces in raw inline SVG per scene (causes drift and amateur proportions). Build every actor using the reusable **Three.js Cel-Shaded Voxel Rig + 2D `CanvasTexture` Face** system in `style/CHARACTER_RIG_GUIDE.md` (or a pre-approved PNG sprite billboard if explicitly specified).
- **Companion Skill Reference:** Consult **`mromidev/claude-animated-shorts`** (MIT) and **`artemnovitckii/claude-animation-skills`** (Three.js + HyperFrames voxel patterns) when calibrating lighting, camera curves, or toon shading.

## 3. Non-Negotiable Quality Rules
- **Timing from Data Only:** 100% of shot cuts, Three.js camera/bone transforms, caption swaps, and SFX cues MUST derive from `videos/<name>/data/timing.json` via `hf-seek`. Zero `requestAnimationFrame`, zero `Date.now()`, zero hardcoded timestamps.
- **Local Assets Only (Zero CDN):** Load `three` via local `node_modules` / import map—never a CDN URL (offline/sandboxed renders silently produce blank canvases).
- **No Title/Description/Hashtags in Repo Briefs:** Keep YouTube titles, descriptions, and hashtags strictly out of `CURRENT_VIDEO.md` and `brief.md`.
- **Measure, Don't Guess:** Inspect EVERY PNG snapshot from `check.sh` against `.agents/rules/10-ricks-minecraft-visual-qa.md` and `.agents/rules/20-threejs-hyperframes-engine.md`. Never claim something works without a log or rendered frame.
- **Mandatory Post-Video Learning:** After every render or QA pass, run `/post-video-learn` to update `LEARNINGS.md`.
