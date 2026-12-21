# Rick's Clips × Minecraft — Locked Production Style Guide

**Status:** `APPROVED PRODUCTION`.  
**Measured Baseline:** Calibrated directly against `ref-1`, `ref-2`, `ref-3` (`Ricks Clips`, 9:16, 30 fps) and upgraded for our **2D-Inked Minecraft Characters in Glossy 3D Voxel Worlds** identity.  
**Reference Skill:** For advanced 2D-in-3D lighting, shadow balance, and Three.js/canvas composition patterns, cross-check `mromidev/claude-animated-shorts` (MIT).

---

## 1. Frame 0 & First 2 Seconds (Hook Law)
- **Full-bleed motion on `0.000s`:** Zero fade-in, zero intro card, zero big title banner.
- **Camera move:** Start medium-wide at `0.000s`, execute a fast **`0.33s–0.375s` whip-zoom** around `0.625s–1.000s` onto the key prop or comedic reveal (matching `ref-1` and `ref-2`).
- **Contradiction hook:** The first sentence (0–5s) must set up an immediate contradiction or surprise.

## 2. Character Design (Our Minecraft × Ricks Clips Signature)
- **Proportions:** Flat 2D **square/voxel-headed** cartoon characters composited into 3D voxel sets.
- **Line & Face:** Crisp `#F5F5F5` (or mob-tinted) face fill, thick `#1A1A1A` dark-ink outline (`5px` at 1080p), deadpan dot/line eyes, hyper-expressive thick eyebrows, thin stick-voxel limbs, and **one signature costume item** per character (defined in `style/characters.json`).
- **Animation:** Snappy pose-to-pose, gentle head bob on emphasis, squash-and-stretch on impacts, **mouth animates ONLY on quoted lines** (narrator is never shown).
- **Cartoon VFX:** Sweat drops, rage-purple face shifts (`#6D2B8C`), ear steam puffs, impact cracks, radial speed lines, glowing highlights, and a big stylized cartoon payoff explosion/collapse.

## 3. 3D Minecraft World & Lighting ("The Secret to Matching Ricks Clips")
- **Look:** Glossy, saturated, Pixar-lite / shader-lit 3D Minecraft voxel environments—never flat untextured boxes.
- **Lighting Formula:**
  - Strong directional sunlight or warm practical lamp (`keyLight`) casting clean soft shadows.
  - Cool sky/ambient fill (`fillLight`) so shadows stay rich blue/teal rather than muddy grey.
  - Subtle bloom (`0.25–0.35` intensity) on torches, portals, monitors, and glowing eyes.
  - Soft background depth-of-field blur so 2D inked characters pop cleanly in the foreground.
- **Color Discipline:** One dominant biome color per scene + one high-contrast accent color (all hex codes live in `style/tokens.json`).

## 4. Pacing, Camera & Transitions (30–45s Format)
- **Shot length:** Average **`2.0s–2.6s`** per shot (4–5 shots per 10s clip); shortest reaction cut **`0.5s–0.8s`**.
- **Continuous camera life:** Every shot drifts (`1.00 -> 1.06` zoom, pan, or orbit)—zero frozen frames.
- **Whip-zooms:** `0.33s` fast zoom/whip-pan every `3–6s`.
- **Impact shakes:** `0.35s` damped camera shake on slams, reveals, and explosions.
- **Transitions:** Primarily **hard cuts** and **motion-blurred whip-zoom cuts** (`0.33s`), using `0.35s–0.40s` cross-dissolves sparingly for time/location jumps.

## 5. Layout, Safe Areas & Captions
- **Full-bleed 9:16 (`1080×1920`):** Zero letterbox bars, zero split-screen boxes unless scripted for a gag.
- **Subject zone:** Main character/prop sits inside the center **20%–70%** vertical band.
- **Shorts Safe Margins:** Top `18%` clear (sky/ceiling), Bottom `28%` clear (ground/floor), Right `12%` clear (YouTube Shorts / Reels UI buttons), Left `5%` clear.
- **Captions (`ref_clean_white` default):**
  - Small bold rounded sans-serif, sentence case, solid `#FFFFFF` with `#111111` outline/drop-shadow, **no active-word highlight color**, **no big top headline banners**.
  - Size: **`4.0%`** of frame height (`~76px` at 1920h), centered horizontally at **`65%`** from top, **`1–3` words** at a time, instant frame-synced swap from `data/timing.json`.
  - *(Toggleable to `none` in `CURRENT_VIDEO.md` for pure text-free Ricks Clips renders.)*
- **Zero prop text:** Signs, monitors, and papers inside scenes use icons or abstract pixel squiggles only.

## 6. Audio, Voice & Sound Design
- **Loudness target:** **`-14.1 LUFS`** integrated, **`-2.2 dBFS`** true peak, **`1.5–3.2 LU`** LRA.
- **Voice:** Energetic, present-tense conversational storytelling (`en-US-AndrewNeural`, rate `+4%` to `+8%`), first word within `0.25s`.
- **Music:** Continuous rhythmic adventure/comedic instrumental bed (`-20 dB` under voice) that swells into the climax and cuts dead on record-scratch/freeze gags.
- **SFX:** Layered on every visual beat—whooshes on whip-zooms, Minecraft-flavored mechanical/block clicks, cartoon boings/splats, Creeper fuse/impact booms, and comedic pops.

## 7. Ending Rule
- Default to **`punchline_hard_cut`** (matching `ref-1`, `ref-2`, `ref-3`: end on an ironic twist + dramatic image/explosion, hard cut to black). Use `seamless_loop` only when explicitly set in `CURRENT_VIDEO.md`.
