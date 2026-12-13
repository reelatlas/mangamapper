"""Print what a checker needs for one or more groups: the ruling's reason, the files it cites, and the stored notes.
Usage: python3 -I case.py <claims.jsonl> <g id> [<g id> ...]"""
import json, sys, glob
claims = {}
for l in open(sys.argv[1]):
    c = json.loads(l); claims[c["g"]] = c
I = "/private/tmp/claude-501/s/222588466362/scratchpad/classify/input"
cases = {}; notes = {}
for f in glob.glob(I + "/cases-*.jsonl"):
    for l in open(f):
        c = json.loads(l); cases[c["case"]] = c
for f in glob.glob(I + "/notes-*.jsonl"):
    for l in open(f):
        r = json.loads(l); notes[(r["series"], float(r["n"]))] = r
for g in sys.argv[2:]:
    c = claims.get(g)
    if not c: print(g, "is not in this claims file"); continue
    k = cases[c["case"]]
    print("=" * 8, g, c["series"], "episodes", c["episodes"], "| case", c["case"], "ruled on", k["ruled_on"])
    pins = {float(e["n"]): e for e in k["episodes"]}
    print("PINNED:", {n: pins[float(n)]["ruled"] for n in c["episodes"]}, "| titles:", {n: pins[float(n)]["title"] for n in c["episodes"][:4]})
    print("REASON:", k["reason"])
    print("CITES:", k["cite"])
    for n in c["episodes"][:6]:
        r = notes.get((c["series"], float(n)))
        if r: print("STORED ON", n, ":", json.dumps({"annotations": r["annotations"], "anchor": r["anchor"]}, ensure_ascii=False)[:1800])
    if len(c["episodes"]) > 6: print("(stored notes shown for the first six episodes; name an episode's group again with note.py for more)")
