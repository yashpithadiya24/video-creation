# CURRENT VIDEO BRIEF (Single Entry File)

> **ANTIGRAVITY START HERE:** Read this file FIRST whenever starting a new video or running `/new-video`.
> For every new episode, only this file is edited. Do NOT put YouTube titles, descriptions, or hashtags in this file (those stay in chat only).

## 1. Episode Metadata
- **Slug (`<name>`):** `in-this-town-roblox-parody`
- **Style Profile:** `style/STYLE_ROBLOX_PARODY.md` *(isolated add-on; do NOT modify Minecraft `style/STYLE.md`)*
- **Target Duration:** `42s` (Range: `30–45s`, 4 clips)
- **Format:** `9:16` (`1080x1920`, `30 fps`, HyperFrames `0.9.104` + local Three.js WebGL layer)
- **Character Engine:** `threejs_cel_roblox_rig` (cel-shaded R6/R15 plastic toy rigs + `#1A1A1A` ink outlines + `512×512` 2D `CanvasTexture` faces)
- **Voice Engine:** Beat-segmented `edge-tts` (`en-US-AndrewNeural`) using `data/voice_beats.json` per `style/VOICE_AND_BGM_GUIDE.md`
- **BGM Plan (3-Act Weirdcore → Comedy):**
  - *Act 1 (0:00–0:11):* Dreamy liminal weirdcore synth pad (nostalgic toy-town vibe, `-19 dB`).
  - *Drop-Out #1 (0:11–0:12.2):* Hard record-scratch silence right before the `"HUSS!"` reveal.
  - *Act 2 (0:12.2–0:29):* Bouncy comedic bassline + light drum groove (`-20 dB`).
  - *Drop-Out #2 (0:29–0:30.2):* Abrupt silence before `"You see..."` punchline.
  - *Act 3 (0:30.2–0:42):* Upbeat cheeky phonk-lite synth swell → hard cut on Part 2 Minecraft tease.
- **Caption Mode:** `ref_clean_white` (1–3 words, 4% height, 65% Y, zero big headlines)
- **Ending Mode:** `punchline_hard_cut`

## 2. Active Cast (Episode Roblox Toy Rigs — Keep in `videos/<name>/rigs/`, Do NOT Edit Minecraft `characters.json`)
- `noob_hustler` — Classic yellow-head/blue-torso/green-legs cel-shaded R6 rig wearing a red sweatband, furious eyebrows, holding a basketball / burger wrapper
- `bacon_partier` — Spiky brown bacon-hair R6 rig wearing neon shades + party hat
- `town_crowd` — 5–6 background pastel R6 toy characters bouncing rhythmically under disco lights

## 3. Clean Read-Through Script (For `videos/<name>/script.txt` & Beat-Split TTS)
<!-- Exact spoken text. Numbers spelled out. No brackets, bolding, or stage directions. -->

Why is every single video on your feed suddenly yelling, "In this town, huss, huss, huss"? One weird Roblox clip pulled thirty-six million views in six days, and double-tap if your brain is already infected by this sound.

Here is the crazy part. It is not even a real Roblox game. Every single viral video copies the exact same two-step joke. Step one, invent an absurd town rule with one lonely exception. Like, "In this town, everybody goes out partying, except me."

Step two, cut to a sweating Roblox character locked inside, aggressively dribbling a basketball or wrapping burgers while panting, "Huss, huss, huss!"

You see, that panting noise started as a shadowboxing running meme, got glued onto dreamy music, and accidentally hijacked the whole algorithm. Drop the dumbest "In this town" rule you can invent, and I will animate the funniest one. Next up, we head back to Minecraft for the secret mob Mojang banned from ever spawning.

## 4. Beat-by-Beat Scene, Voice Prosody & BGM Blueprint (BORE Formula)

### CLIP 1 (0:00–0:11) — [B] Build Curiosity + [O] Open Loop + Native Like Flex
| Shot | Time | Voice Beat (Emotion / Rate / Pitch / Pause) | Action & Visual (Three.js Toy-Town) | BGM & SFX Cue |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 0.0–3.5s | `hook_urgent` (`+10%`, `+3Hz`, `120ms`) → quote `"In this town, huss, huss, huss"` (`+14%`, `+6Hz`) | Frame 0 (no fade-in): neon pastel Roblox town square; `bacon_partier` dances under a giant disco ball, then `0.35s` whip-zoom crashes through a bedroom window onto sweating `noob_hustler` furiously shadowboxing (**mouth animates on "huss, huss, huss"**). | Dreamy weirdcore synth starts at `-19 dB` + comical rhythmic panting *HUSS* + bass thump. |
| 2 | 3.5–7.0s | `curious_lean_in` (`+4%`, `+2Hz`, `150ms`) — *"One weird Roblox clip pulled thirty-six million views in six days,"* | Towering 3D toy-block view-counter pillar shoots violently up through the clouds, knocking `bacon_partier`'s sunglasses off. | Rising synth arpeggio + rapid counter-tick *ding-ding-ding*. |
| 3 | 7.0–11.0s | `deadpan_sarcasm` (`-2%`, `-3Hz`, `200ms`) — *"and double-tap if your brain is already infected by this sound."* | Close-up on `noob_hustler` holding his head as two floating red cartoon heart icons pop cleanly above him (subtle native Like cue) while tiny glowing musical waves orbit his head. | Two crisp heart-pop *dings* → **Record-scratch hard BGM mute**. |

