# Video Process (same for every video)

PROCESS.md = steps and folders. style/STYLE.md = look and sound.
Never copy colors, fonts or motion values into this file or into shared scripts. Read them from STYLE.md each time.

## Fixed tools
- HyperFrames 0.9.104 (local only, no paid or cloud features), Edge TTS 7.2.8, FFmpeg.
- Laptop: write files and use Git only. Codespaces: install, voice, check, render.
- Read docs/hyperframes-skills before writing video code.

## Folders
- style/STYLE.md, scripts/, shared/fonts/, shared/official/ (art I add)
- videos/<name>/script.txt, brief.md, sources.md, style-used.md
- videos/<name>/data/ (scenes.json, words.json, timing.json, timing.js)
- videos/<name>/video/ (HyperFrames project, with its own copy of assets)
- videos/<name>/reports/ and renders/

## Shared scripts (create once, take <name> as input)
- setup.sh: npm install, copy HyperFrames skills and docs into docs/.
- voice.sh <name>: .venv, edge-tts, voice en-US-AndrewNeural, rate +0% (my message can change these),
  boundary="WordBoundary". Reads script.txt and data/scenes.json. Writes video/assets/voice.mp3,
  words.json, timing.json, timing.js and reports/voice.txt (length, words per second per line).
  First word within 0.25s. If silence is trimmed, shift all times.
- check.sh <name>: make sound effects, install browser and FFmpeg if missing, hyperframes lint,
  check --safe-zone shorts --no-browser-gpu, snapshots (frame 0, start and middle of each scene,
  key moment, last frame), 3 second draft test. Save logs in reports/.
- render.sh <name>: render --fps 30 --quality high --workers 1 to renders/final.mp4, then ffprobe report.
- sync.sh "message": git add -A, commit, pull --rebase, push.
- .gitignore: node_modules/, .venv/, renders/, refs/, .hyperframes/

## Steps for a new script. Stop where it says STOP.
1. **Intake.** Make videos/<name>/. Save my script exactly in script.txt. Copy STYLE.md to style-used.md.
2. **Facts.** Check each claim. Write claim, link and date in sources.md. Mark unproven claims.
   Never change my script without asking.
3. **Plan.** Write brief.md: story world, 5 to 8 scenes (words covered, picture, motion, sound, source)
   and official art needed. Write scenes.json. Ask me at most 3 questions. STOP for "Approved".
4. **Voice.** Create voice locally and tell me to listen. I listen. STOP for "Voice OK".
5. **Build.** Make art and sounds, then the first scene and the key scene. STOP for "Go".
   Then build the rest. All times come from data files.
6. **Check.** Tell me to run check.sh. Open every frame and log. List problems, fix, repeat.
7. **Render.** Tell me to run render.sh. Give me a final checklist. Write no description until I ask.

## Rules
- My latest message wins over STYLE.md for the look. STYLE.md wins over brief.md.
- Ask before any choice that is not written. Never claim something works without a log or frame.
- A STYLE.md change applies to new videos. Change an old video only if I ask.
- "Continue" means: read the files and reports, tell me the current step and do the next one.
