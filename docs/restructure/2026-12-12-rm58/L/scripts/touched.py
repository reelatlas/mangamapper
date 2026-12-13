# For each author not "reelatlas": paths touched grouped by first two path parts, and commit counts per group.
import sys, collections
path = sys.argv[1]
cur = None; groups = collections.defaultdict(lambda: collections.defaultdict(set)); last = {}
for line in open(path, encoding="utf-8"):
    line = line.rstrip("\n")
    if line.startswith("@@"):
        h, a, d = line[2:].split("\t"); cur = (h, a, d); continue
    if not line or cur is None: continue
    h, a, d = cur
    if a == "reelatlas": continue
    parts = line.split("/")
    g = "/".join(parts[:2]) if len(parts) > 2 else (parts[0] if len(parts) > 1 else "(root) " + line)
    groups[a][g].add(h)
    if line.startswith("supabase/"):
        last[(a, "/".join(parts[:3]))] = max(last.get((a, "/".join(parts[:3])), ""), d)
for a, gs in groups.items():
    print(f"== author={a}")
    for g, hs in sorted(gs.items(), key=lambda x: -len(x[1])):
        print(f"group={g}\tcommits={len(hs)}")
print("== supabase paths, last date by non-me author")
for (a, p), d in sorted(last.items()):
    print(f"author={a}\tpath={p}\tlast={d}")
