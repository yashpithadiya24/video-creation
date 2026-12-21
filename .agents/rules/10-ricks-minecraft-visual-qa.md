---
trigger: always_on
description: Visual QA measurement checklist ensuring every video matches or surpasses Rick's Clips quality.
---

# Rick's Clips × Minecraft Visual QA Rule (Measure, Don't Guess)

Before approving any prototype or final render in `videos/<name>/reports/`, verify EVERY snapshot against these concrete checks:

1. **Frame 0 Hook Test:** Action is already moving at `0.000s`, full brightness (luma `>= 45`), zero fade-in, zero big title banner.
2. **Camera Life:** No static frames—every shot drifts (`1.00->1.06`) and hits a hard cut or `0.33s` whip-zoom every `1.5–3.0s`.
3. **3D Depth & Light:** Voxel background has warm key light, cool shadow fill, soft bloom, and subtle depth blur so 2D inked characters separate cleanly from the background.
4. **Character Anti-Drift:** Every actor matches `style/characters.json` (exact `#1A1A1A` `5px` outline, head shape, signature item). Mouths animate ONLY on quoted lines.
5. **Safe Zones & Captions:** Main subject stays inside `20%–70%` Y; top `18%`, bottom `28%`, and right `12%` stay clear of faces/captions. Captions (when enabled) are `4%` height, plain white `#FFFFFF` with `#111111` outline, `1–3` words at `65%` Y. Zero readable text on props.
6. **Audio Target:** Verify `reports/` loudness log is near `-14.1 LUFS` and `<= -2.0 dBFS` true peak, with word 1 `<= 0.25s`.
7. **Escalation Skill:** If lighting or 2D-in-3D compositing falls short of Rick's Clips polish, reference the MIT-licensed `mromidev/claude-animated-shorts` GitHub skill patterns for lighting calibration and camera curves, then log the fix in `LEARNINGS.md`.
