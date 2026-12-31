# Episode Brief — `gta-maniac-cop-glitch`

> Generated from `CURRENT_VIDEO.md` + isolated `style/style-neon-diorama.md` + `LEARNINGS.md`. *(Zero YouTube titles, descriptions, or hashtags.)*

## 1. Specs & Engine Contract (Isolated Style Profile)
- **Slug:** `gta-maniac-cop-glitch`
- **Style Profile:** `style/style-neon-diorama.md` *(note: `CURRENT_VIDEO.md` references `STYLE_NEON_DIORAMA.md`; actual file on disk is `style/style-neon-diorama.md`, snapshotted to [style-used.md](file:///home/yashbhai/Yash%20bhai/video-creation/videos/gta-maniac-cop-glitch/style-used.md). Minecraft `style/STYLE.md`, `style/characters.json`, and `shared/three/*` remain 100% untouched.)*
- **Format:** `1080×1920` (`9:16`), HyperFrames `0.9.104` + local Three.js WebGL (`hf-seek` deterministic) + HTML/CSS paused GSAP layer
- **Dual-Frame-Rate Signature:**
  - `tSmooth = e.detail.time` (`30 fps`) → camera swoops, orbits, crane pull-outs, spotlight sway, red conspiracy string whip (`geometry.setDrawRange`), captions
  - `tStepped = Math.floor(tSmooth * 12) / 12` (`12 fps` Spider-Verse stepped) → cars, wheels, flying bricks, vinyl-dev gestures, stamp slams, comic impact poses
- **Target Duration:** `~38s` (`35–40s` target; exact runtime locked to `data/timing.json` after Step 5 Edge TTS)
- **Palette (Neon Detective Diorama):**
  - Obsidian table `#0D1117`, Blueprint grid `#1F2937`, Tungsten spotlight `#FFF1D0`
  - Conspiracy / siren red `#FF2E5B`, Siren / glitch cyan `#00E5FF`, Vice magenta `#FF2E93`, Blueprint gold `#F5C428`, Ink outline `#1A1A1A`, Rage tint `#6D2B8C`
- **Captions:** `ref_clean_white` (HTML above `<canvas>`, `#cap-band` at `left: 72px; width: 820px; top: 1110px; height: 96px`, `66px` rounded white + `#111111` stroke, break tokens `>= 13` chars solo to guarantee `0` Shorts safe-zone warnings)
- **Halftone + Vignette Overlay (CPU-safe CSS in `compositions/vfx.html`):** Subtle `6%` Ben-Day dot pattern, vignette, chromatic glitch flash on `s05` wire snap, speed lines on `s01`/`s04`/`s06`/`s10`
- **Ending Mode:** `punchline_hard_cut` (final caption clears right at `speechEnd + 0.005s`, blackout hits cleanly afterward so zero captions dangle over black)
- **Voice Plan:** Single-pass `edge-tts` (`en-US-AndrewNeural`, `RATE="+10%"`, `PITCH="+4Hz"`, Word 1 `<= 0.15s`, internal silences `> 0.20s → 0.12s`)
- **BGM Plan (3-Act Synth-Crime Groove):**
  - *Act 1 (`s01–s04`):* Slick low-end retro synthwave bassline from Frame 0 (`-19 dB`).
  - *Drop-Out #1 (`s05`):* Hard vinyl-stop `-inf dB` silence right on *"Then a pathfinding bug snapped."*
  - *Act 2 (`s06–s09`):* Chaotic siren-accented synth chase groove (`-19 dB`).
  - *Act 3 (`s10–s11`):* Vice-style neon synth swell (`-17 dB`) → hard cut on `"ever hit."`

## 2. Active Cast & Props (Episode-Local `videos/gta-maniac-cop-glitch/rigs/`)
All miniatures built once in Three.js with `MeshToonMaterial` 3-band toon shading, `#1A1A1A` `BackSide` inverted-hull ink outlines (`1.055`), and `512×512` `CanvasTexture` faces where applicable. **Zero inline SVG characters, zero copyrighted logos, zero readable prop text.**

| Asset ID | Type | Details |
| :--- | :--- | :--- |
| `mini_cop_car` | Glossy vinyl-toy vehicle | Black-and-white stylized cruiser, flashing `#FF2E5B`/`#00E5FF` siren lightbar, spinning wheels, toggleable **angry red windshield eyebrows** (Shot 6+) + roof sweat drop (Shot 11) |
| `mini_sports_car` | Glossy vinyl-toy vehicle | Neon-magenta `#FF2E93` 90s stylized sports car, chrome spoiler, crisp headlights, spinning wheels |
| `vinyl_dev` | Glossy vinyl-toy figurine | Oversized `1.3×` rounded head, `#1A1A1A` ink outline, `512×512` 2D `CanvasTexture` eyes/brows/mouth, coffee mug / wrench prop toggle. **Mouth animates ONLY on `"Hey, this is actually pretty cool"` (Shot 8).** |
| `blueprint_table` | Persistent 3D evidence desk | Procedural `1024×1024` `CanvasTexture` obsidian `#0D1117` + `#1F2937` grid + concentric island target arcs, 3D red thumbtacks, whip-animated `TubeGeometry` glowing `#FF2E5B` conspiracy strings (`setDrawRange`) |

## 3. Anti-Regression Guardrails (From `LEARNINGS.md` & `style-neon-diorama.md`)
- **Frame 0 Stranger Picture:** Full tungsten spotlight brightness (`luma >= 45`), cop car mid-explosion smashing through bricks on `0.000s`, zero fade-in, zero title card.
- **No readable text or copyrighted logos:** Shot 2 uses a golden 3D crown/star icon (not GTA logo); Shot 4 uses a bold red `X` stamp hammer (no `"CANCELLED"`); Shot 5 uses a glowing golden circuit wire (no labels); Shot 7 uses a glowing green waypoint beacon.
- **HyperFrames v0.9.104 contract:** `window.__timelines["main"]` registered, `data-composition-id` on every `data-composition-src` host, `data-layout-allow-overflow="true"` on `#gl`, unique SFX WAV files + exact `data-duration`, `resetSharedRigTransforms()` per frame, zero `rAF`/`Clock`/`Date.now`/`Math.random`.
- **9:16 horizontal FOV (`fov = 42°`):** Half-width `≈ 0.216 × dist`. Frame multi-car swarms (`s06`), table pull-outs (`s02`), and coin/star eruptions (`s10`) wide enough (`z = 9–16`) so zero key vehicles or props clip edges.
- **Conspiracy string height:** Offset `TubeGeometry` control points above `y = 0.08` so glowing red strings never z-fight with the obsidian table.
- **3D arm clearance & grounded props:** Swing `vinyl_dev` arms outward (`-Z` left / `+Z` right) cleanly around torso/head; ground every miniature island, lamp, coin stack, and palm tree on explicit table/tile surfaces.

## 4. Shot Plan Summary (11 Shots, 4 Clips)
Full structured shot definitions live in [data/scenes.json](file:///home/yashbhai/Yash%20bhai/video-creation/videos/gta-maniac-cop-glitch/data/scenes.json).
- **Clip 1 (`s01–s03`, Prototype Target #1):** `s01` brick-wall cop ram Hook (`0.65s` whip-zoom + `0.35s` shake) → `s02` crane pull-out + red conspiracy string whips to golden crown/star → `s03` glide to dull grey oval racetrack + double neon-pink Like hearts.
- **Clip 2 (`s04–s06`):** `s04` red `X` rubber-stamp hammer slams 3× as `vinyl_dev` shields racetrack → `s05` macro circuit wire snaps with cyan lightning (**BGM hard mute + glitch flash**) → `s06` 5 cop cars sprout angry red eyebrows and charge.
- **Clip 3 (`s07–s09`):** `s07` sports car donuts around green mission waypoint + flying cop cars → `s08` `vinyl_dev` lowers wrench, 15° Dutch angle, **mouth animates ONLY on `"Hey, this is actually pretty cool"`** → `s09` dramatic `180°` **3D table-flip reveal** exposing glowing magenta skyscraper city underneath.
- **Clip 4 (`s10–s11`, Prototype Target #2 = `s10`+`s11` climax):** `s10` golden coin towers + 5 glowing wanted stars erupt around neon city + hero ramp-jump silhouette → `s11` cop car lands upside-down on glowing palm tree, wheels spinning + sweat drop → clean hard cut to black on `"hit."`

## 5. Non-Blocking Notes Before `"Approved"`
- **Style filename:** `CURRENT_VIDEO.md` says `style/STYLE_NEON_DIORAMA.md`, while the file on disk is [style-neon-diorama.md](file:///home/yashbhai/Yash%20bhai/video-creation/style/style-neon-diorama.md); snapshotted that file into `style-used.md`.
- **Voice script:** Clean read-through is ~120 words (~`33–36s` at `+10%` / `+4Hz` with tightened pauses, right inside `30–45s`).
**Checkpoint:** Reply **`Approved`** to run Step 5 (`scripts/voice.sh gta-maniac-cop-glitch` + `reports/voice.txt` check).
