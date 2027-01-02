# Minecraft Story Visual Styles Kit (5-Style Studio Pack)

This kit contains **5 completely distinct visual styles** engineered for 9:16 vertical Minecraft storytelling Shorts/Reels on **HyperFrames 0.9.104 + local Three.js + Edge TTS + FFmpeg**.

## Folder Structure
- `AGENTS.md` — Upgraded multi-style Antigravity Master Agent Contract (drop into repo root).
- `PROCESS.md` — Upgraded 8-step production loop supporting per-episode `Style Profile` switching (drop into repo root).
- `CURRENT_VIDEO.md` — Ready-to-run Episode #1 brief testing **Style 02: Tactile Macro Cutaway** (`creeper-broken-pig-cutaway`).
- `styles/` — Five isolated style folders, each containing:
  - `STYLE.md` — Complete art direction, Three.js lighting/shader spec, camera & transition grammar, captions, **narration direction**, **SFX & BGM plan**, and QA checklist.
  - `tokens.json` — Machine-readable color, typography, lighting, camera, and TTS tokens.
  - `style-sheet.png` — Visual look-dev reference board.

## Quick Style Selector

| Style ID | Name | Viral DNA Reference | Best Minecraft Stories | Voice Feel |
| :--- | :--- | :--- | :--- | :--- |
| `style-01-ink-craft-25d-noir` | **Ink-Craft 2.5D Noir** | Zelva Studio × Spider-Verse | Survival horror, ARGs, eerie lore, dark server mysteries | Calm, gravelly, unhurried storyteller |
| `style-02-tactile-macro-cutaway` | **Tactile Macro Cutaway** | Zack D. Films × Miniature Toy-Macro | Mob anatomy, coding bugs, mechanics, physics myths | Crisp, deadpan-curious explainer |
| `style-03-golden-hour-toon-diorama` | **Golden Hour Toon Diorama** | Rick's Clips × Pixar-Lit Voxel | Comedy fails, ironic twists, SMP pranks, villager skits | Fast, energetic, punchy storyteller |
| `style-04-isometric-casefile` | **Isometric Casefile** | Fern × Vox Documentary | 2b2t wars, speedrun scandals, server investigations | Measured, gripping documentary narrator |
| `style-05-neon-papercraft-arcade` | **Neon Papercraft Arcade** | Mixed-Media Anime Kinetic | Hardcore clutches, boss fights, PvP legends, hype recaps | High-adrenaline, rapid-fire hype narrator |

## How to Switch Styles in Your Repo
1. Copy the `styles/` folder into your repo's `style/styles/` directory.
2. Replace your root `AGENTS.md`, `PROCESS.md`, and `CURRENT_VIDEO.md` with the files in this kit.
3. For any future episode, change only **Section 1 → Style Profile** in `CURRENT_VIDEO.md` (e.g., `style/styles/style-02-tactile-macro-cutaway/STYLE.md`). Antigravity will automatically load that style's `STYLE.md`, `tokens.json`, voice rate/pitch, and QA targets.
