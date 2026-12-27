# Expressive Voice Narration & Story-Matched BGM Guide

> **Primary Engine (ElevenLabs Neutral-Engaging Single Take):** Use `POST /v1/text-to-speech/{voice_id}/with-timestamps` (`eleven_v3`, or `eleven_v4` if enabled on your account) with a **single-paragraph** script in `videos/<name>/data/voice_tagged.txt`. Keep narration **neutral, crisp, conversational, and engaging**—reserve inline `[audio tags]` strictly for **1–2 surgical gag/reaction moments** (e.g., panting `"HUSS! HUSS! HUSS!"`). Keep `edge-tts` (`data/voice_beats.json`) strictly as automatic fallback when `ELEVENLABS_API_KEY` is unset.

---

## 1. ElevenLabs Neutral-Engaging Defaults (`scripts/voice.sh`)

1. **Secrets in `.env` (gitignored, never committed):**
   - `ELEVENLABS_API_KEY` — Enables ElevenLabs `/with-timestamps` (if unset, `voice.sh` falls back to `edge-tts`).
   - `ELEVENLABS_VOICE_ID` — Default: `TX3LPaxmHKxFdv7VOQHJ` (Liam, youthful conversational male storyteller).
   - `ELEVENLABS_MODEL_ID` — Default: `eleven_v3` (set `eleven_v4` if enabled on your account).
   - `ELEVENLABS_STABILITY` — Default: **`0.60`** (falls back to discrete `0.5` `"Natural"` preset if a model rejects `0.60`).
   - `ELEVENLABS_SIMILARITY_BOOST` — Default: **`0.75`**.
   - `ELEVENLABS_STYLE` — Default: **`0.15`** (omitted automatically if a model rejects `style`).
   - `ELEVENLABS_SPEED` — Default: **`1.16`** (targets hard **`36–42s`** duration on `~105–130` word Shorts).
2. **Single-Paragraph & Minimal-Tag Rules (`videos/<name>/data/voice_tagged.txt`):**
   - **Collapse line breaks & remove ellipses:** `scripts/voice.py` collapses all `\n` into single spaces and replaces `...` / `…` before sending text to ElevenLabs so the model never inserts 1-second theatrical pauses.
   - **Minimal Tags (max 2–3 surgical tags per video):** Use **zero** emotion tags on normal narration (let punctuation and conversational flow carry the energy). Reserve bracketed tags strictly for special non-verbal gags like `[out of breath, sharp rapid exhales] HUSS! HUSS! HUSS!`.
   - Keep clean tag-stripped text in `videos/<name>/script.txt` and `videos/<name>/data/scenes.json`.
3. **Tag Stripping, Word 1 Trim & Internal Gap Cap:**
   - All bracketed `[...]` tags are stripped from `words.json` and `timing.json` (never appear in on-screen captions), while preserving exact timestamps and normalizing display fixes (`Mo-jang` → `Mojang`).
   - Leading silence is trimmed frame-losslessly so **Word 1 lands at `<= 0.18s`**.
   - **Internal Gap Cap safety net:** If total duration exceeds `43s` OR any internal pause between words exceeds **`0.30s`** (excluding protected `HUSS` panting bursts), `scripts/voice.py` trims excess dead air cleanly down to `~0.22s` and shifts all `words.json` / `timing.json` timestamps identically.
4. **API Credit Usage Tracking:** `reports/voice.txt` records `API input chars`, the `character-cost` response header (if returned), `request-id`, and `GET /v1/user/subscription` delta/remaining quota (if the API key includes `user_read`).
5. **Optional Non-Verbal SFX Replacement (`sfx_huss_pant.mp3`):**
   - `timing.json` exports `sfxSlots` for consecutive `"HUSS! HUSS! HUSS!"` panting bursts (`0.8s`).
   - Use `bash scripts/voice.sh <name> --generate-huss-sfx --replace-huss` to generate `shared/sfx/huss_pant.mp3` via `POST /v1/sound-generation` and splice it over both bursts while keeping `timing.json` synced.

---

## 2. Automatic Fallback: Beat-Segmented `edge-tts` (`data/voice_beats.json`)

When `ELEVENLABS_API_KEY` is unset, `scripts/voice.sh` falls back to `data/voice_beats.json` using the 6-Emotion Prosody Matrix (`en-US-AndrewNeural`):

| Emotion Tag | When to Use | `rate` | `pitch` | `volume` | Pause After (`ms`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `hook_urgent` | Opening 0–3s contradiction or shock hook | `+10%` | `+3Hz` | `+6%` | `90ms` |
| `curious_lean_in` | Open-loop questions & re-hooks | `+4%` | `+2Hz` | `+0%` | `140ms` |
| `deadpan_sarcasm` | Dry comedic setups & absurd facts | `+2%` | `-2Hz` | `+0%` | `160ms` |
| `whisper_twist` | Subtle pivots or closing tease | `-2%` | `-4Hz` | `-4%` | `180ms` |
| `quoted_acting` | Spoken character quotes (mouth animates on screen!) | `+10%` | `+5Hz` | `+8%` | `140ms` |
| `hype_payoff` | Climax reveal, punchline, & final sting | `+12%` | `+4Hz` | `+8%` | `0ms` |

---

## 3. Dynamic 3-Act Story-Matched BGM System

Every video's BGM follows a **3-Act Emotional Curve** synced dynamically to `data/timing.json`:

| Act | Timing | Musical Role | Mix Level Under Voice |
| :--- | :--- | :--- | :--- |
| **Act 1 — Hook & Setup** | `0:00–0:11` | Immediate rhythmic pulse on Frame 0 (zero slow fade-in). | `-19 dB` |
| **Hard Drop-Out(s)** | `1–2× per video` (`0.8s–1.2s`) | **True `-inf dB` hard mute** on key twist & comedic peak (e.g., `"Here's the crazy part"` and 2nd `"HUSS! HUSS! HUSS!"`). | `-inf dB` |
| **Act 2 — Slow Reveal** | `0:12–0:29` | Bouncy comedic bassline & light percussion groove. | `-20 dB` |
| **Act 3 — Climax & Sting** | `0:30–0:41` | Cheeky phonk-lite / triumphant swell → **hard cutoff** on final word (`"spawning."`). | `-17 dB` → instant cut |

### Final Audio Mastering Target (`scripts/render.sh`)
- FFmpeg `loudnorm=I=-14.1:TP=-2.5:LRA=2.5` (targeting **`-14.1 LUFS` integrated** and strictly **`<= -2.2 dBFS` true peak** post-AAC, `1.5–3.2 LU` LRA).
