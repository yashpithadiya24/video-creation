# Expressive Voice Narration & Story-Matched BGM Guide

> **Why past narrations felt flat:** Running one single `edge-tts` call on the entire `script.txt` forces every sentence into the exact same speed, pitch, and energy. Real viral creators (like Rick's Clips) shift speed, pitch, volume, and micro-pauses on EVERY emotional beat—and their BGM reacts to those exact shifts.

---

## 1. Beat-Segmented Expressive TTS (`videos/<name>/data/voice_beats.json`)

Never generate a flat one-shot MP3 for the whole script. Instead, Antigravity splits `script.txt` into **8–14 emotional beats** in `data/voice_beats.json`, renders each beat separately with `edge-tts` (`en-US-AndrewNeural` or `en-US-BrianNeural`), trims dead air, inserts intentional comedic micro-pauses, stitches them with FFmpeg, and shifts all `WordBoundary` timestamps into `data/timing.json`.

### The 6-Emotion Prosody Matrix (`edge-tts` Parameters)

| Emotion Tag | When to Use | `rate` | `pitch` | `volume` | Pause After (`ms`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `hook_urgent` | Opening 0–3s contradiction or shock hook | `+10%` | `+3Hz` | `+6%` | `90ms` |
| `curious_lean_in` | Open-loop questions & re-hooks ("Wait...", "So why...") | `+4%` | `+2Hz` | `+0%` | `160ms` |
| `deadpan_sarcasm` | Dry comedic setups & absurd facts | `-2%` | `-3Hz` | `-2%` | `200ms` |
| `whisper_twist` | Secret reveals, dark pivots, conspiratorial tone | `-6%` | `-5Hz` | `-6%` | `240ms` |
| `quoted_acting` | Spoken character quotes (mouth animates on screen!) | `+8%` | `+6Hz` | `+8%` | `180ms` |
| `hype_payoff` | Climax reveal, punchline, & final sting | `+12%` | `+4Hz` | `+8%` | `0ms` (hard cut) |

### Beat-Level JSON Schema (`videos/<name>/data/voice_beats.json`)
```json
[
  {
    "id": "b1",
    "text": "Why is every single video on your feed suddenly yelling, In this town?",
    "emotion": "hook_urgent",
    "rate": "+10%",
    "pitch": "+3Hz",
    "volume": "+6%",
    "pauseAfterMs": 140
  },
  {
    "id": "b2",
    "text": "Huss! Huss! Huss!",
    "emotion": "quoted_acting",
    "rate": "+14%",
    "pitch": "+6Hz",
    "volume": "+10%",
    "pauseAfterMs": 220
  }
]
```

### Micro-Crafting Rules for Human-Sounding Delivery
1. **Punctuation = Breath Control:** Use em-dashes (`—`) and short clauses instead of long run-on sentences; commas force natural micro-inflections in neural TTS.
2. **Comedic Pause Before Punchlines:** Insert `180ms–260ms` of silence right before an ironic punchline or quoted line—this single gap makes jokes hit twice as hard.
3. **Word Emphasis Trick:** Break a high-impact punch word into its own micro-beat with `+4Hz` pitch and `+6%` volume so it pops naturally.
4. **First Word Rule:** Trim leading silence on Beat 1 so spoken audio hits at `<= 0.20s` (never dead air at `0.000s`).
5. **Optional Open-Source Upgrade (Codespaces):** If you later want natural laughs, gasps, or deeper vocal acting beyond `edge-tts`, `voice.sh` can swap to local open-source **Kokoro-82M** (fast CPU) while keeping the exact same `voice_beats.json` + FFmpeg stitch pipeline.

---

## 2. Dynamic 3-Act Story-Matched BGM System

Never loop one static track at constant volume from `0:00` to `0:40`. Every video's BGM must follow a **3-Act Emotional Curve** synced to `data/timing.json`:

| Act | Timing | Musical Role | Mix Level Under Voice |
| :--- | :--- | :--- | :--- |
| **Act 1 — Hook & Setup** | `0:00–0:12` | Immediate rhythmic pulse on Frame 0 (zero slow fade-in). | `-19 dB` |
| **Comedy Drop-Out** | `1–2× per video` (`0.6s–1.4s`) | **Complete music mute** on record-scratch, deadpan twist, or quoted gag so the voice + SFX land alone. | `-inf dB` (hard mute) |
| **Act 2 — Slow Reveal** | `0:12–0:30` | Adds percussive tension or switches to sneaky/curious groove as layers stack. | `-20 dB` (rises to `-13 dB` in `>180ms` gaps) |
| **Act 3 — Climax & Sting** | `0:30–0:42` | Energy peaks with riser into the payoff, then **hard-cuts cleanly** on the final word/explosion. | `-17 dB` → instant cut |

### Story-to-BGM Mood Matrix (Pick by Episode Genre)
- **Weirdcore / Roblox Trend Parody:** Dreamy retro lo-fi synth pad (nodding to dreamcore meme energy) → sudden record-scratch → bouncy comedic bassline / playful phonk-lite groove on the punchline.
- **Minecraft Mystery / Lore / Secrets:** Curious plucked marimba + ticking percussion → deep sub-bass pad during reveal → triumphant orchestral-synth swell.
- **Minecraft Slapstick / Glitches / Pranks:** Upbeat mischievous pizzicato strings + snare bounce → dead silence before explosion/fail → punchy bass drop.
- **High-Stakes Countdown / Rarest Facts:** Ticking clock percussion that layers one new synth/drum stem on each rarity tier until the final drop.

### Final Audio Mastering Target (FFmpeg `loudnorm`)
- **Integrated Loudness:** `-14.1 LUFS`
- **True Peak:** `<= -2.2 dBFS`
- **Loudness Range (LRA):** `1.5–3.2 LU`
