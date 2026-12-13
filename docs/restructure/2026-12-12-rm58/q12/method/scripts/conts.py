# The continue_points of batch 19-24 sampled verdicts: file, episode, kind, first 140 chars of note/why.
import json, sys, re
for p in [l.strip() for l in open(sys.argv[1]) if l.strip()]:
    b = int(re.search(r"batch(\d+)", p).group(1))
    if b < 19: continue
    v = json.load(open(p))
    for c in v.get("continue_points") or []:
        t = str(c.get("note") or c.get("why") or "")[:140].replace("\n", " ")
        print(f"{p.split('research/')[1]} | ep {c.get('episode')} | kind {c.get('kind')} | {t}")
    if re.search(r"anime-only-canon", open(p).read(), re.I): print("ANIME-ONLY-CANON in", p.split('research/')[1])
for p in [l.strip() for l in open(sys.argv[1]) if l.strip()]:
    if re.search(r"anime-only-canon", open(p).read(), re.I):
        v = json.load(open(p))
        for t in v.get("type_corrections") or []:
            if t.get("type") == "anime-only-canon": print("TC anime-only-canon:", p.split('research/')[1], t.get("episodes"))
