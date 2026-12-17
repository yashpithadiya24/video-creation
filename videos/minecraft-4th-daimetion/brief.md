# Video Brief — `minecraft-4th-daimetion`

## Story World & Visual Format
- **Format:** 9:16 vertical (`1080x1920`, `30 fps`, seamless replay loop from final frame back into `0:00`).
- **World Look:** Dynamic 3D Minecraft voxel backgrounds + original 2D cel-shaded overlay characters (`#F5F5F5` head, `#1A1A1A` outline), keeping [style-used.md](./style-used.md) framing, safe zones (top 18%, bottom 28%, right 12%), continuous camera drift, whip-zooms, and small crisp white bottom captions (`~4%` height, `#FFFFFF` with `#111111` shadow).
- **Approved Overrides (from your prompt choices 1, 2A, 3A):**
  - Uses the redesigned compact **11-beat (~38s) script**.
  - Includes **synthesized local background music** (mystery synth, ducked tension pulse, cheerful synth pop, dark ominous drone) + crisp SFX + small ref-style white captions + your **on-screen beat title cards / yellow highlight pill**.
  - Beat 7 (*Minecraft Dungeons II*) uses 100% original 3D/2D artwork (no copied footage or logos, no extra files needed in `shared/official/`).
- **3D Toolchain (Low-RAM safe — prebuilt binaries ONLY, NO `cargo build`):**
  - `wrong-nebula/sculta` prebuilt Linux binary (`sculta-linux-x86_64-musl.tar.gz`) / `npx -y sculta-3d@0.4.7` for lightweight `.glb` 3D environment chunks & props (Overworld/Nether/End split diorama, Sift pink-grass hills & white-tree trunks, Carapace giant ribs/skulls, Ancient City Reinforced Deepslate frame, pale crystal portal blocks).
  - Prebuilt/npm `wrong-nebula/hullyeah`, `wrong-nebula/bonedry`, `wrong-nebula/jolteon` used only if prebuilt Linux/npm binaries are published (skip any source-only Rust builds). Deterministic HyperFrames camera/GLB/Canvas3D rendering tied strictly to `data/timing.json`.

## Original 2D Overlay Characters (no Rayman art, no real logos, no real faces)
1. **Explorer (Hero):** Cel-shaded round-head explorer with teal hoodie/tunic (`#189A82`), thick `#1A1A1A` ink outline — calm, stunned, leaping through a Rift, holding Flint & Steel + Eye of Ender, or placing glowing crystal portal blocks.
2. **The Blub:** Cute, bouncy glowing sky-blue (`#38BDF8`) rabbit-like Sift creature with floppy ears and a popping `"squeak!"` speech icon.
3. **Boss Silhouette:** Dark Deep-Dark horned monster silhouette (`BOSS 👹` split-screen top panel).

## Color Palette
- **The Sift (Bright):** Neon-pink grass `#FF66B2` / `#E8529D`, pale white trunk `#F2EFE9`, turquoise sky `#14D8C4` -> `#0E8F9A`, soul glow `#7FFFD4`.
- **The Dark Side / Deep Dark:** Amber-red rift `#E04F26` / `#B8251E`, deepslate `#1D2230`, reinforced frame `#2E3947`, void `#0B0E17`, Carapace bone `#DDD6C5`, arid sand `#A68B6B`.
- **UI & Text:** Cyan headline glow `#38F6FF`, teal card `#14D8C4`, yellow pill `#F5C428`, caption `#FFFFFF` with `#111111` shadow.

---

## 7 Scenes (grouped from all 11 beats)

### Scene 1 — `4TH DIMENSION & THE SIFT` (Beats 1–2, target `0:00–0:06`)
- **Words covered:** `"For fourteen years, Minecraft only had three dimensions—until Mojang confirmed a fourth. Meet The Sift: coming in 2027 with pink grass, white trees, and a turquoise sky."`
- **Picture:**
  - `1A (0:00–0:03)`: 3-way vertical split-screen stack (Overworld grass / Nether lava / End void) rips open dead-center as a glowing turquoise tear floods the frame; on-screen text `4TH DIMENSION CONFIRMED` (bold white, cyan glow).
  - `1B (0:03–0:06)`: Three rapid 1s beat-locked macro cuts: boots on neon-pink grass -> stark white tree trunk tilt -> sweeping turquoise sky; teal title card `THE SIFT · 2027`.
- **Motion:** Active on frame 0; fast center rip burst + continuous camera push-in (`1.00 -> 1.08`), then 3 punchy 1s macro snap cuts.
- **Sound:** 3 rapid ticks + dimensional tear + sub-bass boom -> 3 camera-shutter snaps + upbeat mystery synth starts.
- **Source:** Minecraft Live reveal (`2026-09-26`), `sources.md` #1–#2.

### Scene 2 — `BOSS OR RABBIT?` (Beats 3–4, target `0:06–0:12`)
- **Words covered:** `"Quick guess: only one vanilla mob is confirmed—terrifying boss or tiny rabbit? Lock it in. Three... two..."`
- **Picture:**
  - `2A (0:06–0:09)`: Hard freeze split-screen: horned dark boss silhouette on top vs. tiny glowing floppy-eared silhouette on bottom; text `BOSS 👹 OR RABBIT 🐰?`.
  - `2B (0:09–0:12)`: Glowing turquoise countdown bar drains across top safe line while text shows `3... 2... 1...`.
