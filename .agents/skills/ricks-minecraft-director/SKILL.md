---
name: ricks-minecraft-director
description: Directs, designs, and QA-audits 30–45s Rick's Clips x Minecraft animated Shorts in Antigravity + HyperFrames, with optional reference to mromidev/claude-animated-shorts.
---

# Rick's Clips × Minecraft Director Skill

## Core Formula
- **Story Arc (40s = 4 × 10s clips):**
  1. `0–10s`: Contradiction Hook (one punchy sentence) + visual setup.
  2. `10–20s`: The Mistake / Escalation (something breaks or flips).
  3. `20–30s`: The Twist / False Fix (include one short quoted line where the character's mouth animates).
  4. `30–40s`: `"You see..."` Reveal + Ironic Sting + hard cut on a big cartoon payoff.
- **Visual Identity:** Flat 2D square-headed cartoon characters (`style/characters.json`, `#1A1A1A` ink outline, dot eyes, expressive eyebrows, one signature item) composited into glossy, sunlit/bloom-lit 3D Minecraft voxel worlds (`style/tokens.json`).
- **Editing Cadence:** Hard cut or `0.33s` whip-zoom every `1.5–3.0s`, continuous `1.00->1.06` camera drift, `0.35s` impact shakes, and cartoon VFX (sweat drops, rage-purple tint, ear steam, speed lines).

## When to Consult `mromidev/claude-animated-shorts` (MIT)
If a scene feels flat, characters drift between shots, or 3D lighting looks dull compared to Rick's Clips:
- Reference `https://github.com/mromidev/claude-animated-shorts` for frame-measured lighting ratios, 2D-in-3D shadow grounding, camera easing curves, and reusable character rig architecture.
- Adapt those principles into our local **HyperFrames 0.9.104** pipeline—never switch away from local free tooling or copy third-party characters/content.

## Handoff Contract
- Always read episode input from root `CURRENT_VIDEO.md`.
- Keep titles, descriptions, and hashtags strictly OUT of `CURRENT_VIDEO.md` and `brief.md`.
- Finish every episode with `/post-video-learn` so `LEARNINGS.md` compounds quality over time.
