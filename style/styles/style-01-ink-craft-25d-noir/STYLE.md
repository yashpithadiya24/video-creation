# STYLE 01: INK-CRAFT 2.5D NOIR
*Reference DNA: Zelva Studio × Spider-Verse × Indie Graphic Novel Minecraft*

## 1. Visual Identity & Look-Dev
- **Core Aesthetic:** Hand-inked 2.5D graphic novel brought into a blocky Minecraft world. Chunky, slightly uneven black ink outlines (`#14171A`, 4–8px visual weight) wrap every voxel silhouette and character rig. Flat gouache/cel fills sit under a subtle `12%` coarse paper grain and selective Ben-Day halftone shadows.
- **Figure-Ground Rule:** Characters and key props ALWAYS carry warm light (`#F59E0B` torch amber / `#F08060` coral skin) against deep, cool atmospheric backgrounds (`#0B2533` Prussian teal). During danger or plot twists, flip background lighting abruptly to `#991B1B` crimson.
- **Reference Sheet:** Inspect `style-sheet.png` in this folder before authoring or approving any QA frame.

## 2. Three.js + HyperFrames Implementation
- **Materials:** `MeshToonMaterial` with a 3-band sharp `DataTexture` gradient map + inverted-hull outline mesh (`BackSide`, `#14171A`, thickness scaled to camera distance).
- **2.5D Parallax Depth:** Arrange every scene in 3 distinct Z-layers (Foreground silhouettes `z = +4`, Midground actors `z = 0`, Painted/fogged voxel background `z = -8` to `-18`).
- **2D Inked Faces:** Render expressive eyes, brows, and mouths onto `512x512` `CanvasTexture` using hand-drawn thick ink strokes (zero sterile geometric circles).
- **HTML/CSS Post-Overlay:** Full-frame `pointer-events: none` subtle paper grain PNG (`mix-blend-mode: overlay`, `opacity: 0.12`) + vignette (`radial-gradient`).

## 3. Camera & Transition Grammar
- **Pacing:** New shot every **2.0–2.8 seconds**. Clean **hard cuts** between shots (no cheesy dissolves or spins).
- **Movement (Smooth & Hypnotic — Never Shaky):**
  - *Tension Push-In:* Slow `1.00 -> 1.09` dolly toward the character's eyes before a decision.
  - *Scale Pull-Back:* Smooth pull-out from a torch/detail to reveal a massive dark cavern.
  - *Parallax Pan:* Steady horizontal slide across a misty voxel forest so foreground trees glide past midground actors.
  - *Power Angles:* Low angle looking up at threats (Creeper/Warden); high angle looking down at trapped players.

## 4. Captions & Typography
- **Font:** Bold rounded comic/grotesque sans-serif (e.g., `Fredoka`, `Rubik Black`, or `Outfit ExtraBold`).
- **Color:** Mustard yellow `#F5B800` fill, thick `8px` charcoal `#14171A` outline, hard offset drop-shadow.
- **Layout:** 1–3 words per beat, ALL CAPS, centered low (`78%–82% Y`), zero bounce — crisp 1-frame pop synced to word boundary.

## 5. Narration Direction (Edge TTS & Delivery)
- **Persona:** Calm, slightly gravelly, unhurried campfire storyteller who knows a dark secret.
- **Voice Preset:** `en-US-AndrewNeural` (or `en-US-BrianNeural`), `rate +2%` to `+4%`, `pitch -4Hz`.
- **Pacing Rule:** Tighten dead air to `<= 0.22s` normally, **EXCEPT** preserve an intentional `0.35s–0.45s` pause right before the twist line.

## 6. SFX & BGM Sound Design
- **BGM:** Quiet dark ambient drone / low bowed cello / sparse piano notes (`-22 dB`). Never upbeat or busy. Cut BGM completely dead for `0.5s` on the twist reveal.
- **Signature SFX Palette:**
  - *Atmosphere:* Subtle cave wind, distant water drip, crackling torch fire.
  - *Transitions:* Deep muted sub-thump on hard cuts into danger lighting, faint paper-turn rustle on scene shifts.
  - *Actions:* Heavy gravel footsteps, echoing stone scrape, low Creeper hiss in reverb.
- **Loudness Target:** `-14.1 LUFS` integrated, `-2.2 dBFS` true peak.

## 7. Visual QA Checklist (Compare Against `style-sheet.png`)
- [ ] Every foreground voxel and actor has clean `#14171A` ink outlines with zero z-fighting.
- [ ] Clear warm-subject vs. cool-background separation (or crimson danger flip).
- [ ] Subtle paper grain visible without muddying captions.
- [ ] Mustard yellow captions legible inside Shorts safe zone (`80%` width, clear of right-side UI icons).
