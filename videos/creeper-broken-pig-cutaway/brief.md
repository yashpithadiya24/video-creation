# Production Brief — `creeper-broken-pig-cutaway`

## 1. Episode Lock & Active Style Profile
- **Slug:** `creeper-broken-pig-cutaway`
- **Style ID:** `style-02-tactile-macro-cutaway` *(Tactile Macro Cutaway — Zack D. Films × Miniature Clay-Resin Minecraft)*
- **Style Snapshot:** `videos/creeper-broken-pig-cutaway/style-used.md`
- **Style Tokens:** `style/styles/style-02-tactile-macro-cutaway/tokens.json`
- **Visual Look-Dev Target:** `style/styles/style-02-tactile-macro-cutaway/style-sheet.png`
- **Format:** `9:16` (`1080×1920`, `30 fps` smooth camera + optional `12 fps` micro-stepped gear/debris snap accents), target **`40s`** (`38–43s`, `4` clips / `12` shots)
- **Ending Mode:** `cutaway_flash_hard_cut`

## 2. Palette, Lighting & Surface Contract
- **Palette (from `style-02-tactile-macro-cutaway/tokens.json`):**
  - Studio bone white cyclorama: `#EAE5E3`
  - Matte emerald Creeper shell: `#2A6E48` (with light/dark leaf-camo micro-tiles)
  - Molten orange redstone conduits / glow: `#FF5900`
  - Slate shadow / callout strokes: `#2A2E33`
  - Crimson alert emphasis / arrows: `#D91A2A`
  - Brass clockwork gears: `#C99738`
  - Pig clay pink: `#E89CA8`
  - Caption pill dark slate: `#1A1D21`
- **Camera & Optics:** `fov = 30°` (85mm macro lens compression matching `tokens.json` `fov_deg: 30`; keep horizontal framing verified against `9:16` `tan(15°) * 0.5625 = 0.1507 × dist` — pull full-height reveals back cleanly so the entire Creeper/plinth clears top `18%`, bottom `28%`, and right `12%`!).
- **Lighting Rig:**
  - Warm `3200K` soft top-left key light (`#FFE4C4`, intensity `1.8`, `PCFSoftShadowMap` `1024×1024`, tight frustum)
  - Dual `5600K` cool high-contrast rim lights (`#D8EEFF`, intensity `1.4`) carving cutaway edges
  - Subtle studio `PMREMGenerator` environment map (compact hero specular/brass reflections)
  - `renderer.toneMapping = THREE.ACESFilmicToneMapping`, `exposure = 1.05`
  - `renderer.localClippingEnabled = true` for the animated 35° anatomical cutaway plane
- **CPU SwiftShader Safety (per `LEARNINGS.md`):**
  - Use `MeshStandardMaterial` + procedural micro-grain `bumpMap` on hero cutaway/pig/gears/TNT/debris (matte clay-resin `roughness: 0.78–0.85`; brass `metalness: 0.85, roughness: 0.28`; conduits `emissive: #FF5900, emissiveIntensity: 3.5` + CPU-safe additive glow sprites/CSS radial bloom).
  - Keep the large screen-filling `#EAE5E3` studio cyclorama floor/backdrop on a fast soft-shadow `MeshLambertMaterial` / vertex-gradient studio dome (with radial AO contact shadows under every prop) so CPU SwiftShader render times stay practical without killing the tactile matte clay-resin look on the hero subjects!
  - Use `THREE.InstancedMesh` for micro-debris cubes, cascading green leaf tiles, and plinth voxels (`< 50` draw calls total).

## 3. Cast & Tactile Miniature Models (Episode-Local PBR Set)
*Note: Style 02 does NOT use standard cel-shaded human actor rigs from `characters.json`—it uses episode-local tactile clay-resin voxel models + optional `FaceCanvas` relief details (zero hand-coded per-scene SVG characters).*
1. **`clay_creeper_cutaway`** — Matte clay-resin Creeper (`roughness: 0.78`, micro-grain `bumpMap`, subtle chamfered/beveled blocks) with animated 35° `THREE.Plane` cutaway exposing:
   - Cream analog clock dial inside upper head (matching `style-sheet.png`)
   - Spinning internal `#C99738` brass clockwork gears
   - Glowing `#FF5900` redstone conduits winding into chest and legs
   - Internal dry-leaf structural ribs
   - Central pulsing red-and-white TNT block (with sizzling additive spark fuse)
