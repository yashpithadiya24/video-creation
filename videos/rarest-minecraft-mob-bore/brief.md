# Production Brief: `rarest-minecraft-mob-bore`

## 1. Overview & Technical Lock
- **Slug:** `rarest-minecraft-mob-bore`
- **Target Duration:** `42s` (`30–45s`, 4 clips / 12 shots following the BORE retention arc)
- **Format:** `9:16` (`1080×1920`, `30 fps`)
- **Engine:** HyperFrames `0.9.104` + local Three.js (`MeshToonMaterial` 3-band cel shading + `#1A1A1A` inverted-hull ink outlines + `512×512` `CanvasTexture` faces, `InstancedMesh` terrain extending `z >= 0`) + paused GSAP HTML overlays (`compositions/vfx.html` + `compositions/captions.html`), strictly driven by `data/timing.json` via `hf-seek`.
- **Theme / World Palette:**
  - `ancient_city` midnight dramatic spotlight (`#0F172A`, `#334155`) + `#38BDF8` enchanted diamond cyan + `#A855F7` enchantment glint (Shots 1, 5–10, 12).
  - `overworld_plains` (`#4C9A2A`, `#64B5F6`, `#F5C428`) for Shots 2–3 & 11; Lush Cave turquoise pool (`#0D9488`, `#22D3EE`) for Shot 4.
- **Caption Mode:** `ref_clean_white` (`Nunito`, `74px`, `#FFFFFF` with `#111111` stroke, `top: 1110px; height: 96px`, 1–3 words/beat, zero readable text on props). Final caption clears at `speechEnd + 0.06s`; final hard cut to black occurs at `>= speechEnd + 0.16s`.
- **Ending Mode:** `punchline_hard_cut` (instant hard cut on the giant/illusioner silhouette tease).

## 2. Active Cast & New 3D Rig Extensions (`shared/three/VoxelRigFactory.js` + `FaceCanvas.js`)
- `steve` *(existing)* — Cyan tunic, square hair cap (`proud_builder` / `playful_grin`, holding spyglass in Shot 11).
- `markus` *(existing)* — Dark jacket, black voxel fedora (`rage_purple_steam`, smoking voxel PC slam in Shot 8; **mouth animates ONLY on `"Nope, impossible."`**).
- `pink_sheep` *(new rig in `VoxelRigFactory.js`)* — Pink voxel face/legs with fluffy `#F48FB1` voxel wool coat (`happy_chewing` / `shocked_sweat`).
- `blue_axolotl` *(new rig in `VoxelRigFactory.js`)* — Compact cel-shaded `#38BDF8` / `#1D4ED8` voxel axolotl with cute side gills & tail fin.
- `ultimate_jockey` *(new modular rig in `VoxelRigFactory.js`)* — Tiny green baby villager zombie (oversized villager nose + dark ink outline) mounting a wide-eyed blocky white chicken (`#FFFFFF`, red wattle, orange beak), supporting progressive snapping of 4 enchanted diamond armor pieces (boots, leggings, chestplate, helmet in `#38BDF8` + purple shimmer) + left-hand enchanted iron sword.
- `banned_silhouette` *(Shot 12)* — Towering hooded Illusioner / Giant shadow silhouette with glowing eyes.

## 3. Audio Plan
- **Voiceover:** Local `edge-tts`, `VOICE="en-US-AndrewNeural"`, `RATE="+6%"`, first word `<= 0.25s`.
- **Music:** Procedural ticking mystery beat (`bgm_rarest_mob.wav`, `-20 dB` under voice) that stacks new percussion/synth/choir layers on each rarity tier and snaps dead on the Shot 12 silence cut; normalized to `-14.1 LUFS` / `<= -2.0 dBFS` (`TP=-2.5` pre-AAC).
- **SFX:** Mystery synth swell + sparkle chime, sheep *baa* + cartoon *BONK* + buzzer, 2× heart-pop *dings*, water splash + squeak + whoosh, heavy drum + baby zombie groan, chicken *cluck* + heavy *THUD* + slot click, 4× rapid metallic armor *CLANK-CLANK-CLANK-SHING*, sword *SWISH* + PC spark, rapid slot-reel spin, massive cinematic bass drop + choir hit, spyglass *click*, horror-synth riser + abrupt silence cut.

