import json, sys
from collections import Counter, defaultdict
P = sys.argv[1]
def L(n): return [json.loads(l) for l in open(f"{P}/data/{n}.jsonl")]
S, C, W, RW = L("series"), L("components"), L("woe"), L("rwids")
sid = {s["id"]: s for s in S}
owner = {}
ncomp = Counter(c["series_id"] for c in C)
for s in S:
    if s["anilist_id"] is not None: owner[s["anilist_id"]] = s["id"]
for c in C:
    if c["anilist_id"] is not None: owner[c["anilist_id"]] = c["series_id"]
x = [(w["series_id"], w["anilist_id"], w["kind"], owner[w["anilist_id"]], ncomp[owner[w["anilist_id"]]], sid[owner[w["anilist_id"]]]["format"]) for w in W if w["anilist_id"] in owner and owner[w["anilist_id"]] != w["series_id"]]
print("I13 skip-split: ledger rows naming a work another series owns:", len(x))
bad = [r for r in x if r[4] > 1 or (r[5] or "").lower() not in ("movie", "ova", "special")]
print("I13 skip-split: of those, owner multi-component or not extras-shaped:", len(bad))
for r in x: print("  ", r)
rwa = Counter(r["anilist_id"] for r in RW if r["source"] == "anilist")
print("I46 registry anilist rows whose external_id differs from anilist_id:", sum(1 for r in RW if r["source"] == "anilist" and str(r["external_id"]) != str(r["anilist_id"])))
print("I46 registry anilist ids with more than one anilist row:", sum(1 for v in rwa.values() if v > 1))
wids = {w["anilist_id"] for w in W if w["anilist_id"] is not None}
print("I46 distinct anilist ids in the ledger:", len(wids), "registered:", len(wids & set(rwa)), "registry ids not in ledger:", len(set(rwa) - wids))
