# STYLE 05: NEON PAPERCRAFT ARCADE
*Reference DNA: Mixed-Media Folded Papercraft × Anime Kinetic Motion Graphics*

## 1. Visual Identity & Look-Dev
- **Core Aesthetic:** Explosive high-retention mixed-media look colliding matte folded-cardboard/papercraft Minecraft models with razor-sharp 2D anime vector VFX on a pitch-black `#0C0C0E` obsidian stage. Electric emerald `#00FF66`, neon magenta `#FF007F`, diamond cyan `#00F0FF`, and blaze orange `#FF6600` slash across the screen.
- **Reference Sheet:** Inspect `style-sheet.png` in this folder before authoring or approving any QA frame.

## 2. Three.js + HyperFrames Implementation
- **Papercraft Models:** Matte kraft/cardstock `CanvasTexture` with visible fold-crease bump lines (`roughness: 0.92`, `metalness: 0.0`), lit with hard colored rim lights (`#00F0FF` cyan + `#FF007F` magenta) so folded edges catch neon highlights.
- **Layered Depth Trick (Typography Behind Character):** Render oversized kinetic display text (`CLUTCH!`, `RESPAWN!`) on an HTML/CSS layer *behind* a transparent-background WebGL Three.js canvas (`alpha: true`) so the papercraft warrior leaps literally *in front of* the giant words.
- **2D Anime VFX & Live HUD (HTML/SVG + GSAP):**
  - Neon slash smears, pixel-glitch bursts, and **2-frame black-and-white comic impact flashes** on big hits.
  - Stylized glowing Minecraft heart-bar (top) and XP-bar (bottom) that animate live (hearts draining/flashing on damage, XP spiking on clutch).

## 3. Camera & Transition Grammar
- **Pacing:** Hyper-kinetic **0.8–1.8 second** beat changes — built for maximum Gen-Z Shorts retention.
- **Movement:**
  - *Dutch-Angle Snap Zoom:* Aggressive `10°–15°` tilt with punchy `0.2s` crash-zooms.
  - *Pop-Up Origami Transitions:* A folded papercraft crafting table or block snaps open flat-to-3D to introduce the next scene.
  - *Hit-Stop Freeze:* `3-frame` freeze + B&W comic flash + chromatic aberration RGB split on every sword slash or clutch save.

## 4. Captions & Typography
- **Font:** Kinetic brutalist condensed display (`Anton`, `Bangers`, or `Bebas Neue` tilted `-6°` italic).
- **Color:** Pure white `#FFFFFF` with `#FF007F` / `#00F0FF` chromatic RGB edge-offset.
- **Layout:** Giant single-word impact callouts behind the character + tight rapid-fire 1–2 word captions lower-center (`76% Y`) above the glowing XP bar.

## 5. Narration Direction (Edge TTS & Delivery)
- **Persona:** High-adrenaline, rapid-fire esports/hype storyteller — every sentence drives momentum toward the clutch payoff.
- **Voice Preset:** `en-US-AndrewNeural`, `rate +13%`, `pitch +6Hz`.
- **Pacing Rule:** Razor-tight `<= 0.10s` silence gaps, Word 1 `<= 0.10s`.

## 6. SFX & BGM Sound Design
- **BGM:** High-energy phonk / electronic arcade-trap beat (`-18 dB`) with punchy sidechained kick. Drop bass out for `0.25s` right before the impact-frame hit, then slam back in.
- **Signature SFX Palette:**
  - *Anime/Arcade:* Razor blade *SHING-SWISH*, digital pixel-glitch *BZZT*, bass drop *BOOM*, crisp paper-fold *SNAP* on origami transitions.
  - *Minecraft Remixed:* Stylized retro 8-bit XP orb chime, heart-damage *thwack*, diamond sword gleam.
- **Loudness Target:** `-14.1 LUFS` integrated, `-2.2 dBFS` true peak.

## 7. Visual QA Checklist (Compare Against `style-sheet.png`)
- [ ] Visible matte folded-paper creases on the 3D character/blocks (contrasting sharply against glossy neon 2D VFX).
- [ ] Background kinetic typography sits cleanly *behind* the character silhouette without clashing with foreground captions.
- [ ] Heart-bar and XP-bar stay strictly inside Shorts safe zones (top `>= 12%`, bottom `<= 88%`).
- [ ] At least one 2-frame B&W comic impact flash or pixel-glitch burst lands on the climax beat.
