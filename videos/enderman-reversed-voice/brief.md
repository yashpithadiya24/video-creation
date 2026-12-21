# Episode Brief — `enderman-reversed-voice`

**Status:** `APPROVED` (Gate 3 cleared 2026-12-20; proceeding to Step 4 Voice)  
**Style Lock:** [style-used.md](style-used.md) + `style/tokens.json` + `style/characters.json`  
**Fact-Check Log:** [sources.md](sources.md) (Claim 1 flagged — see below)

> No YouTube titles, descriptions, or hashtags are stored in this file.

---

## 1. Specs & Config (Referenced from `style/tokens.json`)
- **Slug:** `enderman-reversed-voice`
- **Format:** `9:16` (`1080×1920`, `30 fps`, HyperFrames `0.9.104`)
- **Target Duration:** `~40s` (`125` spoken words; expected `~41–44s` at `+6%` rate — verify exact runtime in Step 4 `reports/voice.txt`)
- **Palette:** `ancient_city` base (`primary`, `sculkTeal`, `deepslateGrey`, `soulCyan`) + episode neon Enderman accent `#A855F7`
- **Voice:** `en-US-AndrewNeural`, rate `+6%` (override via `RATE="+6%"` when running `scripts/voice.sh enderman-reversed-voice` since `voice.py` defaults to `+0%`)
- **Music Mood:** Sneaky eerie-comedic mystery beat building to playful chaotic climax, ducked under voice per `tokens.json` (`musicUnderVoiceDB`)
- **Caption Mode:** `ref_clean_white` (1–3 words, `4.0%` height, `65%` Y, zero top banners, zero prop text)
- **Ending Mode:** `punchline_hard_cut`
- **Loudness Target:** Values from `style/tokens.json` (`audio.integratedLUFS`, `audio.truePeakDBFS`)

---

