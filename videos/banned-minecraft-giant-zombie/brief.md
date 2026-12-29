# Episode Brief — `banned-minecraft-giant-zombie`

> Generated from `CURRENT_VIDEO.md` + `style/STYLE.md` + `style/tokens.json` + `style/characters.json` + `LEARNINGS.md`. *(No YouTube titles, descriptions, or hashtags.)*

## 1. Specs & Engine Contract
- **Slug:** `banned-minecraft-giant-zombie`
- **Style Profile:** `style/STYLE.md` (locked Rick's Clips × Minecraft 3D Cel-Shaded Voxel style)
- **Format:** `1080×1920` (`9:16`), `30 fps`, HyperFrames `0.9.104` + local Three.js WebGL (`hf-seek` deterministic) + HTML/CSS paused GSAP layer
- **Target Duration:** `~38s` (`35–41s` range; final locked to `data/timing.json` after Step 5 Edge TTS)
- **Theme / World Palette:** `overworld_plains` (primary `#4C9A2A`, sky `#64B5F6`, dirt/wood `#8C6239`, sun highlight `#F5C428`, accent `#39FF14`) + `#2ECC71` Giant neon-green accent & `#E10600` danger/stamp red
- **Captions:** `ref_clean_white` (HTML above `<canvas>`, `1–3` words, `76px` / `4%` height, `#FFFFFF` + `#111111` outline, `#cap-band` at `top: 1110px; height: 96px` to clear Shorts safe zone)
- **Ending Mode:** `punchline_hard_cut` (final caption ends at `lastWordEnd + 0.06s`; blackout hard cut at `>= lastWordEnd + 0.16s` so captions never dangle over black)
- **Voice Plan:** Single-pass `edge-tts` (`en-US-AndrewNeural`, `RATE="+10%"`, `PITCH="+4Hz"`, leading trim `<= 0.15s`, internal silence `> 0.20s → 0.12s`)
- **BGM Plan (3-Act Mystery → Comedy):**
  - *Act 1 (Shots 1–6):* Curious playful marimba-mystery pulse from Frame 0 (`-19 dB`).
  - *Drop-Out #1 (Shot 7):* Hard record-scratch `-inf dB` mute right on *"Even weirder, Mojang erased its entire brain."* (`~0.8–1.2s`).
  - *Act 2 (Shots 8–9):* Quirky upbeat deadpan bassline (`-20 dB`).
  - *Act 3 (Shot 10):* Energetic cinematic synth swell (`-17 dB`) → hard cutoff on `"wake it up."`
- **Audio Target:** `-14.1 LUFS` integrated, `<= -2.2 dBFS` true peak (`TP=-2.5` pre-AAC in `render.sh`), `1.5–3.2 LU` LRA.

## 2. Active Cast (`style/characters.json` + 1 Scaled Variant)
All actors built with `shared/three/VoxelRigFactory.js` + `shared/three/FaceCanvas.js` (`MeshToonMaterial` 3-band, `#1A1A1A` `1.06` inverted-hull ink outline, `512×512` `CanvasTexture` faces, zero per-scene inline SVG characters).

| Cast ID | Status | Rig Spec & Signature Item | Expressions Needed |
| :--- | :--- | :--- | :--- |
| `steve` | Existing in `VoxelRigFactory.js` | Survival player, square brown hair cap + cyan tunic (`#18A8B8`) | `confused_blink`, `deadpan`, `shocked_sweat`, `proud_builder` |
| `markus` | Existing in `VoxelRigFactory.js` | Dev rig, black voxel fedora + grey band | `focused_squint`, `shocked_sweat`, `mischievous_smirk` (with sunglasses accessory toggle for Shot 9) |
| `giant_zombie` | **To add in Step 6** (`VoxelRigFactory.js` + `FaceCanvas.js`) | `6×` scaled `steve`-proportion zombie rig painted zombie-green (`#4C9A2A` / `#2ECC71` highlights, `#8C6239` torn shirt, `#2B3A67` pants), dark `#1A1A1A` ink outline, blank staring dot eyes, **hinged top-head lid** (Shot 7 brain gag), **emissive red eye toggle** (Shot 10 wake-up climax) | `blank_stare`, `hollow_lid_open`, `red_eyes_awake` |

**Mouth Animation Rule:** Mouths remain static on ALL narrator lines. `markus`'s mouth animates **ONLY** on the quoted line `"too cool to remove."` (Shot 9).

## 3. Anti-Regression Guardrails (From `LEARNINGS.md`)
- **Zero readable prop text:** Shot 2's red stamp/cage uses **icon-only** glowing red lock/cage bars + bold red `X` (no `BANNED` word on the 3D prop — let captions carry `"banned"`). Shot 4's monitor shows only abstract pixel bars / mini stick-figure icons.
- **Frame 0 hook test:** Full daylight brightness (`luma >= 45`), `giant_zombie` + `steve` already mid-action at `0.000s`, zero fade-in, zero title banner.
- **Vertical `9:16` horizontal-FOV framing:** At `fov = 42°`, horizontal half-width ≈ `0.216 × dist`. Keep wide Giant + Steve shots pulled far enough back (`z >= 10` for lower-half or wide crane tilt) so both fit inside `20%–70%` Y and clear the right `12%` / bottom `28%` safe areas.
- **Three.js arm rotation signs:** `leftArmPivot` (`-X`) swings outward-upward with **`-Z`**; `rightArmPivot` (`+X`) swings outward-upward with **`+Z`**.
- **Shared-rig reset & no dark strobing:** Call `resetSharedRigTransforms()` at the start of every `renderFrame(t)` for out-of-order `hf-seek` safety; flicker emissives/rim only (never `root.visible = false`).
- **Full-bleed terrain:** Extend village ground grids forward past camera dolly edge so no floating slab gap ever appears at the bottom edge.
- **Unique `<audio>` sources & exact `data-duration`:** Every SFX `<audio>` tag gets its own unique WAV file and exact measured duration.

## 4. Shot Plan Summary (10 Shots Across 4 Clips — Cuts Every 2–4s)
Full word-anchored shot specs live in [data/scenes.json](file:///home/yashbhai/Yash%20bhai/video-creation/videos/banned-minecraft-giant-zombie/data/scenes.json).

- **Clip 1 — Hook & Like Flex (`~0–10s`, Prototype Target #1):**
  - `s01` **Frame 0 Stranger Picture:** Ultra-low crane tilt from tiny `steve` poking `giant_zombie`'s huge green ankle with a stick up its 12-block silhouette into blazing voxel sunlight (`0.35s` whip-zoom at `~0.7s`).
  - `s02` **Banned Cage Slam:** Floating transparent red cage + bold icon-only red `X` stamp slams around the Giant (`0.33s` crash-zoom + `0.35s` impact shake).
  - `s03` **50 Hearts + Like Cue:** Towering stack of gleaming red voxel hearts rises beside the Giant (via `position.y`, never flat `scale.y`!) + two pulsing red hearts pop above `steve`.
- **Clip 2 — The Impossible Math Trap (`~10–21s`):**
  - `s04` **Markus's Desk:** `markus` watches a mini icon-only Giant swipe tiny `steve` into orbit on his voxel monitor, sweats nervously, smashes keyboard (outward arm swing clearance + fedora headroom).
  - `s05` **Split-Light Short-Circuit:** Half-gold sunlit Torch block collides with half-midnight Moon block under a floating `?` voxel icon and short-circuits into sparks.
  - `s06` **Dead Monster Spawner:** Tight macro on a spinning dungeon spawner cage shaking violently, puffing sad grey smoke cubes, stopping dead.
- **Clip 3 — Brain Removal & Frozen Statue (`~21–31s`):**
  - `s07` **Brain Erased (BGM Mute):** Overhead angle on `giant_zombie`'s hinged head lid popping open; cartoon claw extracts tiny glowing pink voxel brain and drops it into a metal trash can. Record-scratch silence!
  - `s08` **Frozen South Statue:** Lightning summons Giant into sunlit village; `steve` waves, hops on its nose, punches its ankle—Giant stays frozen facing south while a tiny voxel bird lands on its head.
  - `s09` **Quoted Line (`"too cool to remove."`):** `markus` leans back in chair wearing voxel sunglasses, warm golden rim light, `15°` Dutch angle. **Mouth animates ONLY on `"too cool to remove."`**
- **Clip 4 — Climax Wake-Up Finale (`~31–38s`, Prototype Target #2):**
  - `s10` **Boss Wake-Up + Hard Cut:** Low-angle hero push-in (`1.00→1.08`), `giant_zombie`'s blank dot eyes ignite blazing emissive red, massive green foot stomps down (`0.35s` impact shake + HTML radial speed lines), `steve` rockets backward, instant hard cut to black on `"up."`

## 5. Open Decisions Before `"Approved"`
None blocking — `CURRENT_VIDEO.md` is complete and all facts are verified (with the secondary-quote caveat noted in [sources.md](file:///home/yashbhai/Yash%20bhai/video-creation/videos/banned-minecraft-giant-zombie/sources.md)).
**Checkpoint:** Reply **`Approved`** to proceed to Step 5 (local `scripts/voice.sh banned-minecraft-giant-zombie` generation + `reports/voice.txt` check).
