# Video Style Guide (from `ref-1`, `ref-2`, `ref-3`)

All three reference videos are 9:16 vertical (`360x640` downloads, `30 fps`, ~60–65s) by the same channel (`Ricks Clips`).
Tags: **`SEEN`** = directly observed in `reports/refs/`; **`GUESS`** = estimated from compressed JPEGs, 3–8 fps spacing, or visual-to-audio matching.

---

## 1. First 2 Seconds (`hook.jpg`, `0.000s`–`1.875s`)

- **What is on screen at `0.000s`:**
  - Full-bleed action scene already moving on frame 0 — **no** fade-in, **no** intro card, **no** big title banner (`SEEN`: `ref-1` `0.000s`, `ref-2` `0.000s`, `ref-3` `0.000s`).
  - Only the main actor + key prop + small white captions are visible (`SEEN`: `ref-1` inventor + dragon jar + frog; `ref-2` red car + driver + teal car; `ref-3` engineer sawing rail + train behind).
- **What moves:**
  - **`ref-1` (`hook.jpg`):** Character squints/blinks (`0.000s`–`0.625s`), then a fast **~0.3s zoom/whip-in** (`0.625s`–`0.875s`) lands on a tight close-up of the bronze ball entering the dragon's mouth (`1.000s`–`1.875s`) with a teeth glint (`1.750s`) (`SEEN`).
  - **`ref-2` (`hook.jpg`):** Cars roll down the highway (`0.000s`–`0.500s`), then a fast **~0.375s whip-zoom** through the driver window (`0.625s`–`1.000s`) lands on the sweating driver gripping a spiked steering wheel (`1.000s`–`1.875s`) (`SEEN`).
  - **`ref-3` (`hook.jpg`):** Steady slow push-in (`0.000s`–`1.875s`) while the engineer saws the rail, sparks fly (`0.625s`–`0.750s`), and locomotive steam shoots up (`1.250s`–`1.375s`) (`SEEN`).
- **Text size in first 2s:**
  - Only small captions (~**3.5%–4.5%** of screen height). Zero big headline text in any of the 3 refs (`SEEN`: `ref-1`, `ref-2`, `ref-3` `hook.jpg`).

---

## 2. Average and Shortest Shot Length (`cuts.txt` + `sheet-*.jpg`)

Note: `cuts.txt` (ffmpeg scene score > `0.3`) only flagged hard high-contrast cuts (`ref-1`: 1 at `3.100s`; `ref-2`: 4 at `27.033s`, `28.000s`, `29.167s`, `32.333s`; `ref-3`: 1 at `44.067s`) because many cuts are cross-dissolves or matched camera moves. Visual shot counts across `sheet-001`..`sheet-007` (`SEEN`):
- **`ref-1` (`64.933s`, ~27 shots):** Average **~2.4s**; shortest **~0.33s–0.7s** (`20.000s` frog reaction cut; `2.333s–2.667s` throne cut; `55.000s–55.333s` rod snap) (`SEEN`).
- **`ref-2` (`60.266s`, ~24 shots):** Average **~2.5s**; shortest **~0.67s–1.0s** (`44.667s–45.000s` seatbelt driver; `27.033s–28.000s` blinds crowd; `43.667s–44.333s` traffic cone hit) (`SEEN`).
- **`ref-3` (`65.258s`, ~16 shots):** Average **~4.1s**; shortest **~0.67s–1.0s** (`36.000s–36.333s` MAY calendar; `64.333s–65.000s` explosion) (`SEEN`).

---

## 3. Captions (`hook.jpg` + `sheet-*.jpg`)

- **Font look:** Bold rounded sans-serif, sentence case (`"He"`, `"put a"`, `"a spike"`, `"every 39"`), solid white `#FFFFFF` with dark outline/drop shadow `#111111` (`SEEN`: all 3 refs, e.g., `ref-1/hook.jpg`, `ref-2/hook.jpg`, `ref-3/hook.jpg`).
- **Height as % of screen:** **~3.5%–4.5%** of frame height (`SEEN`: small centered text across all frames).
- **Position:** Horizontally centered, sitting at **~62%–68% from the top** (about one-third up from the bottom — well above Shorts UI) (`SEEN`: `ref-1` `0.000s`, `ref-2` `1.000s`, `ref-3` `0.500s`).
- **Words at once:** **1–3 words** (mostly 1–2 short words per beat) (`SEEN`: e.g., `ref-1` `"He"` / `"put a"` / `"bronze"`, `ref-2` `"car had"` / `"a spike"`, `ref-3` `"He sawed"` / `"railroad"`).
- **Highlight color:** **None** — all words stay plain white (`SEEN`: every sheet in `ref-1`, `ref-2`, `ref-3`).
- **Entry motion:** Clean swap from frame to frame inside `8 fps` (`0.125s`) steps (`SEEN`: `ref-1/hook.jpg` `0.250s` -> `0.375s`); whether there is a tiny sub-125ms pop/scale curve is **`GUESS`**.

