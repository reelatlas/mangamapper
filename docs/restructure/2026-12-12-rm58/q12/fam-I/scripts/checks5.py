import json, sys
from collections import Counter
P = sys.argv[1]
S = [json.loads(l) for l in open(f"{P}/data/series.jsonl")]
A = {r["anilist_id"]: r["title"] for r in map(json.loads, open(f"{P}/data/al_titles.jsonl"))}
nomanga = [s["id"] for s in S if s["source_type"] in ("manga", "manhwa", "manhua", "webtoon") and s["manga_anilist_id"] is None]
print("I38 manga-family source with null manga_anilist_id:", len(nomanga), nomanga)
print("I38 source_type counts:", dict(Counter(s["source_type"] for s in S)))
rom = [s["id"] for s in S if A.get(s["anilist_id"]) and s["title"] == A[s["anilist_id"]].get("romaji") and A[s["anilist_id"]].get("english")]
print("I7 romaji title although AniList has an english title:", len(rom), rom[:8])
W = [json.loads(l) for l in open(f"{P}/data/woe.jsonl")]
mia = sorted([(w["position"], w["title"], w["kind"], w["standing"], w["origin"], w["display_label"]) for w in W if w["series_id"] == "made-in-abyss"])
print("I45 made-in-abyss ledger rows:", mia)
