# Reference Audio Notes & Minecraft Sound Mapping

Loudness benchmark measured from `ref-1`, `ref-2`, `ref-3`: **`-14.1 LUFS`**, True Peak **`-2.2 dBFS`**, LRA **`1.5–3.2 LU`**.

## Reference Breakdown (`Ricks Clips`)

### `ref-1` (Palace / Earthquake)
- **Voice tone:** Energetic, playful storytelling narration with expressive delivery and slight dramatic emphasis to build curiosity.
- **Music:** Light fantasy/adventure cinematic instrumental with a playful, rhythmic feel that builds tension toward the climax.
- **Sound effects:** Cartoon whooshes, mechanical clinks, bronze ball drops, rubble impacts, and dramatic transition accents.

### `ref-2` (City / Car)
- **Voice tone:** Clear, fast-paced, conversational narration with confident delivery and subtle comedic timing.
- **Music:** Upbeat urban/action instrumental with a steady, driving rhythm that sustains energy.
- **Sound effects:** Ambience, mechanical drills, counter flips, short impact hits, comedic sunglasses pop, and transition whooshes.

### `ref-3` (Red Canyon / Train)
- **Voice tone:** Lively, expressive storytelling with energetic pacing and escalating anticipation.
- **Music:** Driving rhythmic adventure score building continuously into the final explosion.
- **Sound effects:** Steam bursts, metallic saw sparks, construction clangs, rage pop, and cinematic whooshes.

## Our Minecraft Audio Adaptation
- **Voice:** `en-US-AndrewNeural` at `+6%` rate (fast, warm, present-tense storyteller). Trim leading silence so word 1 hits `<= 0.25s`.
- **Music:** Original royalty-free rhythmic chiptune-adventure or playful orchestral-synth bed sitting at `-20 dB` under voice, muting cleanly on comedy freeze-frames.
- **Minecraft + Cartoon Foley:** Pair crisp voxel clicks/block placements/TNT fuse risers with classic cartoon *whoosh*, *boing*, *paint splat*, *sweat-drop pop*, and *record-scratch* accents.
