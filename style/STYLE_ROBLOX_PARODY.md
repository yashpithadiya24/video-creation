# Add-On Style Profile: Rick's Clips × Roblox Toy-Town Parody

> **ISOLATED ADD-ON:** Loaded ONLY when `CURRENT_VIDEO.md` sets `Style Profile: style/STYLE_ROBLOX_PARODY.md`.
> Leaves `style/STYLE.md` and `style/characters.json` (Minecraft) 100% untouched.

## 1. Visual Identity ("Glossy Toy-Town Meets Weirdcore Meme")
- **Characters (Three.js Cel-Shaded R6/R15 Toy Rigs):**
  - Classic blocky **cylindrical yellow/pastel heads** (`CylinderGeometry` with beveled caps) + glossy **plastic torso & limbs** (`MeshToonMaterial` + `#1A1A1A` BackSide inverted-hull ink outline at `1.06` scale).
  - Crisp `512×512` 2D `CanvasTexture` faces: classic playful dot eyes, oversized arched eyebrows, deadpan/panicked mouths (animating **only** on quoted lines like `"HUSS! HUSS! HUSS!"`).
  - Signature instant-read meme accessories: **Bacon Hair**, **Noob** (yellow head, blue torso, green legs), **Party Goer** (neon shades + party hat), **Sweating Hustler** (headband + voxel basketball / burger wrapper).
- **3D World & Lighting:**
  - Classic **studded plastic baseplate** town (`InstancedMesh` flat tiles with subtle cylindrical plastic studs) + colorful pastel toy-town houses + neon dance club block.
  - **Lighting Contrast:**
    - *Party Exterior:* Saturated dreamy sunset-pink & cyan-blue weirdcore sky (`#FF85C0` + `#38BDF8`), glowing neon club windows, soft volumetric light beams.
    - *Lonely Indoor Grind:* Moody single overhead desk lamp (`#FFF1D0`) casting dramatic long shadows while the hustler sweats furiously.
- **Camera, Cuts & Safe Zones:**
  - Inherits all locked Rick's Clips timing, `hf-seek` determinism, `1.5–3.0s` cut cadence, `0.33s` whip-zooms, `0.35s` impact shakes, `18% top / 28% bottom / 12% right` safe areas, and `ref_clean_white` captions from `style/tokens.json`.
