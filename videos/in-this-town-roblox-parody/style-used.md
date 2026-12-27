# Style Snapshot: `in-this-town-roblox-parody`

> Loaded strictly from isolated add-on `style/STYLE_ROBLOX_PARODY.md` (with base timing, `hf-seek`, safe areas, captions, and audio mastering inherited from `style/tokens.json` and `style/VOICE_AND_BGM_GUIDE.md`). Minecraft `style/STYLE.md` and `style/characters.json` remain untouched.

## 1. Visual Identity ("Glossy Toy-Town Meets Weirdcore Meme")
- **Characters (Three.js Cel-Shaded R6/R15 Toy Rigs in `videos/in-this-town-roblox-parody/rigs/`):**
  - Classic blocky **cylindrical yellow/pastel heads** (`CylinderGeometry` with beveled caps) + glossy **plastic torso & limbs** (`MeshToonMaterial` + `#1A1A1A` BackSide inverted-hull ink outline at `1.06` scale).
  - Crisp `512×512` 2D `CanvasTexture` faces: classic playful dot eyes, oversized arched eyebrows, deadpan/panicked mouths (animating **only** on quoted lines: `"In this town, huss, huss, huss"`, `"In this town, everybody goes out partying, except me."`, `"Huss, huss, huss!"`).
  - Signature meme accessories: **Bacon Hair** + neon shades + party hat (`bacon_partier`), **Noob** with yellow head/blue torso/green legs + red sweatband (`noob_hustler`), and pastel bouncing `town_crowd` background characters.
- **3D World & Lighting:**
  - Classic **studded plastic baseplate** town (`InstancedMesh` flat tiles with cylindrical plastic studs) + colorful pastel toy-town houses + neon dance club block.
  - *Party Exterior:* Saturated dreamy sunset-pink & cyan-blue weirdcore sky (`#FF85C0` + `#38BDF8`), glowing neon club windows, soft volumetric light beams.
  - *Lonely Indoor Grind:* Moody single overhead lamp (`#FFF1D0`) casting dramatic long shadows while the hustler sweats furiously.
- **Camera, Cuts & Safe Zones:**
  - `1080×1920`, `30 fps`, HyperFrames `0.9.104` + local Three.js (`hf-seek`, zero CDN Three.js).
  - `1.5–3.0s` cut cadence, `0.33s` whip-zooms, `0.35s` impact shakes, `18% top / 28% bottom / 12% right` safe areas, `#cap-band` at `top: 1110px; height: 96px`, `ref_clean_white` captions (`1–3` words, `Nunito`, `74px`, `#FFFFFF` with `#111111` outline).
- **Audio & Ending:**
  - Beat-segmented `edge-tts` (`en-US-AndrewNeural`) via `data/voice_beats.json` + 3-Act Weirdcore → Comedy procedural BGM (`bgm_in_this_town.wav`, `-19/-20 dB` under voice, 2 hard drop-outs).
  - Final loudness `-14.1 LUFS`, true peak `<= -2.2 dBFS` (`TP=-2.5` pre-AAC).
  - Ending: `punchline_hard_cut` into dark Minecraft deepslate banned-mob tease.
