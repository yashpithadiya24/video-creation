"""Copy root voice/timing artifacts into video/ and sync HTML timing attributes."""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEO = ROOT / "video"


def sync_files() -> dict:
    (VIDEO / "assets").mkdir(parents=True, exist_ok=True)
    (VIDEO / "data").mkdir(parents=True, exist_ok=True)

    shutil.copy2(ROOT / "assets" / "voice.mp3", VIDEO / "assets" / "voice.mp3")
    shutil.copy2(ROOT / "data" / "timing.json", VIDEO / "data" / "timing.json")
    shutil.copy2(ROOT / "data" / "timing.js", VIDEO / "data" / "timing.js")
    shutil.copy2(ROOT / "data" / "words.json", VIDEO / "data" / "words.json")

    words_text = (VIDEO / "data" / "words.json").read_text(encoding="utf-8").strip()
    (VIDEO / "data" / "words.js").write_text(
        f"window.WORDS = {words_text};\n",
        encoding="utf-8",
    )

    timing = json.loads((VIDEO / "data" / "timing.json").read_text(encoding="utf-8"))
    words = json.loads(words_text)
    return {"timing": timing, "words": words}


def _fmt(val: float) -> str:
    return f"{val:.4f}".rstrip("0").rstrip(".") or "0"


def update_index_timings(timing: dict, words: list[dict]) -> None:
    index_path = VIDEO / "index.html"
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

    # Sync voiceover & captions duration
    for clip_id in ("voiceover", "captions"):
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

    # Sync all word-anchored SFX cues
    sfx_cues = {
        "sfx-s1-keys": float(words[1]["start"]),      # "secret"
        "sfx-s1-speaker": float(words[4]["start"]),   # "Rayman"
        "sfx-s2-tick1": float(words[15]["start"]),    # "Enter"
        "sfx-s2-tick2": float(words[16]["start"]),    # "eighteen"
        "sfx-s2-tick3": float(words[17]["start"]),    # "arrows"
        "sfx-s2-chime": float(words[18]["start"]),    # "Suddenly"
        "sfx-s3-flick": float(words[34]["start"]),    # "throw"
        "sfx-s4-belt1": float(words[45]["start"]),    # "AI"
        "sfx-s4-belt2": float(words[53]["start"]),    # "Meanwhile"
        "sfx-s5-slide": float(words[64]["start"]),           # "the" (voice)
        "sfx-s5-stamp": round(float(words[75]["start"]) + 0.10, 4),  # stamp impact peak on land
        "sfx-s6-wipe": float(words[82]["start"]),            # "patch"
        "sfx-s7-chime": float(words[89]["start"]),    # "brave"
    }
    for sfx_id, t_start in sfx_cues.items():
        html = re.sub(
            rf'(<audio[^>]*id="{sfx_id}"[^>]*data-start=")[^"]*(")',
            rf'\g<1>{_fmt(t_start)}\g<2>',
            html,
        )

    index_path.write_text(html, encoding="utf-8")


def main() -> None:
    data = sync_files()
    update_index_timings(data["timing"], data["words"])
    print("Synced voice, timing, and words into video/")


if __name__ == "__main__":
    main()
