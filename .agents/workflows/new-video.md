---
description: Start and build a new Rick's Clips x Minecraft Short directly from root CURRENT_VIDEO.md.
---

# Workflow: `/new-video`

1. Read `CURRENT_VIDEO.md`, `LEARNINGS.md`, `style/STYLE.md`, `style/tokens.json`, and `style/characters.json`.
2. Extract `<name>` (slug) from `CURRENT_VIDEO.md`. Create `videos/<name>/` and save the Clean Read-Through verbatim into `videos/<name>/script.txt`. Copy `style/STYLE.md` to `videos/<name>/style-used.md`.
3. Fact-check every item in `CURRENT_VIDEO.md` Section 5 and write verified links/dates into `videos/<name>/sources.md`.
4. Generate `videos/<name>/brief.md` and `videos/<name>/data/scenes.json` (strictly omitting YouTube title, description, and hashtags). Ask at most 3 questions only if blocked, then **STOP for `"Approved"`**.
5. Instruct the user to run `scripts/voice.sh <name>` in GitHub Codespaces. Inspect `reports/voice.txt` (verify `30–45s` duration and first word `<= 0.25s`). **STOP for `"Voice OK"`**.
6. Read `docs/hyperframes-skills`. Build **Clip 1 (Hook)** and the **Climax Shot** using `data/timing.json` and `style/characters.json`. **STOP for `"Go"`**, then build all remaining shots.
7. Instruct the user to run `scripts/check.sh <name>` in Codespaces. Inspect EVERY snapshot and log in `reports/` against `.agents/rules/10-ricks-minecraft-visual-qa.md`, fix all defects, and re-check until clean.
8. Instruct the user to run `scripts/render.sh <name>` in Codespaces. Verify `ffprobe` + loudness (`~-14.1 LUFS`), then trigger `/post-video-learn`.
