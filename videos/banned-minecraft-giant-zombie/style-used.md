# Rick's Clips × Minecraft — Locked Production Style Guide (v2)

**Status:** `APPROVED PRODUCTION`  
**Measured Baseline:** Calibrated against `ref-1`, `ref-2`, `ref-3` (`Ricks Clips`, 9:16, 30 fps) and engineered for **HyperFrames 0.9.104 + Local Three.js**.  
**Companion Skills:** Cross-check `mromidev/claude-animated-shorts` (MIT) and `artemnovitckii/claude-animation-skills` for lighting ratios and voxel Three.js craft.

---

## 1. Frame 0 & First 2 Seconds (Hook Law)
- **Full-bleed motion on `0.000s`:** Zero fade-in, zero intro card, zero big title banner.
- **Camera move:** Start medium-wide at `0.000s`, hit a fast **`0.33s–0.375s` whip-zoom** around `0.625s–1.000s` onto the key prop or character reaction.
- **Contradiction hook:** First sentence (0–5s) delivers an immediate surprise or contradiction.

## 2. Characters (3D Cel-Shaded Voxel Rigs + 2D Expressive Faces)
- **No raw per-scene SVG characters:** All actors use `style/CHARACTER_RIG_GUIDE.md` + `style/characters.json` (articulated Three.js voxel rigs with `MeshToonMaterial`, `#1A1A1A` BackSide inverted-hull ink outlines, oversized cartoon heads, and crisp `512×512` `CanvasTexture` faces).
- **Signature item rule:** Every character wears one instant-read accessory (fedora, studio headphones, cyan tunic, grass block) so silhouettes read in `< 0.5s`.
- **Mouth rule:** Mouths stay static during narrator lines and animate **only** on quoted dialogue lines; narrator is never shown.
- **Cartoon VFX:** Rage-purple face tint (`#6D2B8C`), sliding cyan sweat drops, ear steam puffs, radial speed lines, `0.35s` impact shake, and stylized voxel burst explosions.

## 3. 3D Minecraft World & Lighting
- **Look:** Glossy, cel-shaded 3D voxel worlds built in local Three.js (`InstancedMesh` terrain + crisp voxel props).
- **3-Point Lighting:** Warm directional sun (`#FFF1D0`, casting soft shadows) + cool hemisphere sky fill (`#4A6FA5`) + subtle colored rim light + lightweight additive/CSS glow on emissives (torches, eyes, portals, monitors).
- **Color Discipline:** One dominant biome palette + one high-contrast accent from `style/tokens.json`.

## 4. Pacing, Camera & Transitions (30–45s Format)
- **Shot length:** Average **`2.0s–2.6s`** per shot (4–5 shots per 10s clip); shortest reaction cut **`0.5s–0.8s`**.
- **Continuous camera life:** Every shot has smooth 3D camera drift (`1.00 -> 1.06` push, pan, or orbit)—zero frozen frames.
- **Whip-zooms:** `0.33s` fast zoom/whip-pan every `3–6s`.
- **Transitions:** Primarily **hard cuts** and **whip-zoom cuts** (`0.33s`), with occasional `0.38s` cross-dissolves for time/location shifts.

## 5. Layout, Safe Areas & Captions
- **Full-bleed 9:16 (`1080×1920`):** Subject stays inside the center **20%–70%** Y band.
- **Safe Margins:** Top `18%`, Bottom `28%`, Right `12%`, Left `5%`.
- **Captions (`ref_clean_white` default, rendered in HTML above `<canvas>`):**
  - Bold rounded sans-serif, sentence case, solid `#FFFFFF` with `#111111` outline, **no active highlight color**, **no big top headline banners**.
  - Size: **`4.0%`** height (`76px` at 1920h), centered at **`65%`** Y, **`1–3` words** per beat, synced from `data/timing.json`. (Toggleable to `none` in `CURRENT_VIDEO.md`.)
- **Zero prop text:** Monitors, signs, and levers use icons or abstract squiggles only.

## 6. Audio & Ending
- **Loudness:** **`-14.1 LUFS`** integrated, **`-2.2 dBFS`** true peak, **`1.5–3.2 LU`** LRA.
- **Voice:** `en-US-AndrewNeural` (`+6%` rate), word 1 `<= 0.25s`.
- **Music & SFX:** Rhythmic instrumental bed at `-20 dB` under voice, muting cleanly on comedy freeze-frames, layered with Minecraft + cartoon SFX on every beat.
- **Ending:** Default `punchline_hard_cut` (ironic sting + hard cut to black).
