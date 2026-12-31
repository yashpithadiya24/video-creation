---
trigger: always_on
description: Visual QA measurement checklist ensuring every video matches or surpasses Rick's Clips quality.
---

# Rick's Clips × Minecraft Visual QA Rule (Measure, Don't Guess)

Before approving any prototype or final render in `videos/<name>/reports/`, audit EVERY snapshot against these checks:

1. **Frame 0 Hook Test:** Action already moving at `0.000s`, full brightness (luma `>= 45`), zero blank WebGL canvas, zero fade-in, zero big title banner.
2. **Character Pinpoint Accuracy:** Every actor is rendered by `VoxelRigFactory.js` + `FaceCanvas.js` matching `style/characters.json`—uniform `#1A1A1A` inverted-hull ink outline, crisp cel-shading bands, real ground shadow, zero off-model drift. Mouth animates ONLY on quoted lines.
3. **Camera Life:** Continuous 3D drift (`1.00->1.06`) on every shot, hard cut or `0.33s` whip-zoom every `1.5–3.0s`, `0.35s` impact shake on climaxes.
4. **Safe Zones & Captions:** Subject stays in `20%–70%` Y; top `18%`, bottom `28%`, right `12%` stay clear. HTML captions (if enabled) are `4%` height, `#FFFFFF` with `#111111` outline, `1–3` words at `65%` Y. Zero readable text on props.
5. **Audio Target:** Loudness near `-14.1 LUFS`, `<= -2.0 dBFS` true peak, word 1 `<= 0.25s`.
6. **Escalation Reference:** If lighting, shadows, or toon outlines fall short, consult `mromidev/claude-animated-shorts` (MIT) and `artemnovitckii/claude-animation-skills`, then log the verified fix in `LEARNINGS.md`.

## Mandatory Per-Video 3D Enrichment Checklist (`style/visual-keywords.md`)

Verify these CPU-safe 3D layers are active on every episode (strictly visual—never SEO tags or readable prop text):

- [ ] **Lighting:** `HDRI Lighting` (`PMREMGenerator` / studio env map) + `Soft Shadows` (`PCFSoftShadowMap`) + `Contact Shadows` (radial discs under every character/car/prop) + `Fresnel Rim Light` + `Tone Mapping (ACESFilmic)`
- [ ] **Surfaces:** `Procedural Noise` + `Normal Map` grain (no flat single-color floors/walls) + `PBR Materials` (distinct roughness/metalness contrast) + `Beveled Edges` on hero props + `Decals` (skid marks, scorch/impact cracks, footprints where story-relevant)
- [ ] **Atmosphere:** `GPU Instancing` (`THREE.InstancedMesh` for repeated elements, `< 50` draw calls) + `GPU Particles` (seeded deterministic `THREE.Points`) + `Emissive Bloom` (CPU-safe additive sprites/overlays) + `Volumetric Fog / God Rays` (translucent additive cones + gentle `FogExp2`)
- [ ] **Animation Feel:** `Squash and Stretch` + `Hit Stop` (`0.06s–0.12s` freeze on main impact) + `Secondary Motion` (`t - 0.08s` lag on hats/ears/antennas/suspension) + `Micro-Motion` (idle breathing/blinks/engine hum) + `Anticipation & Overshoot` + `Camera Damping` + `Parallax Foreground Framing` + `0.15s` `Chromatic Aberration` twist flash
