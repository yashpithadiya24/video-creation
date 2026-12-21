---
description: Clean workspace by removing old episode folders under videos/ while keeping all reference and reusable files.
---

# Workflow: `/clean`

1. Before deleting `videos/*`, check if any new reusable 3D/2D engine or character helpers in `videos/*/video/assets/` should be copied to `shared/templates/`.
2. Remove all old episode folders inside `videos/` (`rm -rf videos/*`) and any transient root `.hyperframes/` or `renders/` folders, keeping the `videos/` directory intact.
3. **Never delete** reference or reusable files:
   - `AGENTS.md`, `PROCESS.md`, `CURRENT_VIDEO.md`, `LEARNINGS.md`, `package.json`, `package-lock.json`, `.gitignore`, `.devcontainer/`
   - `.agents/` (rules, skills, workflows)
   - `style/` (`STYLE.md`, `tokens.json`, `characters.json`)
   - `scripts/` (all shared pipeline scripts)
   - `shared/` (`fonts/`, `templates/`, `official/`)
   - `refs/` and `reports/refs/` and `reports/setup.txt`
   - `docs/` (`hyperframes-docs/`, `hyperframes-skills/`)
   - `.tools/`, `.venv/`, `node_modules/`
4. Verify `ls -la videos` is empty and list all changed/removed paths, then stop.
