"""Copy video timing/words into video/data/ and sync index.html timing attributes."""

from __future__ import annotations

import argparse
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def sync_files(video_dir: Path, data_dir: Path) -> dict:
    (video_dir / "assets").mkdir(parents=True, exist_ok=True)
    (video_dir / "data").mkdir(parents=True, exist_ok=True)

    shared_three = ROOT / "shared" / "three"
    if shared_three.exists():
        three_out = video_dir / "assets" / "three"
        three_out.mkdir(parents=True, exist_ok=True)
        for js_file in shared_three.glob("*.js"):
            shutil.copy2(js_file, three_out / js_file.name)

    shutil.copy2(data_dir / "timing.json", video_dir / "data" / "timing.json")
    shutil.copy2(data_dir / "timing.js", video_dir / "data" / "timing.js")
    shutil.copy2(data_dir / "words.json", video_dir / "data" / "words.json")

    words_text = (video_dir / "data" / "words.json").read_text(encoding="utf-8").strip()
    (video_dir / "data" / "words.js").write_text(
        f"window.WORDS = {words_text};\n",
        encoding="utf-8",
    )

    timing = json.loads((video_dir / "data" / "timing.json").read_text(encoding="utf-8"))
    words = json.loads(words_text)
    return {"timing": timing, "words": words}


def _fmt(val: float) -> str:
    return f"{val:.4f}".rstrip("0").rstrip(".") or "0"


def update_index_timings(video_dir: Path, timing: dict, words: list[dict]) -> None:
    index_path = video_dir / "index.html"
    if not index_path.exists():
        return

    html = index_path.read_text(encoding="utf-8")
    total = float(timing["totalDuration"])
    scenes = {s["id"]: s for s in timing["scenes"]}

    # Sync root duration & fps
    html = re.sub(
        r'(<div\s+id="root"[^>]*data-duration=")[^"]*(")',
        rf'\g<1>{_fmt(total)}\g<2>',
        html,
    )
    html = re.sub(
        r'(<div\s+id="root"[^>]*data-fps=")[^"]*(")',
        rf'\g<1>{int(timing.get("fps", 30))}\g<2>',
        html,
    )

    # Sync voiceover, captions & vfx duration
    for clip_id in ("voiceover", "captions", "vfx"):
        html = re.sub(
            rf'(<(?:div|audio)[^>]*id="{clip_id}"[^>]*data-duration=")[^"]*(")',
            rf'\g<1>{_fmt(total)}\g<2>',
            html,
        )

    # Sync all mounted scene hosts
    for sid, sdata in scenes.items():
        html = re.sub(
            rf'(<div[^>]*id="{sid}"[^>]*data-start=")[^"]*("[^>]*data-duration=")[^"]*(")',
            rf'\g<1>{_fmt(float(sdata["start"]))}\g<2>{_fmt(float(sdata["duration"]))}\g<3>',
            html,
        )

    # Sync any word-anchored SFX tags that carry data-word-index="N" (with optional data-word-offset)
    def _replace_word_sfx(match: re.Match[str]) -> str:
        tag = match.group(0)
        idx_m = re.search(r'data-word-index="(\d+)"', tag)
        if not idx_m:
            return tag
        idx = int(idx_m.group(1))
        if idx < 0 or idx >= len(words):
            return tag
        off_m = re.search(r'data-word-offset="(-?[\d.]+)"', tag)
        offset = float(off_m.group(1)) if off_m else 0.0
        t_start = max(0.0, round(float(words[idx]["start"]) + offset, 4))
        return re.sub(r'(data-start=")[^"]*(")', rf'\g<1>{_fmt(t_start)}\g<2>', tag)

    html = re.sub(r'<audio\b[^>]*data-word-index="\d+"[^>]*>', _replace_word_sfx, html)
    index_path.write_text(html, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync timing data into video/ and index.html.")
    parser.add_argument("name", help="Video folder name under videos/")
    args = parser.parse_args()

    project_dir = ROOT / "videos" / args.name
    data_dir = project_dir / "data"
    video_dir = project_dir / "video"

    data = sync_files(video_dir, data_dir)
    update_index_timings(video_dir, data["timing"], data["words"])
    print(f"Synced voice, timing, and words into {video_dir}")


if __name__ == "__main__":
    main()
