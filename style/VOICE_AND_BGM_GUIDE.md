# Expressive Voice Narration & Story-Matched BGM Guide

> **Primary Engine (ElevenLabs Audio Tags, Single Take):** Use `POST /v1/text-to-speech/{voice_id}/with-timestamps` (`eleven_v3`, or `eleven_v4` if enabled on your account) with inline `[audio tags]` inside `videos/<name>/data/voice_tagged.txt` so the entire Short records as **ONE continuous, emotionally dynamic take** (zero robotic beat-stitching gaps!). Keep `edge-tts` (`data/voice_beats.json`) strictly as automatic fallback when `ELEVENLABS_API_KEY` is unset.

---

## 1. ElevenLabs Single-Take Audio-Tag Workflow (`scripts/voice.sh`)

1. **Secrets in `.env` (gitignored, never committed):**
   - `ELEVENLABS_API_KEY` — Enables ElevenLabs `/with-timestamps` (if unset, `voice.sh` falls back to `edge-tts`).
   - `ELEVENLABS_VOICE_ID` — Optional override (default: `TX3LPaxmHKxFdv7VOQHJ` / Liam, punchy youthful male storyteller).
   - `ELEVENLABS_MODEL_ID` — Default `eleven_v3` (set `eleven_v4` if enabled on your account).
   - `ELEVENLABS_SPEED` — Default `1.15` (target `1.12–1.18` so ~120–150 word Shorts land cleanly at **`38–42s`**).
   - `ELEVENLABS_STABILITY` — Default `0.5` (`0.0` = max expressiveness, `0.5` = balanced, `1.0` = robust).
2. **Audio-Tagged Script (`videos/<name>/data/voice_tagged.txt`):**
   - Keep inline bracketed tags like `[excited, fast-paced]`, `[deadpan, flat]`, `[whispers, conspiratorial]`, `[sarcastically]`, `[out of breath, sharp rapid boxing exhales]`, `[low, suspenseful]`.
   - Use phonetic hyphenation for tricky names inside `voice_tagged.txt` (e.g., `Mo-jang`); `scripts/voice.py` normalizes display tokens (`Mojang`) cleanly in `words.json`.
   - Keep clean tag-stripped text in `videos/<name>/script.txt` and `videos/<name>/data/scenes.json`.
3. **Strict Tag-Stripping & Leading-Silence Trim:**
   - `scripts/voice.py` parses ElevenLabs raw `alignment` character timings and strips **all bracketed `[...]` audio tags** so tags NEVER appear in `words.json`, `timing.json`, or on-screen captions.
   - Leading silence is trimmed frame-losslessly so **Word 1 lands at `<= 0.18s`** (shifting all word and SFX timestamps identically).
4. **Optional Non-Verbal SFX Replacement (`sfx_huss_pant.mp3`):**
   - `timing.json` automatically exports `sfxSlots` for consecutive `"HUSS! HUSS! HUSS!"` panting bursts.
   - If spoken TTS `"HUSS"` sounds like words instead of real panting, generate or supply `shared/sfx/huss_pant.mp3` (`0.8s`) via:
     ```bash
     bash scripts/voice.sh <name> --generate-huss-sfx --replace-huss
     ```
     (Calls `POST /v1/sound-generation` and splices `sfx_huss_pant.mp3` over both bursts while preserving exact `timing.json` sync.)

---

## 2. Automatic Fallback: Beat-Segmented `edge-tts` (`data/voice_beats.json`)

When `ELEVENLABS_API_KEY` is unset, `scripts/voice.sh` falls back to `data/voice_beats.json` using the 6-Emotion Prosody Matrix (`en-US-AndrewNeural`):

| Emotion Tag | When to Use | `rate` | `pitch` | `volume` | Pause After (`ms`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `hook_urgent` | Opening 0–3s contradiction or shock hook | `+10%` | `+3Hz` | `+6%` | `90ms` |
| `curious_lean_in` | Open-loop questions & re-hooks | `+4%` | `+2Hz` | `+0%` | `160ms` |
| `deadpan_sarcasm` | Dry comedic setups & absurd facts | `-2%` | `-3Hz` | `-2%` | `200ms` |
| `whisper_twist` | Secret reveals, dark pivots, conspiratorial tone | `-6%` | `-5Hz` | `-6%` | `220ms` |
| `quoted_acting` | Spoken character quotes (mouth animates on screen!) | `+8%` | `+6Hz` | `+8%` | `180ms` |
| `hype_payoff` | Climax reveal, punchline, & final sting | `+12%` | `+4Hz` | `+8%` | `0ms` |

---

## 3. Dynamic 3-Act Story-Matched BGM System

Never loop one static track at constant volume. Every video's BGM follows a **3-Act Emotional Curve** synced dynamically to `data/timing.json`:

| Act | Timing | Musical Role | Mix Level Under Voice |
| :--- | :--- | :--- | :--- |
| **Act 1 — Hook & Setup** | `0:00–0:11` | Immediate rhythmic pulse on Frame 0 (zero slow fade-in). | `-19 dB` |
| **Hard Drop-Out(s)** | `1–2× per video` (`0.8s–1.2s`) | **True `-inf dB` hard mute** on whisper twist & comedic peak (e.g., `"Here's the crazy part..."` and 2nd `"HUSS! HUSS! HUSS!"`). | `-inf dB` |
| **Act 2 — Slow Reveal** | `0:12–0:29` | Bouncy comedic bassline & light percussion groove. | `-20 dB` |
| **Act 3 — Climax & Sting** | `0:30–0:41` | Cheeky phonk-lite / triumphant swell → **hard cutoff** on final word (`"spawning."`). | `-17 dB` → instant cut |

### Story-to-BGM Mood Matrix
- **Weirdcore / Roblox Trend Parody:** Dreamy retro lo-fi synth pad → hard mute on whisper → bouncy comedic bassline → hard mute on `"HUSS!"` → cheeky phonk-lite swell → cave-riser cutoff.
- **Minecraft Mystery / Lore / Secrets:** Curious plucked marimba + ticking percussion → deep sub-bass pad → triumphant synth swell.
- **Minecraft Slapstick / Glitches / Pranks:** Mischievous pizzicato strings + snare bounce → dead silence before fail → punchy bass drop.
- **High-Stakes Countdown / Rarest Facts:** Ticking percussion layering a new synth/drum stem on each rarity tier.

### Final Audio Mastering Target (`scripts/render.sh`)
- FFmpeg `loudnorm=I=-14.1:TP=-2.5:LRA=2.5` (targeting **`-14.1 LUFS` integrated** and strictly **`<= -2.2 dBFS` true peak** post-AAC, `1.5–3.2 LU` LRA).