## 2. Active Cast
| ID | Status in `style/characters.json` | Visual Spec / Signature Item | Mouth Animation Rule |
| :--- | :--- | :--- | :--- |
| `steve` | Locked (existing) | Rounded square `#F5F5F5` head, cyan tunic `#18A8B8`, `#1A1A1A` `5px` outline, stick-voxel limbs | Closed/static (narrator never animates Steve's mouth) |
| `c418` | **Needs addition in Step 5** | Rounded square `#F5F5F5` head, dark hoodie torso, **oversized studio headphones**, `#1A1A1A` `5px` outline | **Animates ONLY on `"Hey, what's up?"` (Shot 4)** |
| `enderman` | **Needs addition in Step 5** | Tall skinny pitch-black 2D voxel silhouette, `#1A1A1A` `5px` ink outline (with subtle purple rim/highlight for contrast on dark sky), glowing neon-purple `#A855F7` dot eyes, long stick arms holding a **grass block** | **Animates jaw open on Shot 1 screech / Shot 10 notes / Shot 11–12 rage (per script beats); static on narrator exposition** |

> **Anti-drift / contrast note:** Because `enderman` is pitch-black on an `ancient_city` dark background, apply cool rim glow / soft `#A855F7` bloom halo behind its head & eyes and keep forest/clearing lighting rich blue-teal so `enderman` stays cleanly above the `minSubjectContrastRatio` threshold.

---

## 3. Shot Table (12 Shots Across 4 Clips — All Cut Times Driven by `data/timing.json`)

> Shots longer than `3.0s` include an internal whip-zoom, reaction push, or angle pop so visual pacing stays inside the `1.5–3.0s` Rick's Clips cadence.

| Shot | Clip | Spoken Line (`scenes.json` ID) | Action & Expression | 3D Voxel World & Camera | VFX & SFX Cues |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 1 | `s01_hook_screech` — *"You know that terrifying alien screech Minecraft Endermen make in the dark?"* | `enderman` peeks from behind a dark oak tree on **Frame 0** (full brightness, zero fade-in); jaw drops wide with glowing purple soundwaves. | Moonlit 3D voxel forest, warm moon key + cool fill + `#A855F7` particle bloom; **`0.35s` whip-zoom at `0.625s`** into glowing purple eyes. | Distorted Enderman warble + sub-bass boom + whip whoosh. |
| 2 | 1 | `s02_saying_hello` — *"They're actually just saying hello."* | Jaw snaps shut into awkward tiny smile; `enderman` politely raises one long stick hand to wave. | Lighting shifts warmer moonlight; quick bounce-zoom out (`1.06 -> 1.00` drift settle). | Record scratch + cute cartoon *ding* + cheerful chime. |
| 3 | 1 | `s03_sound_designer` — *"Back in two thousand eleven, Minecraft's sound designer needed creepy voices fast."* | `c418` sits at chunky voxel desk tapping chin beside blank glowing soundboard (icon squiggles only — zero text). | Cozy warm lamp-lit 3D voxel studio, soft DOF blur on shelves; steady dolly-in (`1.00 -> 1.06`). | Ticking clock + sneaky rhythmic bassline enters. |
| 4 | 2 | `s04_grabbed_mic` — *"Instead of buying horror synths, he just grabbed his mic and casually whispered, 'Hey, what's up?'"* | `c418` leans deadpan into blocky condenser mic; **mouth animates ONLY on `"Hey, what's up?"`** (cute wave-hand icon floats out). | Medium close-up at 12° angle, warm rim light on headphones; slow push-in + subtle emphasis pop on quote start. | Soft mic click + casual room tone + gentle chime pop. |
| 5 | 2 | `s05_slowed_dropped` — *"Then he slowed the recording down, dropped the pitch,"* | `c418` yanks giant cartoon lever with down-arrow **icon** (no text); glowing blue waveform stretches wide and sinks low. | Extreme close-up on lever + floating 3D waveform hologram; snappy camera drop tracking waveform. | Heavy mechanical crank + pitch-down slide whistle. |
| 6 | 2 | `s06_flipped_backward` — *"and flipped it completely backward."* | `c418` spins cartoon rewind crank; waveform flips 180°, turns jagged `#A855F7`, rattles coffee mug off desk. | `0.33s` whip-zoom into purple waveform + `0.35s` damped screen shake. | Tape-rewind zip + eerie reversed Enderman screech. |
| 7 | 3 | `s07_nightmare_fuel` — *"Instantly, a friendly greeting turned into nightmare fuel."* | Purple soundwave morphs into floating Enderman particles drifting into starry voxel night sky. | Low-angle sweeping pan up into starry voxel sky; neon-purple volumetric bloom. | Deep eerie swell + shimmering teleport zap. |
| 8 | 3 | `s08_sprinting_panic` — *"Players spent the next fifteen years sprinting away in pure panic,"* | `steve` sprints toward camera screaming silently (wide eyes, sweat drops, spinning cartoon wheel legs). | Low tracking shot racing backward through torch-lit voxel forest; continuous bounce drift. | Fast cartoon running patter + frantic swoosh. |
| 9 | 3 | `s09_dirt_block_hi` — *"while the Enderman was literally just holding a dirt block trying to say hi."* | Hard cut to `enderman` standing alone holding a tiny grass block like a gift; awkward blinking dot eyes + single sweat drop. | Wide lonely moonlit shot; slow zoom-in onto the gift block. | Music cuts sharply to awkward solo ukulele / cricket chirp. |
| 10 | 4 | `s10_not_monsters` — *"You see, Endermen aren't cursed void monsters at all."* | `enderman` nervously adjusts grass block as tiny purple music notes float out. | Warm-purple lit 3D plains clearing; smooth orbit drift. | Playful detective bass groove returns. |
| 11 | 4 | `s11_reverse_greeting` — *"They're awkward, socially anxious giants saying 'What's up?' in reverse,"* | Shot/reverse-shot: `steve` freezes deadpan staring straight into `enderman`'s eyes without blinking or waving back. | Tense crash-zoom between `steve`'s blank dot eyes and `enderman`'s glowing `#A855F7` eyes (`0.33s` whip cut). | Rising western-standoff whistle + heartbeat thump. |
| 12 | 4 | `s12_stared_punchline` — *"and attacking you because you stared straight into their eyes without saying hi back."* | `enderman` flashes **rage-purple** (`#6D2B8C`) with ear steam puffs, teleports in front of `steve`, **WHACK** — `steve` rockets skyward. Hard cut to black on *"back."* | `0.35s` heavy damped shake + radial speed lines on teleport slap; hard cut on final word end. | Teleport *VWOOP* + steam whistle + cartoon slap *POW*! |

---

## 4. SFX Asset List (Verify/Generate in `scripts/sfx.py` / `check.sh`)
- `whip_whoosh` (Shot 1 hook zoom, Shot 6 waveform whip, Shot 11 reverse-shot whip)
- `enderman_screech_reversed` / warble + sub-bass boom (Shot 1, Shot 6)
- `record_scratch_silence` (Shot 2 reveal, Shot 9 cricket cut)
- `cartoon_ding_chime` (Shot 2 wave, Shot 4 quote icon)
- `ticking_clock` (Shot 3 studio setup)
- `minecraft_block_click` / mic click (Shot 4 mic, Shot 5 lever crank)
- `pitch_slide_whistle_down` (Shot 5 waveform sink)
- `tape_rewind_zip` (Shot 6 180° flip)
- `teleport_vwoop` / eerie swell (Shot 7 morph, Shot 12 attack teleport)
- `cartoon_run_patter` (Shot 8 Steve sprint)
- `cricket_chirp` (Shot 9 lonely Enderman)
- `standoff_whistle_heartbeat` (Shot 11 stare-down)
- `steam_whistle_slap_pow` (Shot 12 rage-purple climax + hard cut)

---

## 5. Approved Decisions
1. **Fact-check flag (Claim 1 in `sources.md`):** Keep `script.txt` as-is (comedic retelling).
2. **Block wording (Shot 9):** Keep `"dirt block"` in script (visually grass-topped dirt block / classic dirt block).
3. **Caption Mode:** Keep `ref_clean_white` (1–3 words, `4%` height, `65%` Y).
