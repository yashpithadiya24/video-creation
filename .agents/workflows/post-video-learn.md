---
description: Audit a finished video's snapshots and logs, then record concrete quality improvements in LEARNINGS.md.
---

# Workflow: `/post-video-learn`

1. Inspect `videos/<name>/reports/` (`voice.txt`, lint/check logs, loudness report, and rendered PNG snapshots).
2. Audit character accuracy (outline thickness, cel shading, face readability, zero drift), 3D lighting/shadows, camera pacing, safe zones, and `-14.1 LUFS` loudness against `style/tokens.json`.
3. Append a concise row to Section 5 (`Episode Run History`) of `LEARNINGS.md` and promote reusable guardrails into Sections 1–4.
4. If a rig proportion, outline scale, or lighting value should be permanently tuned, propose the exact diff to `style/tokens.json` or `style/characters.json` for user approval.
5. List all modified files and stop.
