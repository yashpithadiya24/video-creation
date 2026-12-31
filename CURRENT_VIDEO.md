# CURRENT VIDEO BRIEF (Single Entry File)

> **ANTIGRAVITY START HERE:** Read this file FIRST whenever starting a new video or running `/new-video`.
> For every new episode, only this file is edited. Do NOT put YouTube titles, descriptions, or hashtags in this file (those stay in chat only).

## 1. Episode Metadata
- **Slug (`<name>`):** `gta-maniac-cop-glitch`
- **Style Profile:** `style/STYLE_NEON_DIORAMA.md` *(new isolated Neon Detective Diorama style; do NOT overwrite Minecraft `style/STYLE.md`)*
- **Target Duration:** `38s` (Range: `35–40s`, 4 clips)
- **Format:** `9:16` (`1080x1920`, `30 fps` camera / `12 fps` stepped character & prop motion, HyperFrames `0.9.104` + local Three.js WebGL layer)
- **Color Palette:** Obsidian blueprint table `#0D1117`, warm tungsten spotlight `#FFF1D0`, glowing conspiracy string `#FF2E5B`, police siren cyan `#00E5FF`, Vice City magenta `#FF2E93`, blueprint gold `#F5C428`
- **Voice Engine:** Single-pass `edge-tts` (`en-US-AndrewNeural`, `rate +10%`, `pitch +4Hz`, FFmpeg silence tightening `<= 0.16s` gaps, Word 1 `<= 0.15s`)
- **BGM Plan (3-Act Synth-Crime Groove):**
  - *Act 1 (0:00–0:14):* Slick low-end retro synthwave bassline on Frame 0 (`-19 dB`).
  - *Drop-Out #1 (0:14–0:15.2):* Hard vinyl-stop silence right on *"Then a pathfinding bug snapped."*
  - *Act 2 (0:15.2–0:29):* High-energy chaotic siren-accented chase beat (`-19 dB`).
  - *Act 3 (0:29–0:38):* Iconic Vice-style neon synth swell → hard cut on `"ever hit."`
- **Caption Mode:** `ref_clean_white` (1–3 words, 4% height, 65% Y, zero big headlines)
- **Ending Mode:** `punchline_hard_cut`

## 2. Active Cast & Miniature Props (Glossy 3D Vinyl-Toy Diorama Set — Episode Local)
- `mini_cop_car` — Chunky cel-shaded vinyl-toy black-and-white police cruiser with flashing `#FF2E5B`/`#00E5FF` siren lightbar
- `mini_sports_car` — Glossy neon-magenta `#FF2E93` miniature 90s sports car
- `vinyl_dev` — Stylized vinyl-toy developer figurine (oversized head, `#1A1A1A` ink outline, 2D `CanvasTexture` expressive eyes/eyebrows, coffee mug)
- `blueprint_table` — Dark glowing blueprint grid desk with 3D red thumbtacks and whip-animated glowing red conspiracy strings

## 3. Clean Read-Through Script (For `videos/<name>/script.txt` & Edge TTS)
<!-- Exact spoken text. Numbers spelled out. No brackets, bolding, or stage directions. -->

Watch this police car ram straight through a brick wall just to wreck one driver. Looks broken, right? Because this single glitch accidentally invented Grand Theft Auto. In nineteen ninety-five, it was a boring racing game called Race'n'Chase, and double-tap if you never knew that. Publishers tried to cancel it every week. Then a pathfinding bug snapped. Instead of pulling players over, AI cops tried to drive straight through them at full speed. Testers ditched every mission just to provoke the psycho cops. Instead of patching it, the devs said, "Hey, this is actually pretty cool," rebuilt the whole game around chaos, and created a billion-dollar empire. Comment the funniest glitch you've ever hit.

## 4. Beat-by-Beat Scene Blueprint (4-Step Formula — Cuts Every 1.5–3s)

### CLIP 1 (0:00–0:10) — [1] Stranger Picture + [2] Make People Ask WHY
| Shot | Time | Words Covered | Action & Visual (Neon Detective Diorama — Three.js) | Camera & Lighting | VFX & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 0.0–3.5s | "Watch this police car ram straight through a brick wall just to wreck one driver." | **Stranger Picture (Frame 0, no fade-in):** On a dark spotlight-lit miniature city block, `mini_cop_car` (sirens blazing) rockets straight through a miniature brick wall in 12fps stepped freeze-impact, exploding bricks into mid-air as it T-bones `mini_sports_car`. | Fast `0.35s` whip-zoom at `0.65s` into the flying bricks + `0.35s` impact shake; flashing red/cyan siren reflections on obsidian desk. | Tire screech → massive brick smash *CRASH* + retro synth bass starts. |
| 2 | 3.5–6.5s | "Looks broken, right? Because this single glitch accidentally invented Grand Theft Auto." | Camera pulls back smoothly: a glowing red conspiracy string whips from the wrecked miniature car to a gleaming golden 3D crown/star icon (icon-only, no copyrighted logos) pinned to the blueprint table. | Sweeping 3D crane pull-out revealing the full detective evidence table + halftone comic dot overlay. | Crisp string-whip *ZIP* + metallic pin *THUNK*. |
| 3 | 6.5–10.0s | "In nineteen ninety-five, it was a boring racing game called Race'n'Chase, and double-tap if you never knew that." | Camera glides along the red string to a dull grey miniature oval racetrack where two cars crawl lazily in circles; two glowing neon-pink hearts pop cleanly above the track (subtle native Like cue). | Smooth 30fps glide over the table (`1.00->1.06`) while the sleepy track turns desaturated grey. | Yawning engine puttering + double heart-pop *ding*. |

