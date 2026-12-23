---
name: ricks-minecraft-director
description: Directs, builds, and QA-audits 30–45s Rick's Clips x Minecraft Shorts using HyperFrames + local Three.js Cel-Shaded Voxel Rigs.
---

# Rick's Clips × Minecraft Director Skill (v2)

## Visual Engine Upgrade
- **World:** Local Three.js 3D Minecraft voxel sets (`InstancedMesh` terrain, 3-point warm sun + cool sky fill, soft cast shadows) driven deterministically by HyperFrames `hf-seek`.
- **Characters:** Reusable 3D Cel-Shaded Voxel Rigs (`MeshToonMaterial` + `#1A1A1A` inverted-hull ink outline + `512×512` `CanvasTexture` expressive 2D faces) defined in `style/CHARACTER_RIG_GUIDE.md` and `style/characters.json`. Never hand-code per-scene 2D character SVGs.
- **Overlays:** Crisp HTML/CSS captions and 2D comic accents (radial speed lines, flash frames) on top of the WebGL `<canvas>` driven by a paused GSAP timeline.

## Story Arc (40s = 4 × 10s Clips)
1. `0–10s`: Contradiction Hook + visual setup (action moving on Frame 0).
2. `10–20s`: The Mistake / Escalation.
3. `20–30s`: The Twist + one short quoted line (mouth animates strictly on quote).
4. `30–40s`: `"You see..."` Reveal + ironic sting + hard cut on cartoon payoff.

## Companion Open-Source References
- `mromidev/claude-animated-shorts` (MIT) — lighting calibration, camera curves, and frame-measurement QA.
- `artemnovitckii/claude-animation-skills` — HyperFrames + Three.js voxel/Minecraft scene patterns.
