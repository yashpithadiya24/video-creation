# Production Brief: `in-this-town-roblox-parody`

## 1. Overview & Technical Lock
- **Slug:** `in-this-town-roblox-parody`
- **Style Profile:** `style/STYLE_ROBLOX_PARODY.md` *(isolated add-on; Minecraft `style/STYLE.md` & `style/characters.json` remain untouched)*
- **Target Duration:** `~38–42s` (`156` spoken words tightened with contractions, 4 clips / 11 shots following the BORE formula)
- **Format:** `9:16` (`1080×1920`, `30 fps`), HyperFrames `0.9.104` + local Three.js (`hf-seek`, zero CDN Three.js) + paused GSAP HTML overlays (`compositions/vfx.html`, `compositions/captions.html`).
- **Caption Mode:** `ref_clean_white` (`Nunito`, `74px`, `#FFFFFF` with `#111111` outline, `top: 1110px; height: 96px`, 1–3 words/beat, zero readable text on props — note UI buttons/town gates use icons only, no readable words).
- **Ending Mode:** `punchline_hard_cut` (toy-town cracks open into dark Minecraft deepslate banned-mob tease → abrupt black cut at `>= speechEnd + 0.16s`).

## 2. Isolated Episode Rigs (`videos/in-this-town-roblox-parody/rigs/`)
*(Do NOT edit Minecraft `shared/three/VoxelRigFactory.js` or `style/characters.json`.)*
- `noob_hustler` — Cel-shaded R6 plastic toy rig (cylindrical yellow head `#FACC15`, blue torso `#2563EB`, green legs `#22C55E`, `#1A1A1A` `1.06` outline) wearing a red sweatband + `512×512` `CanvasTexture` expressive face (`deadpan`, `sweat_grind`, `rage_purple_steam`, `warm_grin`). Props: glowing orange voxel basketball, speed-wrapped blocky burgers, boxing gloves.
- `bacon_partier` — Spiky brown bacon-hair R6 toy rig wearing neon cyan/pink shades + striped party hat.
- `town_crowd` — 6 pastel R6 toy characters bouncing rhythmically under rainbow club beams (`InstancedMesh` studded baseplate terrain extending `z >= 0`).
- `banned_minecraft_silhouette` *(Shot 11)* — Imported dark hooded silhouette cue with glowing eyes flashing inside the cracked deepslate void.

## 3. Expressive Voice & 3-Act BGM Audio Plan
- **Voiceover (Primary — ElevenLabs Single-Take Audio Tags):** `scripts/voice.sh` reads `ELEVENLABS_API_KEY` from gitignored `.env` and calls `/v1/text-to-speech/{voice_id}/with-timestamps` (`eleven_v3` / `eleven_v4`, `speed` `1.12–1.18`, default `1.15`, Liam `TX3LPaxmHKxFdv7VOQHJ`) using `data/voice_tagged.txt` (with `"Mo-jang"` pronunciation cue; normalized to `"Mojang"` in `words.json`). Bracketed `[audio tags]` are stripped from `words.json` and `timing.json`, leading silence trimmed so Word 1 lands at **`<= 0.18s`**. Falls back to `edge-tts` (`data/voice_beats.json`) only when `ELEVENLABS_API_KEY` is unset.
- **Optional Panting SFX Slot (`sfx_huss_pant.mp3`):** `timing.json` exports `sfxSlots` for both `"HUSS! HUSS! HUSS!"` bursts (`0.8s`). Run `bash scripts/voice.sh in-this-town-roblox-parody --generate-huss-sfx --replace-huss` (or place `shared/sfx/huss_pant.mp3`) to splice real boxing-exhale SFX over both timestamps while keeping `timing.json` synced.
- **BGM (`bgm_in_this_town.wav`, procedural 3-Act Weirdcore → Comedy):**
  - *Act 1 (`0:00–0:11`):* Dreamy liminal weirdcore synth pad + soft pulse (`-19 dB` under voice).
  - *Drop-Out #1 (`"Here's the crazy part..."` whisper beat, `1.15s`):* **True `-inf dB` hard mute**.
  - *Act 2 (`~0:12–0:29`):* Bouncy comedic bassline + light drum groove (`-20 dB`).
  - *Drop-Out #2 (2nd `"HUSS! HUSS! HUSS!"` burst, `>= 1.0s`):* **True `-inf dB` hard mute**.
  - *Act 3 (`~0:30–0:41`):* Upbeat cheeky phonk-lite synth swell (`-17 dB`) → cave riser → hard cutoff on `"spawning."`