2. **`clay_pig_morph`** — Matte pink (`#E89CA8`) clay-resin voxel Pig whose torso dimensions (`scaleY` / `scaleZ`) ratchet cleanly from horizontal quadruped into the tall 4-legged Creeper silhouette, plus carved indent frown in Shot 7.
3. **`code_dimension_plate`** — Frosted-slate technical callout overlay (`HEIGHT: 0.9` ↔ `LENGTH: 1.7`) with thin `1.5px` `#2A2E33` / `#D91A2A` leader lines animated via paused GSAP `stroke-dashoffset` (HTML/GSAP layer).
4. **`mini_voxel_base`** — Studio-lit miniature oak-and-cobblestone starter house + tiny crafting table sitting on a floating `7×7` matte-resin grass plinth with seeded `InstancedMesh` breakable debris cubes.
5. **`studio_cyclorama`** — Seamless `#EAE5E3` infinity sweep + grounded soft contact shadow discs (hidden automatically on airborne debris/floating props!).
6. **`wireframe_bbox_and_key`** — Minimalist `X / Y / Z` axis wireframe bounding cube + brushed-iron miniature keyboard key (`Shot 3`).
7. **`irc_chat_card`** — Compact frosted-dark `#minecraft • 2009-08-20` chat overlay card (`Shot 7`, stays clear of captions and right `12%` safe zone).

## 4. Captions, Technical Overlays & Audio Plan
- **Caption Mode:** `macro_clean_boxed` (`#FFFFFF` bold condensed uppercase + `#D91A2A` emphasis word inside `#1A1D21` dark slate pill, `1–3` words, centered low at `82% Y` — note: verify exact placement against HyperFrames Shorts safe-zone check before finalizing, adjusting slightly left/width if right `12%` triggers any warning!).
- **Technical Overlays (Style 02):** `1.5px` slate/crimson leader lines with crisp uppercase monospace labels (`35° CUTAWAY`, `BRASS CLOCKWORK`, `PULSING TNT CORE`, `REDSTONE CONDUIT`, `HEIGHT: 0.9` ↔ `LENGTH: 1.7`, `DESTRUCTION RADIUS: 3 BLOCKS`). Zero decorative clutter.
- **Voice Preset (Step 5):** `EDGE_VOICE=en-US-AndrewNeural`, `RATE="+8%"`, `PITCH="-2Hz"`, target Word 1 `<= 0.15s`, internal silences tightened to `<= 0.16s` (note: pass `RATE` and `PITCH` explicitly when invoking `scripts/voice.sh`).
- **BGM Plan (Minimalist Precision Curiosity Bed):**
  - *Act 1 (s01–s04):* Subtle plucked marimba + soft clockwork tick pulse (`-22 dB`).
  - *Drop-Out #1 (s05):* Hard `-inf dB` silence on *"he accidentally swapped its height and length."*
  - *Act 2 (s06–s09):* Tight curious pizzicato + rising tension tick (`-20 dB`).
  - *Drop-Out #2 (s10 pre-hiss):* `0.4s` micro-silence right before fuse ignites.
  - *Act 3 (s10–s12):* Warm low cinematic pulse → sharp fuse hiss cut on `"for you."`
- **Target Loudness:** `-14.1 LUFS` integrated, `<= -2.2 dBFS` true peak (`TP=-2.5` pre-AAC), `1.5–3.2 LU` LRA.
- **Prototype Pair (Step 6):** **Clip 1 Hook (`s01–s03`)** + **Climax Shot (`s11`, Bullet-Time Detonation Freeze)** strictly driven by `hf-seek` and `data/timing.json`.

## 5. Mandatory Visual Enrichment Checklist (`style/visual-keywords.md`)
- **Lighting:** `HDRI Lighting` (`PMREMGenerator` studio map), `Soft Shadows` (`PCFSoftShadowMap`), `Contact Shadows` (grounded discs, hidden on airborne props), `Fresnel Rim Light` (dual `5600K` rims), `Tone Mapping (ACESFilmic)`
- **Surfaces:** `Procedural Noise` + micro-grain `bumpMap` (`CanvasTexture`), `PBR Materials` (matte clay vs brushed iron vs polished brass vs emissive conduits), `Beveled Edges` on hero blocks/gears/keycap, `Decals` (scorch crater ring on plinth post-blast in `s12`)
- **Atmosphere:** `GPU Instancing` (`InstancedMesh` debris, green leaf tiles, plinth voxels), `GPU Particles` (seeded fuse sparks & smoke puffs), `Emissive Bloom` (CPU-safe additive glow sprites/CSS halo on `#FF5900` conduits & TNT core), subtle studio haze depth
- **Animation Feel:** `Squash and Stretch` (Creeper swell `s10` + pig ratchet `s06`), `Hit Stop` (`0.08s` freeze entering `s11` detonation), `Secondary Motion` (`t - 0.08s` gear backlash & spark drift), `Micro-Motion` (clock tick, gear rotation, fuse flicker), `Anticipation & Overshoot` (magnetic tile snap `s04`, leaf domino flip `s08`), `Camera Damping` (smoothstep macro orbits & tilt-ups), `Parallax Foreground Framing` (blurred keyboard key `s03`, foreground debris `s11`), `0.15s` `Chromatic Aberration` flash on detonation snap

