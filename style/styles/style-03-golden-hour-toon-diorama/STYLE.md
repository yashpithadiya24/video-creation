# STYLE 03: GOLDEN HOUR TOON DIORAMA
*Reference DNA: Rick's Clips × Pixar-Lit Voxel World*

## 1. Visual Identity & Look-Dev
- **Core Aesthetic:** Rich, sun-drenched 3D voxel worlds with dramatic golden-hour volumetric sunbeams (`5200K` warm key + `8500K` cool teal shadow fill) paired with thick-outlined cel-shaded Minecraft characters sporting hilarious, exaggerated 2D cartoon faces.
- **Secret Sauce:** Lighting contrast is everything — deep cool-teal shadow pools make golden sunlight and bright toon characters pop off mobile screens instantly.
- **Reference Sheet:** Inspect `style-sheet.png` in this folder before authoring or approving any QA frame.

## 2. Three.js + HyperFrames Implementation
- **Environment:** `InstancedMesh` voxel village/terrain using warm sunlit `MeshStandardMaterial` + volumetric light-shaft cones (`AdditiveBlending`, low opacity) + floating golden dust particles.
- **Characters:** `VoxelRigFactory.js` (`MeshToonMaterial` + `#161418` inverted-hull `2–3px` ink outline) + `512x512` `CanvasTexture` expressive 2D faces (`smug_grin`, `wide_eyed_panic`, `deadpan_stare`) animated on stepped `12 fps` snaps.
- **2D Comic Overlays (HTML/GSAP):** Sweat drops, panic lines, dust puffs, and whip-zoom smear frames layered cleanly above the WebGL canvas.

## 3. Camera & Transition Grammar
- **Pacing:** Snappy **1.5–2.2 second** cuts locked tightly to comedic beats.
- **Movement:**
  - *Hook Whip-Zoom:* Fast `0.35s` punch-in at `~0.65s` on the opening contradiction.
  - *Reaction Cutbacks:* Instant hard cut from wide action to tight deadpan close-up.
  - *Backlit Silhouettes:* Dramatic sunset cliff silhouette right before an ironic punchline.

## 4. Captions & Typography
- **Font:** Chunky rounded display sans (`Luckiest Guy`, `Lilita One`, or `Fredoka Bold`).
- **Color:** White `#FFFFFF` with bright golden-yellow `#FFC738` accent word, heavy `#161418` outline + hard drop-shadow.
- **Layout:** 1–3 words, centered low (`76%–80% Y`), snappy `1.08 -> 1.00` scale pop on word emphasis.

## 5. Narration Direction (Edge TTS & Delivery)
- **Persona:** Fast, energetic, slightly mischievous storyteller — builds up a ridiculous premise, drops `"You see..."` on the reveal, and lands a dry ironic sting.
- **Voice Preset:** `en-US-AndrewNeural`, `rate +10%`, `pitch +4Hz`.
- **Pacing Rule:** Zero dead air (`<= 0.14s` gaps), Word 1 `<= 0.15s`.

## 6. SFX & BGM Sound Design
- **BGM:** Upbeat quirky acoustic-pizzicato or bouncy adventure groove (`-19 dB`). Hard record-scratch or abrupt music cut right before the ironic punchline.
- **Signature SFX Palette:**
  - *Comedy:* Crisp bubble *pop*, woodblock *bonk*, comic *boing*, cartoon *whoosh* on whip-pans.
  - *Minecraft Accents:* Stylized footstep patters, villager *hmm*-inspired tonal blip, chest creak.
- **Loudness Target:** `-14.1 LUFS` integrated, `-2.2 dBFS` true peak.

## 7. Visual QA Checklist (Compare Against `style-sheet.png`)
- [ ] Visible warm-gold key light vs. cool-teal shadow contrast on every outdoor shot.
- [ ] Character faces read instantly at phone thumbnail size (high-contrast white sclera + bold inked brows).
- [ ] Dust puffs and comic sweat drops feel integrated with lighting, not pasted randomly.
- [ ] Captions pop cleanly with zero overlap on character mouths.
