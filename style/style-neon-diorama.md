# Add-On Style Profile: Neon Detective Diorama (Spider-Verse Halftone × 3D Evidence Table)

> **ISOLATED ADD-ON PROFILE:** Loaded ONLY when `CURRENT_VIDEO.md` specifies `Style Profile: style/STYLE_NEON_DIORAMA.md`. Leaves your Minecraft `style/STYLE.md`, `style/characters.json`, and `style/STYLE_ROBLOX_PARODY.md` 100% untouched.

---

## 1. Visual Identity & Concept

Every video plays out like a **high-budget gaming true-crime miniature**:

* **The World:** A dark obsidian blueprint desk (`#0D1117`) lit by a single warm swinging tungsten spotlight (`#FFF1D0`). Glossy 3D miniature game islands (city blocks, racetracks, arcade cabinets, glowing servers) sit on the desk like collector's dioramas.
* **The Connector:** Glowing neon-red conspiracy strings (`#FF2E5B`) physically whip across the table from red 3D thumbtacks to connect every clue and drive transitions between beats.
* **The Comic Polish:** A subtle `6%` opacity Ben-Day halftone dot overlay + sharp neon color-snaps turn every plot twist into a Spider-Verse-inspired visual punch without hurting Codespaces CPU render speed.

---

## 2. Dual-Frame-Rate Signature (`30 fps` Camera + `12 fps` Stepped Subjects)

This contrast is what makes the style look intentional, expensive, and unmistakably different from generic 3D renders—while staying 100% deterministic under HyperFrames `hf-seek`:

```js
// Smooth 30fps time for camera swoops, spotlights, conspiracy strings, and UI captions
const tSmooth = e.detail.time;

// Snappy 12fps Spider-Verse stepped time for vinyl-toy characters, cars, debris, and impact poses
const tStepped = Math.floor(tSmooth * 12) / 12;
```

* **Drive at `tSmooth` (`30 fps`):** Camera dollies, crane pull-outs, orbits, whip-zooms, spotlight sway, red string whip progress, and HTML captions.
* **Drive at `tStepped` (`12 fps`):** Character head turns, arm gestures, car wheel spins, brick explosions, stamp slams, and squash-and-stretch poses.
* **Zero Forbidden APIs:** Never use `requestAnimationFrame`, `THREE.Clock`, `Date.now()`, or `Math.random()`. Use pure functions of `tSmooth` / `tStepped` and seeded PRNG only.

---

## 3. Characters & Props: Glossy Vinyl-Toy Miniatures (Zero-Drift Spec)

Never hand-draw characters in per-scene inline SVG. Build every actor and vehicle once in `videos/<name>/rigs/` using clean Three.js geometric primitives:

* **Proportions:** Chunky, collectible vinyl-toy silhouettes (slightly oversized rounded head `1.3x`, compact smooth torso, simple articulated limbs, stubby stylized vehicles) so silhouettes read instantly in `< 0.5s`.
* **Material (`MeshToonMaterial` + Glossy Rim):**
  * 3-band nearest-filtered toon gradient map for bold comic shading.
  * Crisp specular/rim contrast so figures look like lacquered vinyl toys sitting under a desk lamp.
* **Ink Outline:** Inverted-hull child mesh using `THREE.MeshBasicMaterial({ color: 0x1A1A1A, side: THREE.BackSide })` scaled uniformly by `1.055`.
* **Expressive 2D Face (`512×512` `CanvasTexture`):**
  * Mapped onto a front face decal plane offset `+0.004` forward (prevents z-fighting).
  * Features: crisp dot/line eyes, thick expressive eyebrows, sliding cyan sweat drop (`#64D2FF`), rage-purple tint (`#6D2B8C`), and a minimal mouth that **animates ONLY on quoted dialogue lines** (narrator is never shown).
* **Zero Copyrighted Logos or Readable Prop Text:** Replace brand logos and UI popups with bold geometric icons (golden crown/star, red `X` stamp, glowing waypoint pillar, abstract squiggle code).

---

## 4. The Evidence Table & Conspiracy String System

Build the persistent desk once in Three.js and move the camera across miniature "clue islands":

* **Blueprint Table Surface:** Large flat plane textured with a procedural `1024×1024` `CanvasTexture`—obsidian `#0D1117` base with crisp `#1F2937` major/minor blueprint grid lines and faint concentric target circles under each diorama island.
* **Glowing Conspiracy Strings:** Use `THREE.TubeGeometry` along a `THREE.CatmullRomCurve3` anchored between 3D glossy red thumbtack pins (`#FF2E5B`). Animate the string whipping from Pin A to Pin B by updating `geometry.setDrawRange(0, Math.floor(totalIndices * clamp01(progress)))` strictly from `tSmooth`.
* **Table-Flip Reveal Transition:** Mount contrasting diorama sets on opposite sides of a circular/rectangular table tile (`top = boring grey prototype`, `bottom = neon climax city`) and rotate `tile.rotation.x` from `0` to `Math.PI` over `0.45s` for a jaw-dropping 3D transition.
* **CPU-Safe Shadows & Geometry:** Use `THREE.InstancedMesh` for bricks, coins, stars, and city buildings so total draw calls stay `< 50` under `--no-browser-gpu` SwiftShader. Enable `castShadow = true` on miniatures and `receiveShadow = true` on the table.

---