## 4. Shot-by-Shot Plan (12 Shots)
| Shot | Clip | Target Window | Cast & Props | World & 3D Camera | VFX & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `s01_silhouette_hook` | 1 (B) | `0.0–3.5s` | Shadowed `ultimate_jockey` silhouette on pedestal | Lit dungeon pedestal (`ancient_city`), volumetric rim + orbiting purple enchantment cubes; `0.35s` whip-zoom at `0.65s` onto glowing eyes | Mystery synth swell + sparkle chime |
| `s02_pink_sheep_bonk` | 1 (O) | `3.5–6.0s` | `pink_sheep` + giant red `X` stamp (icon only) | Bright Overworld plains; hard cut + `0.25s` micro-shake as `X` bonks sheep sideways | Sheep *baa* → *BONK* + buzzer |
| `s03_pink_sheep_odds` | 1 (Like) | `6.0–10.0s` | `steve` + glowing `pink_sheep` + 2 floating red hearts | Golden-hour Overworld meadow; `1.00->1.06` orbit | Two crisp heart-pop *dings* + plucky bass |
| `s04_blue_axolotl` | 2 (R1) | `10.0–13.5s` | `blue_axolotl` popping from voxel water bucket + hearts | Lush cave turquoise pool + glowing berry vines; whip-pan down to bucket | Water splash + cute squeak + whoosh |
| `s05_baby_zombie_villager` | 2 (R2) | `13.5–17.0s` | Baby villager zombie (`deadpan` crossed brows) | Dark stone 3D arena + overhead spotlight beam; slow ominous push-in | Heavy drum hit + tiny zombie groan |
| `s06_chicken_stack` | 2 (R2+) | `17.0–20.0s` | Wide-eyed chicken sliding under baby zombie (`sweat`) | Snappy low-angle camera drop + `0.30s` squash-and-stretch landing bounce | Cartoon *cluck* + heavy *THUD* + slot click |
| `s07_diamond_armor` | 3 (R3) | `20.0–24.0s` | `ultimate_jockey` snapping on boots/legs/chest/helmet | Fast 360° hero orbit tightening on each cyan diamond armor slam + purple glint | 4× rapid metallic *CLANK-CLANK-CLANK-SHING* |
| `s08_markus_impossible` | 3 (R4) | `24.0–27.0s` | `ultimate_jockey` (left sword) → `markus` (`rage_purple_steam`) | Hard cut from sword glint to 15° Dutch-angle crash-zoom on `markus` slamming smoking PC; **mouth ONLY on `"Nope, impossible."`** | Sword *SWISH* → PC spark + dramatic sting |
| `s09_slot_cascade` | 3 (Roll) | `27.0–30.0s` | 4 floating 3D multiplier icons (zombie, chicken, diamond, hand) | Macro 3D push-in through spinning & locking glowing voxel icons | Rapid slot-reel spin + rising tension |
| `s10_thirty_two_zeros` | 4 (E) | `30.0–34.0s` | Completed `ultimate_jockey` + chain of floating gold `0` rings | Low-angle god-shot crane-up (`1.00->1.08`), purple-cyan sky bloom + `0.35s` bass shake | Massive cinematic bass drop + choir hit |
| `s11_spyglass_cta` | 4 (CTA) | `34.0–38.0s` | `steve` (spyglass shrug) + orbiting sheep, axolotl, skeleton horse | Warm sunlit clearing; smooth medium orbit around `steve` | Playful bouncy beat + spyglass *click* |
| `s12_banned_mob_tease` | 4 (Tease) | `38.0–42.0s` | Colossal hooded Illusioner / Giant silhouette + glowing eyes | Lighting snaps pitch-dark; `0.33s` crash-zoom into eyes → instant hard cut to black | Sharp horror-synth riser + abrupt silence |
