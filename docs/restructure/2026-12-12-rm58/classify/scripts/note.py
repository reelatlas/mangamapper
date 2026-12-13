"""Print the stored notes on one episode of a slice: its annotations (with notes) and its anchor (with its note).
Usage: python3 -I note.py <notes-x.jsonl> <series> <episode> [<episode> ...]"""
import json, sys
f, series, eps = sys.argv[1], sys.argv[2], {float(x) for x in sys.argv[3:]}
hit = 0
for l in open(f):
    r = json.loads(l)
    if r["series"] == series and float(r["n"]) in eps:
        print(json.dumps(r, ensure_ascii=False, indent=1)); hit += 1
if not hit: print("nothing stored on these episodes beyond the slice's own line")