## 6. Shot Breakdown (12 Shots / 4 Clips)
| Shot | Clip | Est. Time | Spoken Text | Key Visual / Cutaway / Camera |
| :--- | :--- | :--- | :--- | :--- |
| `s01` | 1 | `0.0–3.8s` | Slice open a Minecraft Creeper, and you aren't looking at a monster. | **Frame 0 Thumb-Stop (no fade-in):** `clay_creeper_cutaway` mid-frame; at `0.35s` 35° clipping plane glides open revealing cream clock dial, brass gears, `#FF5900` conduits, pulsing TNT core. 85mm macro `1.00->1.07` push + 12° orbit. |
| `s02` | 1 | `3.8–6.2s` | You're looking at a broken pig. | Hard cut to pink `clay_pig_morph` on identical studio pedestal; crisp crimson leader line snaps to snout & spine. Tight 85mm side-profile. |
| `s03` | 1 | `6.2–10.0s` | Back in August two thousand nine, Notch had no three-D modeling software. | Pull back revealing `clay_pig_morph` inside `X/Y/Z` wireframe bounding cube; brushed-iron miniature keycap depresses in blurred foreground. 25° orbital pull-back. |
| `s04` | 2 | `10.0–13.4s` | He built every mob purely by typing coordinates in code. | Extreme macro close-up: matte magnetic clay torso tiles snap onto internal brass skeleton while `Y: 0.6`, `Z: 1.4` callouts tick up. Low-angle tracking upward. |
| `s05` | 2 | `13.4–16.6s` | While coding a pig, he accidentally swapped its height and length. | `code_dimension_plate` badges (`HEIGHT` ↔ `LENGTH`) cross and swap with crimson arrow; gears lock up; **BGM hard silence**. Locked-off macro + micro-shake on lock. |
| `s06` | 2 | `16.6–20.0s` | Instead of a short pink pig, the game spawned a tall, creepy tower on four tiny feet. | Visceral ratchet morph: `clay_pig_morph` stretches upward and narrows onto 4 tiny stubby pink feet. Fast vertical tilt-up; elongating studio shadow. |
| `s07` | 3 | `20.0–24.2s` | Notch laughed in chat and said, "Haha, I'll keep it for a creepy creature." | Frosted-dark `#minecraft • 2009-08-20` IRC card slides beside tall pink proto-Creeper as its face indents inward into the iconic frown; thin leader line points to carved face. |
| `s08` | 3 | `24.2–27.5s` | He painted it crunchy dry-leaf green, | Cascading wave of matte-emerald `#2A6E48` leaf-textured voxel tiles flips top-to-bottom like dominoes across the pink tower. 180° sweeping studio orbit. |
| `s09` | 3 | `27.5–30.5s` | packed its chest with a ticking fuse, | Macro dive straight into the 35° cutaway: red-and-white TNT block drops into ribcage, redstone wires plug in glowing `350%` `#FF5900`, spark ignites fuse. |
| `s10` | 4 | `30.5–34.2s` | and turned one typo into gaming's deadliest icon. | Wide 3/4 diorama: glowing `clay_creeper_cutaway` stands silently behind cozy `mini_voxel_base` on floating 7×7 grass plinth; Creeper swells (`1.00->1.08`). `0.4s` pre-hiss drop. |
| `s11` | 4 | `34.2–37.2s` | Even Mojang's lead designer admitted they'd never add Creepers today. | **Bullet-time freeze** (`0.08s` Hit Stop + `0.15s` RGB split flash): Creeper & half of `mini_voxel_base` shattered mid-air; `InstancedMesh` debris cloud + `DESTRUCTION RADIUS: 3 BLOCKS` callout. 45° orbit. |
| `s12` | 4 | `37.2–40.0s` | Comment the biggest base a Creeper ever blew up for you. | Time snaps to full speed: debris clatters onto `#EAE5E3` studio floor leaving one smoking crafting table + scorch decal → hard cut on `"for you."` |
