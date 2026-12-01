r"""The transcripts folder as the person's notebook: Tyts's own recordings and anyone else's, in one place.

The library (settings `dataDir`, Documents\Tyts\Transcripts) is the folder: media put in it (another
program's recordings) is transcribed once, dated by the file; a call Tyts records is saved there too,
its sound copied beside a Markdown of the text and the summary, so the folder reads as a notebook
(Obsidian opens it as it is). The transcripts' own folders (<id>/transcript.json, audio.ogg) are the
library's and never imported. Nothing of the person's is ever moved or deleted; a file whose transcript
they delete is not imported again.
"""

from __future__ import annotations

import logging
import os
import re
import shutil
import time
from datetime import datetime
from pathlib import Path

import export
from store import Store

log = logging.getLogger("tyts.calls")

MEDIA = {".mp4", ".mkv", ".webm", ".mov", ".avi", ".m4v", ".mp3", ".m4a", ".wav", ".ogg", ".oga", ".opus", ".flac", ".aac", ".wma"}
SETTLED = 60  # seconds since the file last changed: one still being written waits
SCAN_EVERY = 300
TRANSCRIPT_FOLDER = re.compile(r"\d{4}-\d\d-\d\d_\d{6}-[0-9a-f]{4}")  # store.new_id
UNSAFE = re.compile(r'[<>:"/\\|?*\x00-\x1f]+')


def file_name(stem: str) -> str:
    stem = UNSAFE.sub(" ", stem).strip(" .")
    return re.sub(r"\s+", " ", stem)[:80].rstrip(" .") or "Note"


def frontmatter(fields: dict) -> str:
    lines = ["---"]
    for key, value in fields.items():
        if isinstance(value, list):
            lines.append(f"{key}:")
            lines += [f'  - "{v}"' for v in value]
        else:
            lines.append(f"{key}: {value}")
    return "\n".join(lines + ["---", ""])


def scan(store: Store, submit, now: float | None = None) -> int:
    """Queues every media file of the library folder not transcribed before; how many."""
    base = store.root
    if not base.is_dir():
        return 0
    now = time.time() if now is None else now
    known = store.known_files()
    queued = 0
    for path in sorted(base.rglob("*")):
        parts = path.relative_to(base).parts
        if not path.is_file() or path.suffix.lower() not in MEDIA or any(p.startswith(".") for p in parts):
            continue
        if TRANSCRIPT_FOLDER.fullmatch(parts[0]):
            continue  # a transcript's own folder: its audio.ogg is the library's
        full = os.path.abspath(path)
        if os.path.normcase(full) in known:
            continue
        try:
            stat = path.stat()
        except OSError:
            continue
        if now - stat.st_mtime < SETTLED:
            continue
        job = {"kind": "file", "inputs": [{"path": full, "track": "main", "offset": 0, "temp": False}]}
        submit(store.create(path.stem, "file", "queued", job, created=datetime.fromtimestamp(stat.st_mtime), file=full))
        queued += 1
    if queued:
        log.info("transcripts folder: %d new file(s) queued", queued)
    return queued


def save_call(store: Store, id: str, t: dict) -> str:
    """A call's sound copied into the library folder as `<date> <title>.ogg`, beside the transcripts' folders; its path."""
    created = datetime.fromisoformat(t["created"])
    stem = file_name(f"{created:%Y-%m-%d %H%M} {t.get('title', '')}")
    target = store.root / f"{stem}.ogg"
    n = 2
    while target.exists():
        target = store.root / f"{stem} ({n}).ogg"
        n += 1
    shutil.copyfile(store.folder(id) / t.get("audio", "audio.ogg"), target)
    return str(target)


def write_md(t: dict, file: str, root: Path) -> Path | None:
    """The text and the summary as Markdown beside a recording in the library folder `root`, the same name; its
    own file is written over each time.

    Nothing is written beside a file that lives elsewhere (one dropped or picked from anywhere on the disk), nor
    over a Markdown that is not this recording's (a note of the person's own with the same name): None then."""
    media = Path(file)
    path = media.with_suffix(".md")
    inside = os.path.normcase(os.path.abspath(root)).rstrip(os.sep) + os.sep
    if not os.path.normcase(os.path.abspath(media)).startswith(inside):
        return None
    mark = f'audio: "{media.name}"'
    if path.exists():
        try:
            with path.open("r", encoding="utf-8", errors="replace") as own:
                start = own.read(2048)
        except OSError:
            return None
        if not start.startswith("---") or mark not in start:
            log.info("transcripts folder: a Markdown that is not this recording's is left as it is")
            return None
    head = frontmatter({
        "created": datetime.fromisoformat(t["created"]).isoformat(timespec="minutes"),
        "duration": export.clock(t.get("duration", 0)),
        "source": export.SOURCES.get(t.get("source", ""), t.get("source", "")),
        "participants": export.participants(t),
        "audio": mark.removeprefix("audio: "),
        "tags": ["call"],
    })
    path.write_text(head + "\n" + export.to_md(t) + "\n", "utf-8")
    return path