- **Motion:** Instant freeze slam (`2A`), rapid vertical bounce-zoom alternating between top and bottom silhouettes as the countdown bar empties (`2B`).
- **Sound:** Record scratch + music ducks + ticking clock starts -> accelerated ticking + rising chime swell.
- **Source:** Sift mob showcase (`sources.md` #3 — exclusivity wording noted as creator framing).

### Scene 3 — `MEET THE BLUB` (Beat 5, target `0:12–0:15`)
- **Words covered:** `"It's The Blub—a squeaky blue rabbit hopping through the pink grass."`
- **Picture:** Bright reveal close-up on **The Blub** (2D overlay + 3D pink-grass voxel hill) hopping cheerfully while a crisp `"squeak!"` bubble pops above; text `THE BLUB 💙`.
- **Motion:** Whip-zoom into bright pink meadow + rhythmic hop bounce & bubble pop.
- **Sound:** Cute high-pitched squeak + cheerful synth pop enters.
- **Source:** Sift mob showcase (`sources.md` #3).

### Scene 4 — `DARK SIDE & DUNGEONS II` (Beats 6–7, target `0:15–0:22`)
- **Words covered:** `"Cute—except you don't even have to wait until 2027 to see its dark side. Playable Sift rifts are already live in Minecraft Dungeons II—"`
- **Picture:**
  - `4A (0:15–0:18)`: Color grade snaps from bright pastel to eerie desaturated amber-red around a swirling rift; yellow highlight pill `PLAYABLE RIGHT NOW`.
  - `4B (0:18–0:22)`: Original 3D Dungeons II interconnected world diorama with 2D Explorer leaping straight into a glowing blue Rift portal; text `MINECRAFT DUNGEONS II`.
- **Motion:** Snap grade shift + diving plunge through rift vortex + `0.35s` shake (`4A`), energetic leap arc + orbital pan (`4B`).
- **Sound:** Bass drop + metallic reverb clang -> energetic whoosh + punchy synth stab.
- **Source:** Official *Minecraft Dungeons II* launch (`2026-09-29`), `sources.md` #4.

### Scene 5 — `MEADOW TO CARAPACE` (Beat 8, target `0:22–0:26`)
- **Words covered:** `"—from the soul-filled Meadow to the Carapace, a desert of giant skeletons."`
- **Picture:** 2s/2s visual contrast: vibrant soul-filled **Meadow** with drifting cyan wisps -> stark **Carapace** desert littered with colossal ancient 3D ribcages & skulls; text `MEADOW → CARAPACE 💀`.
- **Motion:** Rising soul drift -> fast whip-pan cut into colossal skeletal desert panorama.
- **Sound:** Ethereal whisper -> dry desert wind + bone rattle.
- **Source:** Dungeons II Sift biomes (`sources.md` #5 — Carapace 2027 vanilla parity marked unproven).

### Scene 6 — `PORTAL MYSTERY & THEORIES` (Beats 9–10, target `0:26–0:34`)
- **Words covered:** `"The only mystery left? Nobody knows how to open the vanilla portal yet. Half the fanbase swears it's the Ancient City frame; the rest bet on a brand-new block."`
- **Picture:**
  - `6A (0:26–0:29)`: 2D Explorer before an empty stone frame holding Flint & Steel + Eye of Ender while a glowing `?` pulses overhead; text `HOW DO WE ENTER?`.
  - `6B (0:29–0:34)`: Split-cut: dramatic low-angle Ancient City Reinforced Deepslate frame flickering turquoise -> quick cut to Explorer placing glowing pale blocks into a new portal shape; text `ANCIENT CITY vs. NEW BLOCK`.
- **Motion:** Slow tense push-in + pulsing `?` (`6A`), upward low-angle tilt + portal flicker -> snappy block placement (`6B`).
- **Sound:** Hollow cave echo + subtle heartbeat -> deep Warden rumble -> crystalline chime.
- **Source:** Community theories (`sources.md` #6 — mechanic unconfirmed).

### Scene 7 — `DEBATE CTA & LOOP` (Beat 11, target `0:34–0:38`)
- **Words covered:** `"Comment 'ANCIENT CITY' or 'NEW PORTAL'—because it's crazy that"`
- **Picture:** Camera rockets dead-center into the blazing turquoise portal core, flashing white on the final frame so it snaps seamlessly back to Scene 1 `0:00` 3-way split-screen; clean CTA text `ANCIENT CITY OR NEW PORTAL? 👇`.
- **Motion:** Accelerating Z-rush warp into bright flash aligned with Scene 1 frame 0.
- **Sound:** Rising synth + portal whoosh carrying straight back into `0:00`.
- **Source:** Engagement loop design.

---

## Official Art Needed
- None (`shared/official/` not required — all environments and banners will be generated cleanly via our 3D toolchain + original 2D SVG overlays).
