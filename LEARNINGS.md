# Studio Learnings & Anti-Regression Log

> **Antigravity Rule:** Read this file BEFORE building any new video, and UPDATE it via `/post-video-learn` after every completed render or major visual fix. Keep entries concise, measurable, and actionable.

## 1. Visual & Lighting Rules (Measure, Don't Guess)
- **Light separates pro from cheap:** Flat unlit 3D blocks look amateur. Always apply warm directional sunlight (`keyLight`), cool sky/shadow fill (`fillLight`), soft bloom on highlights/emissives, and subtle background depth-of-field blur so 2D inked characters pop cleanly off the 3D voxel world.
- **No fade-in on Frame 0:** Frame `0.000s` MUST already show the hero subject mid-action with full brightness (zero black fade, zero intro card).
- **No readable text on props:** Computer monitors, signs, books, and calendars inside Minecraft scenes must use icons, pixel squiggles, or solid shapes—never readable words that clash with captions or break immersion.
- **Full-bleed voxel floors (`z >= 0`):** Always extend 3D ground grids forward to `z = 0` (keeping front edges well ahead of camera `z <= -1.45` dolly-in) so dark scenes never show a floating slab gap at the bottom edge.
- **Unobstructed mouths & props:** Offset mic pop filters (`opacity <= 0.30`) away from the speaking mouth, widen animated lever/crank SVG `viewBox` with `overflow: visible`, separate tumbling props from spinning cranks, and ground desk props/lamps on explicit shelf or desk ledges.
- **HyperFrames + Three.js Hygiene:** Bundle `three.module.min.js` + `three.core.min.js` inside `video/assets/lib/three/` via local importmap, keep `<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>` in `index.html`, split VFX overlays into `compositions/vfx.html` (`index.html < 100` lines), and place `#cap-band` at `top: 1110px; height: 96px` to clear Shorts bottom safe-zone checks with `0` warnings.

## 2. Character Rig & Anti-Drift Guardrails
- **Single source of truth for cast:** Always import character geometry, colors, and stroke widths (`#1A1A1A`, `4–6px` at 1080p) from `style/characters.json`. Never redraw a character from scratch per scene.
- **Mouth animation rule:** Keep mouths closed/static during narrator lines; animate mouths ONLY on explicitly quoted dialogue lines (e.g., `"That's actually pretty creepy."`).
- **One signature costume item per character:** Keeps silhouettes instantly readable during `1.5–2.5s` fast cuts.
- **Layer order & arm rotation checks:** Draw foreground action arms (chin-tap, lever-yank, panic-flail) *after* torso/head layers so poses never vanish behind the character; verify SVG rotation sign per side (`+deg` CW on left arm swings outward-upward, `-deg` CCW on right arm swings outward-upward). Enclose skull corners fully inside headphone arches.
- **3D Supine Bed & Arm Clearance:** For characters lying in a voxel bed, use `rotation.set(-Math.PI / 2, bedYaw, 0, "YXZ")` with `0.72` scale so the head rests center-pillow facing `+Y`; swing desk-smash arms outward (`z = -0.58`) before descending so arms never clip cheeks, and verify headroom for hats/pillows (`z = 4.5–5.8`).

## 3. Camera, Pacing & Retention Rules
- **Never hold a dead static frame:** Every shot must have continuous subtle drift (`scale 1.00 -> 1.06` or slow pan/orbit) plus a `0.30–0.38s` whip-zoom or hard cut every `1.5–3.0s`.
- **Impact shakes:** Pair comedic/dramatic hits (explosions, rage-purple shifts, slams) with a `0.35s` damped screen shake + radial speed lines.
- **Word-locked timing:** All shot transitions and SFX hits must read directly from `data/timing.json`. Never guess timestamps.

## 4. Audio & Loudness Guardrails
- **Loudness target:** Match Rick's Clips punch at `-14.1 LUFS` integrated, `-2.2 dBFS` true peak, `1.5–3.2 LU` loudness range.
- **Music ducking:** Keep energetic background music at `-18 dB` to `-22 dB` under voiceover, ducking sharply on record-scratch/silence beats.
- **Edge TTS rhythm:** Always generate voiceovers locally via `scripts/voice.sh <name>` (`en-US-AndrewNeural` at `+6%` default rate in `scripts/voice.py`, `+4%` to `+8%` range) for 30–45s high-retention Shorts; verify first spoken word lands within `0.25s`.
- **SFX `data-duration` & final loudness:** Always set exact WAV `data-duration` on every `<audio>` SFX tag in `index.html` (dropped `hyperframes lint` from `93` warnings to `0`). Because HyperFrames mixes without final master normalization (`-16.8 LUFS` / `-1.5 dBFS` measured on `enderman-reversed-voice`), add a `-c:v copy -af loudnorm=I=-14.1:TP=-2.2:LRA=2.5` pass inside `scripts/render.sh`; use `TP=-2.5` when targeting strict `<= -2.0 dBFS` after AAC encoding (`-1.9 dBFS` measured with `TP=-2.2` on `nether-bed-explosion-secret`).
- **Clean blackout captions:** End the final caption group at `end + 0.06s` and trigger `punchline_hard_cut` blackout at `>= end + 0.16s` so final white captions never dangle over pure black.

## 5. Episode Run History (Append After Every Render)
| Date | Video Slug | Duration | Biggest Win | Defect Caught & Fixed | Token/Rule Updated |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-20 | `baseline-migration` | — | Migrated from draft Chessboard Office template to locked Rick's Clips × Minecraft architecture | Removed draft ambiguity & unanswered style questions; locked `characters.json` & `.agents/` QA rules | `style/STYLE.md`, `style/tokens.json`, `style/characters.json` |
| 2026-12-21 | `enderman-reversed-voice` | `40.733s` | Full 12-shot cel-shaded 3D voxel Short (`1080×1920`, `30 fps`, `1222` frames, `13.46 Mbps`), `0` lint errors/warnings, `9/9` WCAG AA contrast, `frame-0` luma `61.4` | Fixed dangling blackout caption (`frame-38`), Steve arm rotation, C418 headphone arch + unobstructed mic mouth, clipped lever knob, overlapping mug/crank, floating `z=3` floors, and `93` SFX `duplicate_audio_track` warnings; flagged mix loudness `-16.8 LUFS` / `-1.5 dBFS` vs `-14.1` / `-2.2` target | `style/characters.json` (`c418`, `enderman`), `scripts/sfx.py`, `LEARNINGS.md` |
| 2026-12-23 | `nether-bed-explosion-secret` | `38.900s` | First full 12-shot Three.js cel-shaded voxel rig Short (`1080×1920`, `30 fps`, `1167` frames, `4.88 Mbps`, `-14.4 LUFS`, `1.6 LU` LRA), `0` lint/layout/contrast warnings, `11/11` WCAG AA, clean blackout (`frame-37`/`38`) | Fixed `missing_gsap_script` & split `vfx.html` (`83`-line `index.html`), supine Villager orientation (`Rx(-90°)` + `0.72` scale), Markus fedora headroom + outward arm clearance + continuous quoted mouth (`w73–w77`), crafting sad-TNT framing, final pillow landing (`y=3.12`), `#cap-band` safe zone (`top: 1110px`); note AAC `loudnorm TP=-2.2` measured `-1.9 dBFS` | `shared/three/VoxelRigFactory.js`, `shared/three/FaceCanvas.js`, `scripts/voice.sh`, `scripts/voice.py`, `scripts/render.sh`, `LEARNINGS.md` |
