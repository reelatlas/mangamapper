import json, sys
from collections import Counter
P = sys.argv[1]
C = [json.loads(l) for l in open(f"{P}/data/components.jsonl")]
ns = [c for c in C if c["episode_start"] is None]
print("I19/N4 null-span components by kind:", dict(Counter(c["kind"] for c in ns)))
ex = [(c["series_id"], c["anilist_id"], c["kind"], c["label"]) for c in ns if c["kind"] != "season"]
print("I19/N4 null-span non-season components:", len(ex), "in", len({e[0] for e in ex}), "series")
for e in ex[:10]: print("  ", e)