## 5. Color-Snap Palettes & Lighting Formula

### Core Palette Tokens

| Role | Hex | Usage |
| :--- | :--- | :--- |
| Obsidian Table | `#0D1117` | Desk surface, negative space, dark contrast |
| Blueprint Grid | `#1F2937` | Subtle table gridlines & measurement arcs |
| Tungsten Key Light | `#FFF1D0` | Primary warm overhead desk spotlight |
| Conspiracy / Siren Red | `#FF2E5B` | Red strings, thumbtacks, alert lights, danger |
| Siren / Glitch Cyan | `#00E5FF` | Police flash contrast, electrical sparks, rim glow |
| Vice Accent Magenta | `#FF2E93` | Hero car, neon skyline, climax color-snap |
| Blueprint Gold | `#F5C428` | Trophy icons, coins, wanted stars, circuits |
| Ink Outline | `#1A1A1A` | Inverted-hull outlines & caption strokes |
| Rage Tint | `#6D2B8C` | Comedic panic/rage face shift |

### 3-Point Chiaroscuro Lighting (CPU-Safe)

1. **Warm Overhead Spotlight (`#FFF1D0`, intensity `1.8`):** Tight cone illuminating the active miniature island with crisp soft ground shadows.
2. **Cool Rim / Fill (`#1E3A5F`, intensity `0.55`):** Keeps dark sides readable without washing out the moody obsidian vibe.
3. **Dynamic Color-Snap Point Light:** Snaps hue cleanly on story twists (e.g., muted grey `#64748B` for boring prototype → alternating `#FF2E5B` / `#00E5FF` siren strobes on the glitch → `#FF2E93` Vice magenta on the empire payoff).
4. **CPU-Safe Glow & Halftone Overlay:** Skip heavy WebGL multi-pass bloom on Codespaces CPU. Instead, use lightweight additive soft-glow sprites in Three.js plus an HTML/CSS top layer with:
   * Subtle Ben-Day halftone pattern (`radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)` at `8px 8px` background-size).
   * Edge vignette (`radial-gradient(circle, transparent 58%, rgba(0,0,0,0.45) 100%)`).
   * Momentary chromatic-aberration flash (`0.15s`) and radial comic speed lines on major impacts.

---

## 6. Hook, Camera, Pacing & Safe Areas (4-Step Viral Formula)

* **Frame `0.000s` (Stranger Picture Law):** Full-bleed bizarre action already frozen/moving on Frame 0—zero fade-in, zero intro card, zero big title banner. Hit a **`0.35s` whip-zoom** at `0.65s` into the weirdest focal detail.
* **Cut Cadence:** Hard cut, string-glide, or `0.33s` whip-zoom every **`1.5s–3.0s`** (`avg ~2.4s`). Every shot keeps subtle `1.00 -> 1.06` camera drift.
* **Impact Shakes:** `0.35s` damped camera shake (`18px` amplitude) on crashes, stamp slams, wire snaps, and reveals.
* **Safe Areas (`1080×1920`):**
  * Keep hero miniatures inside the **`20%–70%`** vertical band.
  * Keep Top **`18%`**, Bottom **`28%`**, Right **`12%`**, and Left **`5%`** clear of faces and text.
* **Captions (`ref_clean_white` in HTML above `<canvas>`):**
  * Bold rounded sans-serif, sentence case, solid `#FFFFFF` with `8px` `#111111` outline, **`4.0%`** frame height (`76px`), centered at **`65%` Y**, **`1–3` words** per beat synced strictly from `data/timing.json`, zero active-word highlight color.

---

## 7. Audio, Voice & 3-Act Synth-Crime BGM

* **Voiceover:** Single-pass `edge-tts` (`en-US-AndrewNeural`, `rate +10%`, `pitch +4Hz`), Word 1 `<= 0.15s`, FFmpeg silence tightening capping internal gaps `<= 0.16s` so a \~115-word script lands cleanly in **`36–40s`**.
* **3-Act BGM Curve:**
  * *Act 1 (Hook/Setup):* Slick low-end retro synthwave / noir bass groove (`-19 dB` under voice).
  * *Mandatory Drop-Out (`0.8s–1.2s`):* Hard vinyl-stop silence (`-inf dB`) right on the core glitch/twist beat.
  * *Act 2 (Escalation):* High-energy chase/arcade rhythm (`-19 dB`).
  * *Act 3 (Climax):* Bold neon synth swell (`-17 dB`) → instant hard cut on the final word.
* **Mastering Target:** `-14.1 LUFS` integrated, `<= -2.2 dBFS` true peak, `1.5–3.2 LU` LRA.

---

## 8. Visual QA Gate (Check Before Final Render)

Inspect EVERY snapshot in `videos/<name>/reports/` and verify:

1. Frame `0.000s` has full spotlight contrast (luma `>= 45`), active Stranger Picture subject, zero blank WebGL canvas, and zero big headline banner.
2. Miniature figures have crisp `#1A1A1A` inverted-hull outlines, cast visible shadows onto the obsidian blueprint table, and never drift across shots.
3. Conspiracy strings connect cleanly to thumbtacks with zero z-fighting against the desk surface.
4. `12fps` stepped subjects contrast cleanly against smooth `30fps` camera motion, with zero caption overflow or Shorts UI overlap.
5. Zero readable text on in-scene props and zero copyrighted logos.