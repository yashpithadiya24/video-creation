# Video Brief: `minecraft-creeper-accident`

## 1. Story World & Look
- **Topic:** How One Coding Typo Accidentally Invented the Minecraft Creeper
- **Format & Pacing:** 9:16 vertical (`1080×1920`, `30 fps`), ~40 seconds structured as 4 × 10s story clips split into **8 HyperFrames scenes** (`scene1`–`scene8`) and **14 rapid visual shots** with hard cuts / snap moves every `1.5–3.0s`. All final timestamps come from `data/timing.json` (never hardcoded).
- **2D Characters (Minecraft Twist):**
  - Flat 2D square-headed cartoon characters with thick dark-brown ink outlines (`#3B2316`), deadpan dot/line eyes, hyper-expressive thick eyebrows, and thin stick-voxel limbs.
  - **Markus ("Notch"):** White square head, tired eyebags, black fedora.
  - **Steve:** Square head, cyan tunic.
  - **Pig-Creeper:** Cute horizontal pink pig (Shot 1–2) → tall vertical pink glitched pig (Shot 6–7) → mottled leafy-green Pig-Creeper (Shot 10–14).
  - **Mouth Rule:** Mouths animate strictly on the quoted line (`"That’s actually pretty creepy."`). The narrator is never shown.
- **3D Voxel World & Lighting:**
  - Glossy, cel-shaded 3D voxel Minecraft sets (Three.js + compact `sculta` GLB props) with warm sunlight, bloom, volumetric god rays, and soft depth-of-field background blur.
  - **Palette:** Vibrant Overworld emerald green (`#3DB84A` / `#55D663`), Creeper-neon green (`#39FF5A`), pig pink (`#FF9BB8`), dark-brown ink (`#3B2316`), fiery TNT orange (`#FF6A1A`), rage purple (`#6D2B8C`), dark emerald shadow (`#0F3D22`).
- **Cartoon VFX & Text Rule:**
  - Snappy pose-to-pose motion, bobbing heads, sweat drops, rage-purple face shift with ear steam, radial speed lines, camera shake, and a stylized cartoon explosion.
  - **Zero readable words on props:** Computer screens, keyboards, and signs use icons and glowing squiggles only (no readable text on props).
  - **On-screen captions:** Approved selective `STYLE.md` captions (`~4%` height, `#FFFFFF` with `#111111` shadow, centered at `65%` height, 1–3 words) used only when needed for key emphasis/hook/punchline beats (not continuous subtitles).
- **Voice & Music:** Approved default Edge TTS (`en-US-AndrewNeural`, `+0%` rate) + procedural background music (upbeat plucky bassline → sneaky groove) and cartoon SFX via `scripts/sfx.py`.
- **Safe Zones:** Keep subjects in vertical `20%–70%` band; top `18%`, bottom `28%`, and right `12%` clear of faces/key props for Shorts UI.
- **Low-RAM 3D/2D Build Plan:** Approved: never run `cargo build`. Use prebuilt `sculta` (`sculta-linux-x86_64-musl` or `npx -y sculta-3d@0.4.7`) + Three.js cel-shaded 3D sets + hand-inked SVG/Canvas 2D characters (and pull `claude-animated-shorts` / `drawing-skill` references if network is available in Codespaces; skip `hullyeah`/`bonedry`/`jolteon` if they require compiling Rust).

## 2. Official Art Needed (`shared/official/`)
- None required. All characters, props, and 3D voxel environments are original procedural/custom builds (no competitor footage, no Rayman art, no real logos, no real faces).

## 3. Scene-by-Scene Plan (8 Scenes / 14 Shots across 4 Clips)

### Scene 1 — `scene1`: Contradiction Hook (Clip 1a: Shots 1–2)
- **Words covered:** `"In two thousand nine, Minecraft’s creator tried to code a harmless pink pig, and accidentally created the most hated monster in gaming."`
- **Picture:**
  - **Shot 1:** Cute blocky pink pig with tiny dot eyes happily chewing a carrot in a sunny Overworld meadow (glossy 3D sunlit grass blocks, golden bloom).
  - **Shot 2 (Hard crash-zoom):** Lighting snaps dark emerald-green with dramatic rim light; the pig's shadow stretches tall behind it into a jagged Creeper silhouette while its eyebrows snap into an evil frown.
- **Motion:** Frame 0 starts moving immediately (carrot chew + smooth 3D push-in), then fast whip-pan/crash-zoom onto the tall Creeper shadow.
- **Sound:** Cheerful pig oink + upbeat plucky bassline start → deep sub-bass boom + ominous Creeper hiss.
- **Source:** August 20, 2009 Creeper pig-model origin (`sources.md` Claims 1–2; "most hated" marked as creative hook).

### Scene 2 — `scene2`: Raw Code Setup (Clip 1b: Shots 3–4)
- **Words covered:** `"He’s building animals from scratch using raw code, no three-D software."`
- **Picture:**
  - **Shot 3:** Square-headed Markus (black fedora, white square head, tired eyebags) hunched over a chunky 3D voxel desktop PC, typing furiously with stick hands in a cozy dimly lit voxel bedroom; monitor glow on face.
  - **Shot 4 (Hard cut):** Extreme close-up of Markus's squinting dot eyes reflecting glowing green squiggle-code bars (zero readable text) with blurred voxel bookshelves behind.
- **Motion:** Slow over-the-shoulder dolly-in on Shot 3 → hard cut to subtle handheld sway on Shot 4.
- **Sound:** Rapid mechanical keyboard clacking → electric computer hum + coffee slurp SFX.
- **Source:** Early Minecraft models hardcoded in Java (`sources.md` Claim 3).

