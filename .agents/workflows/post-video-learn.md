---
description: Audit a finished video's snapshots and logs, then record concrete quality improvements in LEARNINGS.md.
---

# Workflow: `/post-video-learn`

1. Inspect `videos/<name>/reports/` (`voice.txt`, lint/check logs, loudness report, and rendered PNG snapshots).
2. Compare the rendered output against `style/tokens.json` (`qaThresholds`, `lighting3D`, `pacing`, `audio`) and `ref-1`/`ref-2`/`ref-3` quality benchmarks.
3. Identify:
   - **1–2 concrete wins** (what looked/sounded indistinguishable from or better than Rick's Clips).
   - **Any visual, timing, rig, or audio defect** caught during `check.sh` and the exact fix that resolved it.
4. Append a new row to Section 5 (`Episode Run History`) of `LEARNINGS.md` and promote any reusable guardrail into Sections 1–4.
5. If a numeric token (e.g., `bloomIntensity`, `defaultRate`, `impactShakeAmplitudePx`, `outlineWidthPx1080p`) should be permanently tuned, propose the exact diff to `style/tokens.json` for user approval.
6. List all modified files and stop.