### CLIP 2 (0:11–0:21) — [R] Reveal Slowly (Step 1 of the Viral Formula)
| Shot | Time | Voice Beat (Emotion / Rate / Pitch / Pause) | Action & Visual (Three.js Toy-Town) | BGM & SFX Cue |
| :--- | :--- | :--- | :--- | :--- |
| 4 | 11.0–14.5s | `whisper_twist` (`-6%`, `-5Hz`, `220ms`) — *"Here is the crazy part. It is not even a real Roblox game."* | Glowing green "PLAY" button icon drops in front of `noob_hustler` and immediately shatters into plastic studs when he taps it. | **Silent beat (0.8s)** → plastic shatter *CLATTER* → bouncy comedic bassline kicks in (`-20 dB`). |
| 5 | 14.5–17.5s | `curious_lean_in` (`+6%`, `+2Hz`, `120ms`) — *"Every single viral video copies the exact same two-step joke. Step one, invent an absurd town rule with one lonely exception."* | Fast overhead diorama pan of the pastel studded town: everyone floats upside-down or dances in sync while one tiny house sits dark with a spotlight. | Whoosh pan + crisp comic *pop*. |
| 6 | 17.5–21.0s | `quoted_acting` (`+4%`, `+4Hz`, `180ms`) — *"Like, 'In this town, everybody goes out partying, except me.'"* | Split-beat contrast: `town_crowd` raves under rainbow lights → hard cut to `noob_hustler` peering deadpan through window blinds (**mouth animates on quote**) with a single sweat drop. | Muffled distant club beat → awkward blind-click *snick*. |

### CLIP 3 (0:21–0:30) — [R] Reveal Slowly (Step 2 Comedy Peak)
| Shot | Time | Voice Beat (Emotion / Rate / Pitch / Pause) | Action & Visual (Three.js Toy-Town) | BGM & SFX Cue |
| :--- | :--- | :--- | :--- | :--- |
| 7 | 21.0–26.0s | `hype_payoff` (`+10%`, `+3Hz`, `140ms`) — *"Step two, cut to a sweating Roblox character locked inside, aggressively dribbling a basketball or wrapping burgers"* | Rapid 1.2s gag montage: `noob_hustler` dribbling a glowing orange basketball at 100mph until sparks fly → snap cut to him furiously speed-wrapping blocky burgers into a mountain. | Fast cartoon basketball *boing-boing-boing* + paper crinkle zip. |
| 8 | 26.0–30.0s | `quoted_acting` (`+14%`, `+6Hz`, `250ms`) — *"while panting, 'Huss, huss, huss!'"* | Crash-zoom (`0.33s`) onto `noob_hustler`'s face turning **rage-purple** with ear steam and speed lines (**mouth animates strictly on "Huss, huss, huss!"**), shaking the whole bedroom. | `0.35s` heavy screen shake + **BGM hard drops out** for 1.0s punchline silence. |

### CLIP 4 (0:30–0:42) — [E] End Strong + Native Comment & Minecraft Subscribe Bridge
| Shot | Time | Voice Beat (Emotion / Rate / Pitch / Pause) | Action & Visual (Three.js Toy-Town) | BGM & SFX Cue |
| :--- | :--- | :--- | :--- | :--- |
| 9 | 30.0–34.5s | `curious_lean_in` (`+5%`, `+1Hz`, `140ms`) — *"You see, that panting noise started as a shadowboxing running meme, got glued onto dreamy music, and accidentally hijacked the whole algorithm."* | Sleek 3D visual collage: boxing glove icon + dreamy glowing musical note slam together in mid-air, blasting a glowing algorithm arrow straight into orbit. | Upbeat cheeky phonk-lite synth swells (`-17 dB`) + impact *BOOM*. |
| 10 | 34.5–38.5s | `hype_payoff` (`+8%`, `+3Hz`, `160ms`) — *"Drop the dumbest 'In this town' rule you can invent, and I will animate the funniest one."* | `noob_hustler` wipes his forehead, grins warmly, and points toward a glowing blank town-gate arch waiting for a rule (native Comment challenge). | Cheerful chime + confident rhythmic groove. |
| 11 | 38.5–42.0s | `whisper_twist` (`-4%`, `-4Hz`, `0ms`) — *"Next up, we head back to Minecraft for the secret mob Mojang banned from ever spawning."* | Toy-town floor cracks open into dark Minecraft deepslate; shadowy Illusioner/Giant silhouette flashes for 1.0s with piercing glowing eyes → instant hard cut to black. | Sharp Minecraft cave-ambience riser → abrupt hard cut on "spawning." |

## 5. Claims to Fact-Check (`sources.md`)
1. The "In This Town" Roblox story animation trend surged across TikTok and YouTube Shorts in November–December 2026 (including viral clips reaching 36M+ views in under a week) using a "town rule + one exception" opener.
2. The "Huss, huss, huss" audio originated as a running/shadowboxing heavy-breathing meme before pairing with "In this town, everybody goes out partying except me" Roblox animations and dreamcore background music.