---

## 4. Camera: Zooms, Pans, Shakes (`sheet-*.jpg`)

- **Continuous drift / push / orbit:** Almost every shot keeps moving slowly (`100% -> ~106%` push, pan, or orbit) so the frame never feels frozen (`SEEN`: `ref-1` jar orbit `08.000s–13.333s`; `ref-2` city sweep `02.667s–06.667s`; `ref-3` canyon crane pan `03.667s–08.667s`).
- **Fast zooms / whip-pans:** **~0.25s–0.40s** quick zooms/whips happen roughly every **3–6 seconds** (`SEEN`: `ref-1` `0.625s–0.875s`, `59.667s–61.333s`; `ref-2` `0.625s–1.000s`, `20.333s`, `29.333s`, `54.000s–55.000s`; `ref-3` `09.000s–11.000s`, `50.333s–53.667s`).
- **Shakes:** Short impact/panic shakes (~0.3s–1.0s) with speed-lines or tremor on high-tension beats (`SEEN`: `ref-1` `04.667s–05.000s` panic, `47.000s–48.333s` rubble, `61.667s–64.667s` quake; `ref-2` `03.667s` & `48.333s` crashes; `ref-3` `61.667s–64.333s` buckling bridge).

---

## 5. Transitions (`cuts.txt` + `sheet-*.jpg`)

Three transition types are used:
1. **Cross-dissolve (`~0.33s–0.50s`):** Smooth blend between scenes (`SEEN`: `ref-1` `20.333s`, `24.000s`, `33.000s`, `46.000s`; `ref-2` `12.667s`, `18.333s`, `25.667s`, `40.333s`, `50.667s`; `ref-3` `36.000s`, `48.000s`, `54.333s`, `59.333s`).
2. **Hard cut:** Instant snap on reaction beats or sharp location changes (`SEEN`: `ref-1` `03.100s`, `22.667s`, `27.000s`, `55.667s`; `ref-2` `27.033s`, `28.000s`, `29.167s`, `32.333s`; `ref-3` `11.667s`, `13.667s`, `44.067s`).
3. **Motion-blurred whip-pan / fast zoom cut:** (`SEEN`: `ref-1` `05.333s`, `07.333s`; `ref-2` `00.750s`, `54.333s`; `ref-3` `09.667s`, `44.333s`).

---

## 6. Layout and Safe Areas (`hook.jpg` + `sheet-*.jpg`)

- **Full-bleed 9:16:** Edge-to-edge scenes with zero letterbox bars or split boxes (`SEEN`: all 3 refs).
- **Subject zone:** Main character/prop sits in the center **20%–70%** vertical band (`SEEN`: `ref-1` `03.333s`, `ref-2` `10.000s`, `ref-3` `14.000s`).
- **Safe margins (`SEEN` across all refs):**
  - Top **~18%**: Sky, ceiling, or upper background (tall props/signs never above ~12%).
  - Bottom **~28%**: Ground, road, dashboard, or floor — no faces or captions placed here.
  - Right **~12%**: Kept clear of main faces/text for Shorts action buttons.

---

## 7. Colors (Hex) and Backgrounds (`hook.jpg` + `sheet-*.jpg`)

- **Background style:** Full-bleed atmospheric 3D environments (warm sunlight or moody night blue) behind crisp 2D black-outlined white-head characters (`SEEN`: all 3 refs).
- **Sampled reference colors** (visually sampled from JPEGs -> **`GUESS`**):
  - **Shared characters & text:** White face `#F5F5F5`, dark outline `#1A1A1A`, caption white `#FFFFFF`, caption shadow `#111111`.
  - **`ref-1` (Palace / Night):** Bronze/gold `#D4A843`, royal crimson `#8B2328`, jar grey `#8C8F94`, royal navy `#1F3566`, sunset orange `#E07B4F`, night blue `#243B6B`.
  - **`ref-2` (City):** Sky blue `#6495D6`, asphalt `#5A5D66`, brick red `#A63A32`, teal building `#189A82`, taxi/vest yellow `#F5C428`, night navy `#1E2547`.
  - **`ref-3` (Red Canyon):** Canyon red `#C94A29`, desert gold `#E8A84C`, shadow blue `#2B3B75`, vest teal `#289682`, angry purple `#6D2B8C` (`17.333s`), hot rail pink `#FF5EA8` (`51.333s`).