### Scene 3 — `scene3`: Hit Run & The Typo (Clip 2a: Shots 5–6)
- **Words covered:** `"He types in the pig’s dimensions, hits run, and freezes. He mixed up the height and the length."`
- **Picture:**
  - **Shot 5:** Top-down snap on Markus slamming a giant red voxel ENTER icon key with a confident grin → hard crash-zoom onto Markus's deadpan frozen face as thick eyebrows shoot off his forehead and a sweat drop slides down.
  - **Shot 6 (Hard cut):** Macro angle in front of the glowing 3D monitor; two glowing cartoon arrows (`↕` and `↔`) pop out, swap places, and stretch a tiny pink cube straight upward like taffy.
- **Motion:** Snappy key slam + dramatic crash-zoom freeze → upward camera tilt following the stretching pink cube.
- **Sound:** Big key THUNK → record-scratch silence → rubber stretch SFX + cartoon BONK.
- **Source:** Swapped height and length values (`sources.md` Claim 4).

### Scene 4 — `scene4`: The Freak Reveal (Clip 2b: Shot 7)
- **Words covered:** `"Instead of a chubby pig, a tall, skinny, four-legged freak stares right back at him."`
- **Picture:**
  - **Shot 7:** On a sunlit 3D grass block under a bright blue voxel sky, a tall, skinny vertical pink pig with four stubby feet and a confused upside-down frown blinks silently at the camera.
- **Motion:** Low-angle hero shot looking up at the towering pink pig with a slow 3D camera orbit and slow blink.
- **Sound:** Awkward cricket chirp + single slow blink pop.
- **Source:** Vertical four-legged pig glitch (`sources.md` Claim 4).

### Scene 5 — `scene5`: Delete Temptation & Quoted Twist (Clip 3a: Shots 8–9)
- **Words covered:** `"Any normal developer hits delete immediately. Not him. He looks at it and whispers, \"That’s actually pretty creepy.\""`
- **Picture:**
  - **Shot 8:** Extreme close-up of Markus's stick finger trembling dramatically over a glowing red trash-can icon key (no readable text).
  - **Shot 9 (Hard cut):** Medium close-up at a cheeky 15° Dutch angle with warm desk lamp bloom behind Markus's black fedora; he stops, strokes his square chin, and smirks. Mouth animates strictly on `"That’s actually pretty creepy."`
- **Motion:** Tight tense zoom-in on trembling finger → hard cut to 15° tilted smirk with lip-sync strictly timed to the quoted words in `words.json`.
- **Sound:** Ticking clock + rising tension string → mischievous pluck chime; music shifts to sneaky groove.
- **Source:** Keeping the "creepy" model (`sources.md` Claim 5; whispered quote marked as dramatized paraphrase).

### Scene 6 — `scene6`: Paint Job & Hilarious Job (Clip 3b: Shots 10–11)
- **Words covered:** `"So he slaps a leafy green texture on it and gives it one hilarious job."`
- **Picture:**
  - **Shot 10:** Markus pulls out a giant cartoon paint roller dipped in leafy Minecraft green and rolls it straight down the tall pink pig, turning pink splashes into pixelated green camo.
  - **Shot 11 (Hard cut):** Overhead snap-cut looking straight into the top of the green creature's head popped open like a hinged lid; a sizzling cartoon TNT block drops inside and the lid snaps shut, cutting to the Creeper grinning blankly.
- **Motion:** Side-tracking shot following the roller top-to-bottom → fast overhead snap-cut + lid slam bounce.
- **Sound:** Wet cartoon paint-splat + sparkling ding → hollow lid pop, heavy TNT thud, fuse `tssss`.
- **Source:** Mottled leaf-green texture & explosive role (`sources.md` Claim 6).

### Scene 7 — `scene7`: "You See..." Reveal & Panic (Clip 4a: Shots 12–13)
- **Words covered:** `"You see, he didn’t just keep the broken pig. He turned it into a silent walking bomb. One typo invented the Creeper."`
- **Picture:**
  - **Shot 12:** POV pushing through a sunlit wooden Minecraft doorway with golden-hour volumetric god rays; square-headed Steve (cyan tunic) happily places his last oak plank on a cozy house while the silent green Creeper tiptoes right behind him.
  - **Shot 13 (Whip-pan + Crash-zoom):** Steve turns around, spots the Creeper flashing bright white, and his face instantly turns rage-purple (`#6D2B8C`) with cartoon steam shooting out of his ears.
- **Motion:** Smooth doorway tracking push-in → fast whip-pan to flashing Creeper → crash-zoom onto panicking Steve.
- **Sound:** Soft tiptoe xylophone + whistling → iconic Creeper `TSSSSSS` riser + steam whistle.
- **Source:** Stealthy explosive Creeper behavior (`sources.md` Claim 6).

### Scene 8 — `scene8`: Final Sting & Hard Cut (Clip 4b: Shot 14)
- **Words covered:** `"And every single time it blows up your house, you just got wrecked by a glitched pig."`
- **Picture:**
  - **Shot 14:** Stylized cartoon explosion (`BOOM`) blasts Steve's oak house into flying 3D voxel blocks; smoke clears briefly (`~0.8s`) to show a single tiny pink pig snout floating down onto Steve's soot-covered head, followed by an instant hard cut to black on the final word `"pig."`
- **Motion:** Heavy screen shake + radial speed lines on blast, pulling back to a wide crater shot; slow float-down of pink snout → hard cut to black at `words[-1].end`.
- **Sound:** Huge sub-bass cartoon explosion → tiny ironic comic oink right before hard cut to black.
- **Source:** Comedic punchline tying back to the pig origin (`sources.md` Claims 1, 4, 6).