- **Mastering Target:** `-14.1 LUFS` integrated, **`<= -2.2 dBFS`** true peak (`TP=-2.5` pre-AAC in `scripts/render.sh`), `1.5–3.2 LU` LRA.
- **SFX Cues (unique WAV sources, zero Track 4 overlaps):** rhythmic *huss* breath bursts, bass thump, rising counter-tick dings, 2× heart-pop dings, record scratch, plastic stud shatter clatter, whoosh pan, comic pop, muffled club pulse, blind-click snick, fast basketball boings, paper-crinkle zip, screen-shake boom, algorithm impact boom, cheerful chime, cave ambience riser.

## 4. Shot-by-Shot Plan (11 Shots)
| Shot | Clip | Cast & Props | World & 3D Camera | Mouth / VFX / SFX |
| :--- | :--- | :--- | :--- | :--- |
| `s01_town_disco_hook` | 1 (B) | `bacon_partier` + disco ball → `noob_hustler` shadowboxing | Neon pastel studded town square (`#FF85C0`/`#38BDF8`), Frame 0 mid-party → `0.35s` whip-zoom through window onto moody lamp bedroom | **Mouth ONLY on `"In this town, huss, huss, huss"`**; weirdcore pad + *huss* + thump |
| `s02_view_counter_pillar` | 1 (O) | Towering 3D toy-block bar pillar + `bacon_partier` (shades knocked off) | Exterior sunset sky, fast upward tilt + `0.25s` micro-shake | Rising synth arp + counter-tick dings |
| `s03_double_tap_infected` | 1 (Like) | `noob_hustler` holding head + 2 floating red hearts + music wave rings | Close-up bedroom lamp lighting, smooth `1.00->1.06` push | 2× heart-pop dings → **record-scratch hard mute** |
| `s04_play_button_shatter` | 2 (R1) | `noob_hustler` + glowing green icon play-triangle tile (no text) | Moody bedroom floor, button drops & shatters into plastic studs | **0.8s silence** → plastic shatter → Act 2 bouncy bassline |
| `s05_diorama_town_pan` | 2 (R1) | `town_crowd` + dark lonely spotlight house | Fast overhead diorama pan across studded pastel town | Whoosh pan + comic pop |
| `s06_party_vs_blinds` | 2 (R1) | `town_crowd` raving → hard cut to `noob_hustler` peering through blinds | Rainbow club glow → hard cut to lamp-lit blinds (`sweat_drop`) | **Mouth ONLY on `"In this town, everybody goes out partying, except me."`**; club thump → blind snick |
| `s07_dribble_burger_montage` | 3 (R2) | `noob_hustler` + orange basketball → blocky burger mountain | Rapid dual gag cut: spark dribbling (`1.2s`) → speed-wrapping burgers | Fast basketball boings + paper crinkle zip |
| `s08_huss_rage_peak` | 3 (R2+) | `noob_hustler` (`rage_purple_steam`, ear steam) | `0.33s` crash-zoom + `0.35s` heavy shake + radial speed lines | **Mouth ONLY on `"Huss, huss, huss!"`** → **1.0s BGM hard drop-out** |
| `s09_algorithm_collage` | 4 (E) | 3D boxing glove + glowing music note + upward arrow icon | Dreamy neon void, slam-together launch into orbit | Phonk-lite synth swell (`-17 dB`) + impact boom |
| `s10_blank_gate_cta` | 4 (CTA) | `noob_hustler` (`warm_grin`) + blank town-gate arch (no text) | Sunlit pastel town square, smooth medium orbit | Cheerful chime + confident groove |
| `s11_minecraft_deepslate_tease` | 4 (Tease) | Cracked studded floor → dark Minecraft deepslate void + hooded glowing-eye silhouette | Instant lighting snap to pitch-dark deepslate, `1.0s` eye crash-zoom → hard blackout | Cave ambience riser → abrupt silence cut on `"spawning"` |