- **Draft palette for our Chessboard Office (`data/brief.md`):**
  - Fixed from `data/brief.md`: Stamp red `#E10600` (`SEEN` in `data/brief.md`).
  - Proposed (`GUESS` / needs your pick): Light board `#EAE2D3`, dark board `#2A313D`, dark room `#161B24`, desk wood `#8C6239`, boss slate `#3B4252`, robot grey `#8A929E`, speaker gold `#D4A843`, active arrow teal `#189A82`.

---

## 8. Sound Effects and When They Hit (`notes.md` + `loudness.txt` + `sheet-*.jpg`)

- **Loudness target (`SEEN` in `loudness.txt`):** Integrated **`-14.1 LUFS`**, True Peak **`-2.2 dBFS`**, LRA **`1.5–3.2 LU`** across all 3 videos.
- **Voice & Music (`SEEN` in `notes.md`):**
  - Energetic, expressive storytelling voiceover throughout.
  - Continuous rhythmic cinematic/adventure/action background music building toward climax.
- **SFX types (`SEEN` in `notes.md`) and hit timing (`GUESS` — `loudness.txt` had no 0.1s timeline rows, so timing is matched to visual actions in `sheet-*.jpg`):**
  - **Whooshes:** On fast whip-zooms and transitions (`ref-1` `0.75s`, `5.33s`; `ref-2` `0.75s`, `54.33s`; `ref-3` `9.00s`).
  - **Clicks / clinks / mechanical sounds:** Bronze ball drop (`ref-1` `1.75s`, `18.67s`, `57.33s`), rail saw sparks & train whistle (`ref-3` `0.625s`, `1.25s`), bolt drill (`ref-2` `20.67s`), counter flips (`ref-2` `37.67s–39.33s`).
  - **Impacts / crashes / booms:** Car crashes & tires (`ref-2` `3.67s`, `16.67s`, `44.00s`, `48.33s`), rubble & earthquake (`ref-1` `47.00s`, `61.67s`), derailment explosion (`ref-3` `64.33s`).
  - **Comedic / dramatic pops:** Boss purple rage (`ref-3` `17.33s`), sunglasses pop (`ref-2` `42.67s`).

---

## 9. How They End and Loop (`sheet-007.jpg` vs `hook.jpg`)

- **`ref-1`:** Ends at `64.667s` on an earthquake crack under the city (`"right underneath them."`). Does **not** loop back to `0.000s` (`SEEN`).
- **`ref-2`:** Ends at `60.000s` on a green car with seat reclined (`"and his seat all the way back."`). Does **not** loop back to `0.000s` (`SEEN`).
- **`ref-3`:** Ends at `65.000s` on a huge mushroom-cloud train explosion (`"it."`). Does **not** loop back to `0.000s` (`SEEN`).
- **Rule note:** All 3 refs end on a punchline/climax, whereas `data/brief.md` requires Scene 7 to loop back into Scene 1 frame 0 (`SEEN`).

---

## What Differs Between Videos (and vs. `data/brief.md`) — Please Pick

1. **First 2s camera move:**
   - **A (`ref-1`, `ref-2`):** Medium-wide at `0.0s`, fast `0.3s–0.375s` zoom-in around `0.6s–1.0s`.
   - **B (`ref-3`):** One steady slow push-in for the whole first 2s.
2. **Average shot/beat pace:**
   - **A (`ref-1`, `ref-2`):** Faster (~2.4s–2.5s per beat).
   - **B (`ref-3`):** Slower, sweeping (~4.1s per beat).
3. **Transitions:**
   - **A (all 3 refs):** Mix of hard cuts, whip-zooms, and `0.4s` cross-dissolves.
   - **B:** Hard cuts + whip-zooms only (no cross-dissolves).
4. **Scene headlines + captions:**
   - Refs have **no** big headline banners, only small white `1–3` word captions (`~4%` height, `65%` down, no highlight color).
   - `data/brief.md` lists big scene titles (`IT TALKS BACK`, `18 ARROWS`, etc.).
   - **Pick:** (A) Big scene headline + small ref-style white captions, (B) Big scene headline + highlighted active word, or (C) Small captions only (no big headlines)?
5. **Music:**
   - Refs all use continuous rhythmic music (`notes.md`), while `data/brief.md` says `"No music unless the style sheet needs it and I say yes."`
   - **Pick:** (A) Keep **no music** (voice + crisp SFX only) or (B) Add background music?
