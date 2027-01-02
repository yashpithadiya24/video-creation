# STYLE 04: ISOMETRIC CASEFILE
*Reference DNA: Fern × Vox × Prestige Investigative Documentary*

## 1. Visual Identity & Look-Dev
- **Core Aesthetic:** Moody floating isometric Minecraft chunk dioramas suspended in a deep obsidian-slate void (`#0D111A`). Bathed in cold `6800K` moonlight fog with a single warm `2200K` amber lantern acting as the focal point, overlaid with razor-sharp editorial investigative HUD graphics.
- **Reference Sheet:** Inspect `style-sheet.png` in this folder before authoring or approving any QA frame.

## 2. Three.js + HyperFrames Implementation
- **Camera:** Orthographic or ultra-narrow perspective (`22° FOV`) locked to classic isometric angles (`35.264°` pitch, `45°` yaw) with slow orbital sweeps.
- **Atmosphere:** `THREE.FogExp2('#0D111A', 0.035)` + layered volumetric mist cards + single warm `PointLight('#F39C12')` casting dramatic long shadows across snow/stone voxels.
- **Editorial HUD Layer (HTML/SVG + GSAP):**
  - Frosted dark-glass evidence cards (`backdrop-filter: blur(8px)`, `1px solid rgba(255,255,255,0.12)`).
  - Animated dotted `#E63946` signal-red tracking paths and targeting reticles.
  - Coordinate pins (`X: -412  Y: 14`) and bottom audio-waveform/timeline scrubbers.

## 3. Camera & Transition Grammar
- **Pacing:** Measured **2.0–3.2 second** beats; tension builds through precision data reveals rather than frantic cuts.
- **Movement:**
  - *Isometric Orbit:* Slow `8°–15°` glide around the floating fortress chunk.
  - *Radar-to-Chunk Dive:* Top-down green/amber voxel radar map snaps cleanly into a foggy isometric close-up of a ruined Nether portal.
  - *Graphic Wipes:* Crisp red crosshair lock-on transitions.

## 4. Captions & Typography
- **Font Pairing:** Swiss Grotesque bold (`Inter Bold` / `Helvetica Neue Bold`) for headlines/captions + Monospace (`JetBrains Mono`) for coordinates, timestamps, and evidence tags.
- **Color:** Paper white `#F4F6FA` with signal-red `#E63946` timestamp/key-word accents.
- **Layout:** Clean left-aligned or centered-low editorial block (`78%–84% Y`), subtle fade-slide (`4px` upward, `0.12s`).

## 5. Narration Direction (Edge TTS & Delivery)
- **Persona:** Measured, gripping true-crime / investigative documentary narrator — calm, authoritative, making server history feel like a declassified dossier.
- **Voice Preset:** `en-US-AndrewNeural` (or `en-US-ChristopherNeural`), `rate +4%`, `pitch -3Hz`.
- **Pacing Rule:** Clean `<= 0.20s` gaps; pause `0.35s` on timestamp/day-counter reveals (`"Day forty-seven."`).

## 6. SFX & BGM Sound Design
- **BGM:** Deep atmospheric synth-doc pulse (`-20 dB`), subtle ticking tension bass, cold ambient wind.
- **Signature SFX Palette:**
  - *UI/Telemetry:* Crisp digital *click-lock* when coordinate pins land, soft radar *ping*, subtle typewriter/data-stream flutter on evidence cards.
  - *World:* Distant muffled Nether portal hum, cold wind sweep, low sub-bass hit on chapter timestamps.
- **Loudness Target:** `-14.1 LUFS` integrated, `-2.2 dBFS` true peak.

## 7. Visual QA Checklist (Compare Against `style-sheet.png`)
- [ ] Floating chunk edges look cleanly cut like a miniature museum specimen in `#0D111A` void.
- [ ] At least one warm `#F39C12` lantern/torch focal light cuts through the `#4C637A` cold moonlight.
- [ ] Frosted-glass evidence cards and red dotted lines are sharp, aligned, and never obscure the main chunk focal point.
- [ ] Monospace telemetry text stays legible on 1080p mobile screens (`>= 24px` rendered).
