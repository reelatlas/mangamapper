import json, sys
from collections import Counter, defaultdict
P = sys.argv[1]
def L(n): return [json.loads(l) for l in open(f"{P}/data/{n}.jsonl")]
S, R, W, SC = L("series"), L("relations"), L("woe"), L("scopes")
sid = {s["id"]: s for s in S}
pairs = defaultdict(set)
for r in R: pairs[(r["from_series"], r["to_series"])].add(r["kind"])
pre = [(a, b) for (a, b), k in pairs.items() if "prequel" in k]
mirrored = [(a, b) for (a, b) in pre if "sequel" in pairs.get((b, a), set())]
print("I17 prequel rows:", len(pre), "mirrored by a sequel row the other way:", len(mirrored))
print("I17 prequel rows not mirrored:", [p for p in pre if p not in mirrored][:6])
par = [(a, b) for (a, b), k in pairs.items() if "parent" in k]
print("I17 parent rows sample:", par[:6])
both_dir = [(a, b, sorted(pairs[(a, b)]), sorted(pairs[(b, a)])) for (a, b) in pairs if (b, a) in pairs and a < b]
print("I17 pairs stored in both directions:", len(both_dir), both_dir[:4])
multi = [(k, sorted(v)) for k, v in pairs.items() if len(v) > 1]
print("I17 pairs carrying more than one kind:", len(multi), multi[:4])
# I36 sequel-linked shared manga without scopes
scoped = {x["series_id"] for x in SC}
seqlinked = {frozenset((r["from_series"], r["to_series"])) for r in R if r["kind"] in ("sequel", "prequel")}
bym = defaultdict(list)
for s in S:
    if s["manga_anilist_id"]: bym[s["manga_anilist_id"]].append(s["id"])
hits = []
for m, v in bym.items():
    for i in range(len(v)):
        for j in range(i + 1, len(v)):
            if frozenset((v[i], v[j])) in seqlinked and not (v[i] in scoped and v[j] in scoped):
                hits.append((m, v[i], v[j], v[i] in scoped, v[j] in scoped))
print("I36 sequel-linked pairs on one manga with a side unscoped:", len(hits), hits)
print("I36 scoped series:", sorted(scoped))
# I46 / I45 one anilist work in more than one series' ledger
ws = defaultdict(set)
for w in W:
    if w["anilist_id"] is not None: ws[w["anilist_id"]].add(w["series_id"])
m2 = {k: sorted(v) for k, v in ws.items() if len(v) > 1}
print("I46 anilist ids in more than one series' ledger:", len(m2), list(m2.items())[:6])
print("I45 ledger rows with null kind:", [(w["series_id"], w["position"], w["title"], w["origin"]) for w in W if w["kind"] is None])
print("I45 halo rows with null anilist_id:", sum(1 for w in W if w["origin"] == "halo" and w["anilist_id"] is None))
print("I45 standing by origin:", dict(Counter((w["origin"], w["standing"]) for w in W)))
print("I45 labeled rows (display_label set):", sum(1 for w in W if w["display_label"]))
print("I13b one-row movie-format series:", [s["id"] for s in S if (s["format"] or "").lower() == "movie"])
