# Production Brief: `nether-bed-explosion-secret`

## 1. Overview & Technical Lock
- **Slug:** `nether-bed-explosion-secret`
- **Target Duration:** `40s` (`30–45s`, 4 × 10s story beats across 12 deterministic shots)
- **Format:** `9:16` (`1080×1920`, `30 fps`)
- **Engine:** HyperFrames `0.9.104` + local Three.js (`MeshToonMaterial` 3-band cel shading + `#1A1A1A` inverted-hull ink outlines + `512×512` `CanvasTexture` faces) + paused GSAP HTML captions/VFX overlay, strictly driven by `data/timing.json` via `hf-seek`.
- **Theme / World Palette:**
  - Primary (`creeper_neon` / Nether): Nether crimson `#8B2328`, lava orange `#FF7A00`, bed red `#E10600`, warm `#FFF1D0` key light, `#2DD4BF` / `#4A6FA5` cool shadow fill.
  - Contrast Biomes: Sunny Overworld plains (`#4C9A2A`, `#64B5F6`, `#F5C428`) in Shot 5; dim studio (`#1E293B` / `#FFF1D0` desk lamp) in Shots 7–8; End dimension obsidian/void (`#0F172A`, `#A855F7`, `#E9D5FF` End-stone) in Shots 11–12.
- **Caption Mode:** `ref_clean_white` (1–3 words/beat, 4% height / `70–76px`, `65%` Y center, `#FFFFFF` with `#111111` outline, zero active highlight color, zero prop text). Final caption ends at `speechEnd + 0.06s`; final hard cut to black occurs at `>= end + 0.16s` so captions never linger on black.
- **Ending Mode:** `punchline_hard_cut` (pillow lands with comic poof, instant hard cut to black on final beat).

## 2. Active Cast (`style/characters.json`)
All actors built with `shared/three/VoxelRigFactory.js` + `shared/three/FaceCanvas.js` (no per-scene SVG characters):
- `steve` — Cyan tunic, square hair cap. Expressions used: `deadpan`, `confused_blink`, `rage_purple_steam`, `soot_covered`, `sunglasses_hero`, `wild_grin`. Mouth stays **static** on all narrator lines.
- `villager` — Brown robe, oversized voxel nose & unibrow. Expressions used: `sleeping_snore` (eyes closed + animated snot bubble), `snug_smile`.
- `markus` — Dark dev jacket + black voxel fedora with grey band. Expressions used: `mischievous_smirk`. **Mouth animates ONLY during Shot 8 quoted line: `"Nah, blow them up instead."`**

## 3. Audio Plan
- **Voiceover:** `edge-tts`, `VOICE="en-US-AndrewNeural"`, `RATE="+6%"`, first word `<= 0.25s`.
- **Music:** Custom procedural mischievous orchestral-adventure groove (`-20 dB` under voice) that cuts dead on Shot 2 (Villager sleeping gag) and swells into Shots 11–12 Ender Dragon finale, normalized to `-14.1 LUFS` / `-2.2 dBFS` true peak.
- **SFX:** Crisp bed click, fuse zip, punchy TNT boom, record scratch, `hrmm`-snore, steam whistle + bass drop, comic growl, rooster/morning chime, crazy clock rattle + electric zap, UI boop + paper-swat whoosh, heavy red button clack, sunglasses shing, 6× crafting thunks + cash-register ka-ching, rapid block-place clicks + dragon roar riser, mega explosion + pillow poof.

## 4. Shot-by-Shot Plan (12 Shots)
| Shot | Clip | Target Window | Cast & Expressions | World & 3D Camera | VFX & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `s01_hook_explode` | 1 | `0.0–3.0s` | `steve` (`deadpan` → blasted back) | Nether cave w/ glowing lava (`z>=0` floor); `0.35s` whip-zoom at `0.625s` onto swelling red bed + `0.35s` shake | Bed flashes white & swells; bed click, fuse zip, TNT boom |
| `s02_villager_sleep` | 1 | `3.0–5.5s` | `villager` (`sleeping_snore`) | Calm centered overhead/medium over same red bed w/ bubbling lava behind; gentle bounce zoom-in | Expanding cartoon snot bubble; record scratch, music dead, `hrmm`-snore |
| `s03_rage_disbelief` | 1 | `5.5–10.0s` | `villager` (`snug_smile`) → `steve` (`soot_covered` + `rage_purple_steam`) | Smooth orbit on sleeping Villager → hard crash-zoom onto steaming rage-purple Steve | Ear steam puffs + rage tint (`#6D2B8C`); lullaby chime → steam whistle + bass drop |
| `s04_bed_hate` | 2 | `10.0–13.0s` | `steve` (`confused_blink`) | Dark dramatic spotlight on floating red bed; Steve pokes with voxel stick; dolly-in `1.00->1.06` | Bed sprouts angry cartoon eyebrows; pluck bass + low growl |
| `s05_overworld_spawn` | 2 | `13.0–16.5s` | None (diorama) | Sunny Overworld plains; blocky moon rockets into golden sun + glowing spawn pin drops on bed; sweeping pan | Sunlight glow sprite; whoosh + morning chime |
| `s06_nether_clock` | 2 | `16.5–20.0s` | None (diorama) | `0.33s` whip-pan down into crimson Nether bedrock sky; spinning 3D Minecraft clock goes haywire | Electric sparks; crazy clock-tick rattle + zap |
| `s07_error_swat` | 3 | `20.0–23.0s` | Cartoon voxel hand | Dim flat studio; sterile grey 3D UI popup with red `X` icon (zero readable text) swatted offscreen | Paper-swat whip-pan; dull boop → swat whoosh |
| `s08_mojang_button` | 3 | `23.0–26.5s` | `markus` (`mischievous_smirk`, mouth on quote) | Cozy warm desk-lamp 3D studio, `15°` Dutch angle, rim light on fedora; slow push-in | Giant red detonator button smash; mischievous chime + heavy clack |
| `s09_flipped_script` | 3 | `26.5–30.0s` | `steve` (`sunglasses_hero`) | Low-angle hero orbit around Steve holding 2 red beds like rocket launchers; `0.33s` glint zoom | Embers + sunglasses lens glint; *SHING* + trap beat drop |
| `s10_crafting_math` | 4 | `30.0–34.0s` | None (crafting diorama) | Top-down 3D crafting grid: 3 wool + 3 planks slam into glowing red bed while sad TNT shrinks; `1.00->1.06` push | Pop-in gleam; 6 rapid thunks + ka-ching |
| `s11_dragon_trap` | 4 | `34.0–37.0s` | `steve` (`wild_grin`) + Ender Dragon | Low tracking shot racing across End-stone pillars & obsidian towers as blocky dragon swoops; purple sky | Rapid red bed row; rapid place clicks + dragon roar riser |
| `s12_dragon_mattress` | 4 | `37.0–40.0s` | `steve` (`wild_grin`) + spiral-eyed Dragon | `0.35s` heavy shake + radial speed lines on final bed mega-blast → snap-cut to white pillow floating onto Steve's head → hard cut black | Spiral-eyed dragon launches into stars; mega explosion + tiny pillow *poof* |
