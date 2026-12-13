"""RM58: copy a wave's keepers from the session's scratchpad into the repo, so the pass survives the session.

Usage: python3 -I keep.py <scratchpad>/rm58 <letter> [<letter> ...]

For each letter it writes, under docs/restructure/2026-12-12-rm58/<letter>/:
  findings.md     the worker's reply, taken from its transcript by the kit's savereport.py (never typed again)
  *.jsonl, *.json, *.md   the worker's own output files, as written
  scripts/        the worker's scripts, the record of how each figure was made
  data/           saved query output of 60 KB or less (the summaries a figure is quoted from)
  MANIFEST.tsv    every file left behind (a larger pull of a table, a downloaded page), with its size and sha256

Left behind on purpose: downloads/ and any plain-text copy of a page (someone else's pages), and a pull of a
table over 60 KB (the table is the source: q.mjs reads it again). A `data` row whose `saved` file was left
behind is proven only in the scratchpad; the manifest's hash says which file it was.
The transcript of a letter is read from <scratchpad>/rm58/agents.json. Run again, it writes the same files.
Its last line counts what it copied and what it left, by letter; it ends 1 if a letter has no rows.jsonl.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys

SAVEREPORT = os.path.expanduser("~/Projects/claude-kit/docs/runs/2026-12-08-r36/savereport.py")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SMALL = 60 * 1024
TOP = (".jsonl", ".json", ".md")
# A worker's plain-text copy of someone else's page, kept among its data: left behind like a download.
PAGES = {"L": ("data/lv-", "data/sb-")}


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main(pad, letters):
    with open(os.path.join(pad, "agents.json"), encoding="utf-8") as f:
        agents = json.load(f)
    missing = 0
    for L in letters:
        src = os.path.join(pad, L)
        dst = os.path.join(HERE, L)
        if not os.path.isfile(os.path.join(src, "rows.jsonl")):
            print(f"{L}: no rows.jsonl in {src}")
            missing += 1
            continue
        os.makedirs(dst, exist_ok=True)
        copied, left = 0, []
        for root, dirs, files in os.walk(src):
            rel_root = os.path.relpath(root, src)
            top = rel_root.split(os.sep)[0]
            for name in sorted(files):
                p = os.path.join(root, name)
                rel = os.path.normpath(os.path.join(rel_root, name))
                size = os.path.getsize(p)
                keep = (
                    (rel_root == "." and name.endswith(TOP))
                    or top == "scripts"
                    or (top == "data" and size <= SMALL)
                )
                if "__pycache__" in rel or name.endswith(".pyc"):
                    continue
                if rel.startswith(PAGES.get(L, ())) and PAGES.get(L):
                    keep = False
                if keep:
                    out = os.path.join(dst, rel)
                    os.makedirs(os.path.dirname(out), exist_ok=True)
                    shutil.copyfile(p, out)
                    copied += 1
                else:
                    left.append((rel, size, sha(p)))
        with open(os.path.join(dst, "MANIFEST.tsv"), "w", encoding="utf-8") as m:
            m.write("left in the scratchpad\tbytes\tsha256\n")
            for rel, size, h in sorted(left):
                m.write(f"{rel}\t{size}\t{h}\n")
        transcript = agents["transcripts"].replace("<id>", agents[L])
        r = subprocess.run(
            [sys.executable, "-I", SAVEREPORT, transcript, os.path.join(dst, "findings.md")],
            capture_output=True,
            text=True,
        )
        report = r.stdout.strip().split()[-2] if r.returncode == 0 and r.stdout.strip() else "unread"
        print(f"{L}: {copied} files copied, {len(left)} left (in MANIFEST.tsv), findings.md {report} chars")
    return 1 if missing else 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2:]))