### CLIP 2 (0:10–0:20) — [3] Keep Something New Happening (Near-Cancellation → The Glitch Snaps)
| Shot | Time | Words Covered | Action & Visual (Neon Detective Diorama — Three.js) | Camera & Lighting | VFX & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 4 | 10.0–13.5s | "Publishers tried to cancel it every week." | A giant heavy red rubber-stamp hammer (bearing a bold red `X` icon, no readable text) slams repeatedly down toward the miniature racetrack as `vinyl_dev` frantically shields it with his arms. | Snappy low-angle cuts locked to 3 rapid stamp slams; dramatic warm spotlight flicker. | Three rhythmic heavy *SLAM-SLAM-SLAM* impacts. |
| 5 | 13.5–16.0s | "Then a pathfinding bug snapped." | Extreme macro zoom into a glowing golden circuit wire running under the blueprint table—a single jagged neon-cyan lightning spark snaps the wire in half, flipping the whole table's lights from gold to raging siren-red. | **BGM cuts dead** on the snap; fast `0.33s` crash-zoom + chromatic glitch flash (HTML overlay). | **Vinyl-stop hard BGM mute** → electric wire *SNAP-BZZZT*! |
| 6 | 16.0–20.0s | "Instead of pulling players over, AI cops tried to drive straight through them at full speed." | Five `mini_cop_car` units suddenly sprout glowing red angry cartoon eyebrows on their windshields and launch simultaneously like heat-seeking missiles straight through traffic toward `mini_sports_car`. | Dynamic low tracking shot racing backward ahead of the charging cop swarm; chaotic red/blue strobe lighting. | Aggressive siren wail + chaotic chase beat slams in! |

### CLIP 3 (0:20–0:30) — [3] Escalating Twist + Quoted Line
| Shot | Time | Words Covered | Action & Visual (Neon Detective Diorama — Three.js) | Camera & Lighting | VFX & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 7 | 20.0–24.0s | "Testers ditched every mission just to provoke the psycho cops." | A glowing green "mission waypoint" pillar gets completely ignored as `mini_sports_car` does screaming donuts around a pile of flying cop cars, launching sparks everywhere. | High-energy 360° spinning orbit around the donut drift; glowing pink tire skid marks. | Tire squeal + cheerful arcade chaos hits. |
| 8 | 24.0–27.5s | "Instead of patching it, the devs said, 'Hey, this is actually pretty cool,'" | `vinyl_dev` lowers a glowing wrench, raises his eyebrows into a cheeky grin, and drops the wrench aside—**mouth animates ONLY on "Hey, this is actually pretty cool."** | Medium close-up at 15° Dutch angle, warm tungsten rim light + subtle halftone dots. | Wrench *clatter* + mischievous synth chime. |
| 9 | 27.5–30.0s | "rebuilt the whole game around chaos," | Camera flips 180° upside down as the boring grey racetrack physically flips over like a trapdoor, revealing a gleaming neon Vice-magenta miniature skyscraper city rising from underneath! | Dramatic 3D table-flip transition bathed in `#FF2E93` magenta and `#00E5FF` cyan bloom. | Heavy mechanical flip *WHOOSH* + synth riser. |

### CLIP 4 (0:30–0:38) — [4] Strong Payoff + Native Comment Trigger
| Shot | Time | Words Covered | Action & Visual (Neon Detective Diorama — Three.js) | Camera & Lighting | VFX & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | 30.0–34.5s | "and created a billion-dollar empire." | Towering stacks of glossy golden vinyl-toy coins and five glowing wanted-stars erupt upward around the neon miniature city as `mini_sports_car` jumps off a ramp in frozen Spider-Verse hero silhouette. | Epic low-angle crane-up (`1.00->1.08`) + golden rim bloom. | Massive bass drop + cascading coin/star chimes. |
| 11 | 34.5–38.0s | "Comment the funniest glitch you've ever hit." | `mini_cop_car` awkwardly lands upside-down on top of a glowing palm tree, wheels still spinning furiously with a tiny sweat drop popping off its roof → instant hard cut to black on `"hit."` | Snappy zoom onto the spinning upside-down wheels; hard cut on final word. | Comic *boing* + single siren *bloop* → hard cut. |

## 5. Claims to Fact-Check (`sources.md`)
1. Grand Theft Auto began development in 1995 at DMA Design (Scotland, later Rockstar North) as a top-down cops-and-robbers racing game originally titled *Race'n'Chase*, which faced repeated cancellation threats during development.
2. According to developer Gary Penn (interviewed by Game Developer / Popular Mechanics), a pathfinding bug made AI police cars hyper-aggressive—trying to drive straight through the player—which playtesters loved so much ("Hey, this is actually pretty cool") that the studio rebuilt the game around evading chaotic cops and launched *Grand Theft Auto* in 1997.
