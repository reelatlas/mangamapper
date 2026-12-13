import json, sys
from collections import Counter
P = sys.argv[1]
S = [json.loads(l) for l in open(f"{P}/data/series.jsonl")]
A = {r["anilist_id"]: r["title"] for r in map(json.loads, open(f"{P}/data/al_titles.jsonl"))}
c = Counter(); ex = []
for s in S:
    t = A.get(s["anilist_id"])
    if not t: c["no staged title"] += 1; continue
    if s["title"] == t.get("english"): c["title = AniList english"] += 1
    elif s["title"] == t.get("romaji"): c["title = AniList romaji"] += 1
    else:
        c["title = neither"] += 1; ex.append((s["id"], s["title"], t.get("english"), t.get("romaji")))
    if s["title_english"] is not None and s["title_english"] != t.get("english"): c["title_english differs from AniList english"] += 1
for k, v in c.items(): print(f"I7 {k}: {v}")
for e in ex[:12]: print("  I7 neither:", e)
