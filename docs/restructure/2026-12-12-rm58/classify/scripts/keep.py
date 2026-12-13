"""RM58, the classification pass: copy a wave's keepers from the session's scratchpad into the repo.

Usage: python3 -I keep.py <scratchpad>/classify <transcripts folder> <worker>=<agent id> [...]

For each worker it writes, under docs/restructure/2026-12-12-rm58/classify/<worker>/:
  findings.md   the worker's reply, taken from its transcript by the kit's savereport.py (never typed again)
  its own output files at the top of its folder (.jsonl, .json, .md, .txt) of 250 KB or less
  scripts/      its scripts, the record of how each figure was made
  MANIFEST.tsv  every file left behind (a pull of a whole table, a downloaded page), with its size and sha256
Left behind on purpose: downloads/, text copies of someone else's pages (txt/), and a pull over 250 KB (the
table is the source: tools/q.mjs reads it again). Run again, it writes the same files. Exit 1 if a worker's
folder holds none of rows.jsonl, groups.jsonl and verdicts.jsonl, or its report could not be read."""
import hashlib, os, shutil, subprocess, sys
SAVEREPORT = os.path.expanduser("~/Projects/claude-kit/docs/runs/2026-12-08-r36/savereport.py")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SMALL = 250 * 1024
TOP = (".jsonl", ".json", ".md", ".txt")
def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""): h.update(chunk)
    return h.hexdigest()
def main(pad, transcripts, pairs):
    bad = 0
    for pair in pairs:
        worker, agent = pair.split("=")
        src, dst = os.path.join(pad, worker), os.path.join(HERE, worker)
        if not any(os.path.isfile(os.path.join(src, n)) for n in ("rows.jsonl", "groups.jsonl", "verdicts.jsonl")):
            print(f"{worker}: no rows.jsonl, groups.jsonl or verdicts.jsonl in {src}"); bad += 1; continue
        os.makedirs(dst, exist_ok=True)
        copied, left = 0, []
        for root, dirs, files in os.walk(src):
            rel_root = os.path.relpath(root, src); top = rel_root.split(os.sep)[0]
            for name in sorted(files):
                p = os.path.join(root, name); rel = os.path.normpath(os.path.join(rel_root, name))
                if "__pycache__" in rel or name.endswith(".pyc"): continue
                size = os.path.getsize(p)
                if (rel_root == "." and name.endswith(TOP) and size <= SMALL) or top == "scripts":
                    out = os.path.join(dst, rel); os.makedirs(os.path.dirname(out), exist_ok=True)
                    shutil.copyfile(p, out); copied += 1
                else:
                    left.append((rel, size, sha(p)))
        with open(os.path.join(dst, "MANIFEST.tsv"), "w", encoding="utf-8") as m:
            m.write("left in the scratchpad\tbytes\tsha256\n")
            for rel, size, h in sorted(left): m.write(f"{rel}\t{size}\t{h}\n")
        r = subprocess.run([sys.executable, "-I", SAVEREPORT, os.path.join(transcripts, agent + ".output"), os.path.join(dst, "findings.md")], capture_output=True, text=True)
        ok = r.returncode == 0 and os.path.isfile(os.path.join(dst, "findings.md")) and os.path.getsize(os.path.join(dst, "findings.md")) > 500
        if not ok: bad += 1
        print(f"{worker}: {copied} files copied, {len(left)} left (in MANIFEST.tsv), findings.md {'written' if ok else 'NOT READ: ' + (r.stderr or r.stdout)[:200]}")
    return 1 if bad else 0
if __name__ == "__main__":
    if len(sys.argv) < 4: print(__doc__); sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2], sys.argv[3:]))
