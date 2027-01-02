# STYLE 02: TACTILE MACRO CUTAWAY
*Reference DNA: Zack D. Films × Miniature Clay-Resin Toy Diorama*

## 1. Visual Identity & Look-Dev
- **Core Aesthetic:** Ultra-clean, physically tactile miniature 3D Minecraft shot on a bright studio cyclorama (`#EAE5E3`). Blocks feel like matte hand-sculpted clay-resin, brushed iron, and translucent glowing magma glass — zero cheap plastic sheen.
- **Signature Hook (The Cutaway):** Every episode features at least one **35° anatomical or mechanical cross-section cutaway** slicing cleanly into a mob, block, or underground chunk to reveal glowing redstone conduits, brass clockwork gears, or molten cores inside.
- **Reference Sheet:** Inspect `style-sheet.png` in this folder before authoring or approving any QA frame.

## 2. Three.js + HyperFrames Implementation
- **Materials:** `MeshStandardMaterial` with `roughness: 0.75–0.85` (matte clay-resin) and procedural micro-grain `bumpMap`; metallic internal gears (`metalness: 0.85`, `roughness: 0.28`); emissive internal conduits (`emissive: #FF5900`, `emissiveIntensity: 3.5` with subtle CSS/bloom glow).
- **Cutaway Mechanics:** Enable `renderer.localClippingEnabled = true` and animate a `THREE.Plane` via `hf-seek` to glide open the 35° cutaway smoothly in sync with narration.
- **Lighting Rig:** Clean bright studio sweep (`#EAE5E3`), warm `3200K` soft top-left key light (`DirectionalLight` with soft PCF shadows), dual `5600K` cool high-contrast rim lights tracing the cutaway edges.
- **HTML/SVG Technical Overlay:** Thin `1.5px` slate/crimson technical leader lines (`#2A2E33` / `#D91A2A`) with crisp uppercase monospace labels (`PULSING TNT CORE`, `REDSTONE CONDUIT`) animated via paused GSAP `stroke-dashoffset`.

## 3. Camera & Transition Grammar
- **Pacing:** New camera angle every **1.5–2.8 seconds** (classic Zack D. Films rhythm).
- **Movement:**
  - *85mm Macro Lens Feel:* Narrow FOV (`28°–32°`) for genuine miniature toy-macro compression.
  - *Studio Orbit:* Smooth 15°–45° orbital sweeps around a floating chunk or sliced mob.
  - *Macro Dive:* Clean zoom from full subject directly into the internal mechanism.
  - *Bullet-Time Freeze:* Freeze shattered clay micro-debris mid-air while the camera orbits cleanly around the impact.

## 4. Captions & Typography
- **Font:** Clean bold condensed geometric sans-serif (`Barlow Condensed Bold`, `Inter Black`, or `Space Grotesk Bold`).
- **Color:** Pure white `#FFFFFF` + crimson `#D91A2A` emphasis word inside a compact dark slate pill (`#1A1D21`), centered low (`82% Y`).
- **Layout:** 1–3 words per chunk, razor-sharp crisp cuts, zero cartoon bounce.

## 5. Narration Direction (Edge TTS & Delivery)
- **Persona:** Crisp, deadpan-curious science/mechanics explainer — calm authority that makes absurd Minecraft facts sound like a forensic lab breakdown.
- **Voice Preset:** `en-US-AndrewNeural`, `rate +8%`, `pitch -2Hz`.
- **Pacing Rule:** Tight `<= 0.16s` silence gaps, Word 1 `<= 0.15s`. Use a `0.3s` beat of silence right before a major mechanical snap or detonation.

## 6. SFX & BGM Sound Design
- **BGM:** Minimalist curious plucked marimba / light pizzicato + soft mechanical clockwork pulse (`-22 dB`). Stays out of the way of Foley.
- **Signature SFX Palette (Hyper-Literal ASMR Foley):**
  - *Cutaway Slice:* Crisp ceramic/blade *shing-slice*.
  - *Internal Mechanics:* Precision watch gears *tick-tick*, electrical redstone *zzzt*, sizzling fuse *tssss*.
  - *Impacts:* Matte clay tile *clack*, stone shatter micro-debris *crunch-clatter*, mechanical keyboard *clack*.
- **Loudness Target:** `-14.1 LUFS` integrated, `-2.2 dBFS` true peak.

## 7. Visual QA Checklist (Compare Against `style-sheet.png`)
- [ ] Bright `#EAE5E3` studio cyclorama with soft grounded contact shadows (no floating disconnected shadows).
- [ ] Matte clay-resin texture reads clearly (zero flat untextured plastic or blown-out white highlights).
- [ ] Internal cutaway objects (`emissive` redstone/TNT, brass gears) have crisp rim separation from the exterior shell.
- [ ] Technical leader lines never collide with captions or Shorts right-side buttons.