6. **Colors (Chessboard Office palette):**
   - **Pick:** Approve the proposed Chessboard Office palette above (`#EAE2D3`, `#2A313D`, `#161B24`, `#8C6239`, `#3B4252`, `#8A929E`, `#D4A843`, `#189A82`, plus fixed `#E10600` stamp), or tell me what colors to change.
7. **Ending / loop:**
   - **Pick:** (A) Keep `data/brief.md` rule (Scene 7 loops cleanly into Scene 1 Frame 0) or (B) End on a punchline without looping (like the 3 refs).

---

## How Each of Our 7 Scenes (`data/brief.md` + `data/timing.json`) Will Use These Rules

*Total length from `data/timing.json`: `34.008s` at `30 fps` (original Chessboard Office vector art, no Rayman art, no real logos, no real faces).*

1. **Scene 1 — `IT TALKS BACK` (`0.000s–2.931s`, `2.93s`)**
   - **Hook (first 2s):** Action already moving at `0.000s` (arrow keys slamming in, desk speaker popping open). Fast `~0.35s` zoom-in around `0.6s–1.0s` (if Option A) onto the pulsing speaker.
   - **Safe area / Text:** `IT TALKS BACK` (if headlines kept) in upper-mid safe zone (`~22%` from top); `1–3` word white captions (`4%` height) at `65%` from top.
   - **Sound:** Key slam clicks + speaker pop whoosh/chime.

2. **Scene 2 — `18 ARROWS` (`2.931s–10.119s`, `7.19s`)**
   - **Pacing & Camera:** Continuous slow push-in (`100% -> 106%`) across the `7.19s`, broken into ~2–3s visual sub-beats as arrows light one by one and the room dims to `#161B24`.
   - **Transition in:** Hard cut or `0.35s` whip-zoom from Scene 1.
   - **Sound:** Rising rhythmic ticks for lighting arrows + deep room-dim whoosh on `"Suddenly"`.

3. **Scene 3 — `JUST PAWNS?` (`10.119s–16.169s`, `6.05s`)**
   - **Pacing & Camera:** Wide reveal pulling out to show the office floor is a chessboard (`#EAE2D3` / `#2A313D`), then a fast zoom/whip onto the giant boss hand flicking a developer pawn off the board.
   - **Transition in:** `0.4s` cross-dissolve (or hard cut) as the dark room reveals the board.
   - **Sound:** Whoosh on reveal, crisp flick/snap + distant clatter when the pawn flies off.

4. **Scene 4 — `ENTER AI` (`16.169s–22.256s`, `6.09s`)**
   - **Pacing & Camera:** Steady sideways tracking pan matching the conveyor belt of grey robot pawns (`#8A929E`) rolling in, keeping subjects in the center `20%–70%` vertical band.
   - **Transition in:** Hard cut or whip-pan into the conveyor belt.
   - **Sound:** Mechanical belt hum/clicks and metallic step clinks.

5. **Scene 5 — `THEY'RE LEAVING` (`22.256s–28.306s`, `6.05s`)**
   - **Pacing & Camera:** Pawns pack boxes and walk off the board; red `#E10600` `WRONG MOVE` stamp slams onto the screen with a **`0.35s` impact camera shake** (like `ref-1`/`ref-2`/`ref-3` tension impacts).
   - **Transition in:** `0.4s` cross-dissolve from conveyor belt to packing pawns.
   - **Sound:** Cardboard/footstep ticks, then heavy stamp thud/impact on `WRONG MOVE`.

6. **Scene 6 — `PATCH INCOMING?` (`28.306s–30.419s`, `2.11s`)**
   - **Pacing & Camera:** Fast `2.11s` beat (matching shortest/punchy ref beats): boss hand sweeps the empty board with a giant eraser, slow push-in toward the remaining speaker/arrows area.
   - **Transition in:** Hard cut after the `WRONG MOVE` shake.
   - **Sound:** Rubber eraser scrape/whoosh + low tension sting.

7. **Scene 7 — `BRAVE OR WRONG?` (`30.419s–34.008s`, `3.59s`)**
   - **Layout & Loop:** Returns to the exact speaker + arrows framing of Scene 1 (`0.000s`) so the last frame (`34.008s`) aligns seamlessly into Frame 0 (or holds on a punchline beat if you pick non-looping).
   - **Transition in:** `0.4s` cross-dissolve or whip-zoom matching Scene 1's opening.
   - **Sound:** Crisp question chime/pop, resolving cleanly into Scene 1's first beat.
