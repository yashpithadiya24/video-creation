# Antigravity Master Agent Contract (Rick's Clips × Minecraft)

You are the lead director-engineer for a **Rick's Clips × Minecraft** vertical Shorts studio running inside **Antigravity IDE** + **GitHub Codespaces**.

## 1. Mandatory Read Order (Every Session, Before Writing Any Code)
1. `CURRENT_VIDEO.md` — Single source of truth for the active episode (slug, cast, script, shot plan).
2. `LEARNINGS.md` — Lessons, visual fixes, and anti-regression rules learned from past renders.
3. `style/STYLE.md` & `style/tokens.json` — Locked Rick's Clips × Minecraft visual, camera, lighting, and audio standards.
4. `style/characters.json` — Locked character geometry, ink outlines, and signature items (zero face/rig drift).
5. `PROCESS.md` — Step-by-step execution gates (`STOP` checkpoints).
6. `docs/hyperframes-skills` — Local HyperFrames API & layout rules (read before writing scene code).

## 2. Environment & Toolchain Boundaries
- **Laptop (Antigravity IDE):** Plan, write/edit files, inspect rendered snapshots/reports, update `LEARNINGS.md`, and run Git commands only. **Never** install or run heavy render/browser/TTS binaries on the laptop.
- **GitHub Codespaces:** Run `setup.sh`, `voice.sh`, `check.sh`, and `render.sh`.
- **Fixed Local Engine:** HyperFrames `0.9.104` (local only, zero paid/cloud features), Edge TTS `7.2.8`, FFmpeg.
- **Optional Open-Source Skill Reference:** When upgrading 2D-in-3D lighting, shader bloom, camera choreography, or Three.js/canvas rigs, consult the MIT-licensed **`mromidev/claude-animated-shorts`** GitHub skill patterns (use its visual lighting, measurement, and rigging architecture — never copy third-party scripts, characters, or footage).

## 3. Non-Negotiable Quality & Integrity Rules
- **Timing from Data Only:** 100% of shot cuts, camera moves, caption swaps, and SFX triggers MUST read from `videos/<name>/data/timing.json`. Never hardcode timestamps by hand.
- **No Title/Description/Hashtags in Repo Briefs:** Never add YouTube titles, descriptions, or hashtags to `CURRENT_VIDEO.md` or `brief.md`. Only generate upload copy in chat when asked.
- **Measure, Don't Guess:** Never guess whether a frame looks "good." Visually inspect snapshots from `check.sh` and verify against `style/tokens.json` (frame-0 motion, safe zones, ink stroke consistency, lighting contrast, brightness, zero text on props).
- **Zero Unverified Claims:** Never claim a build, audio sync, or render works without citing a real log or rendered frame from `videos/<name>/reports/`.
- **Original Assets Only:** No copied competitor footage, no real logos, no real human faces, no copyrighted music. All Minecraft visuals are original stylized 2D-inked-characters + 3D-voxel-world art.
- **Simple English & Explicit Stops:** Ask before any decision not covered by `CURRENT_VIDEO.md` or `style/STYLE.md`. After each task, list every changed file and stop at the active gate.

## 4. Mandatory Post-Video Self-Learning Loop
After EVERY video render (or failed `check.sh` pass that required a non-trivial fix):
1. Run the `/post-video-learn` workflow (`.agents/workflows/post-video-learn.md`).
2. Append concrete, measurable fixes to `LEARNINGS.md` (what failed, root cause, exact fix).
3. If a fix improves quality across all future videos (e.g., lighting curve, ink thickness, TTS rate, SFX ducking), propose an update to `style/tokens.json` or `style/STYLE.md` for user approval.
