import json, sys
from collections import Counter, defaultdict
P = sys.argv[1]
def L(n): return [json.loads(l) for l in open(f"{P}/data/{n}.jsonl")]
S, C, X, R, W, F, RW, SM, SC = (L(n) for n in "series components extids relations woe franchises rwids source_map scopes".split())
out = []
def say(k, v): out.append(f"{k}: {v}")
sid = {s["id"]: s for s in S}
# I21 double-claimed anilist ids
claim = defaultdict(set)
for s in S:
    if s["anilist_id"] is not None: claim[s["anilist_id"]].add(s["id"])
for c in C:
    if c["anilist_id"] is not None: claim[c["anilist_id"]].add(c["series_id"])
dbl = {k: sorted(v) for k, v in claim.items() if len(v) > 1}
say("I21 anilist ids claimed by more than one series", f"{len(dbl)} {list(dbl.items())[:5]}")
# I35 degenerate spans
deg = [c for c in C if c["episode_start"] is not None and c["episode_end"] is not None and c["episode_start"] > c["episode_end"]]
say("I35 components with episode_start > episode_end", f"{len(deg)} {[(c['series_id'],c['anilist_id'],c['episode_start'],c['episode_end']) for c in deg][:5]}")
say("I35 components with null episode_start", sum(1 for c in C if c["episode_start"] is None))
say("component kinds", dict(Counter(c["kind"] for c in C)))
# I2 / I5 registry
per = Counter((x["series_id"], x["source"]) for x in X)
say("I5 (series, source) pairs holding more than one id", sum(1 for v in per.values() if v > 1))
own = defaultdict(set)
for x in X: own[(x["source"], x["external_id"])].add(x["series_id"])
say("I2 (source, external_id) held by more than one series", sum(1 for v in own.values() if len(v) > 1))
say("registry sources", dict(Counter(x["source"] for x in X)))
reg = {(x["series_id"], x["source"], str(x["external_id"])) for x in X}
gapA = [s["id"] for s in S if s["anilist_id"] is not None and (s["id"], "anilist", str(s["anilist_id"])) not in reg]
gapF = [s["id"] for s in S if s["afl_slug"] and (s["id"], "afl", s["afl_slug"]) not in reg]
say("I2 series whose anilist_id is not registered as anilist", f"{len(gapA)} {gapA[:5]}")
say("I2 series whose afl_slug is not registered as afl", f"{len(gapF)} {gapF[:5]}")
# I1
say("I1 series", len(S))
say("I1 series with an afl_slug", sum(1 for s in S if s["afl_slug"]))
say("I1 series whose id differs from its afl_slug", sum(1 for s in S if s["afl_slug"] and s["afl_slug"] != s["id"]))
say("I1 series ids ending -0", [s["id"] for s in S if s["id"].endswith("-0")])
# I43
fids = {f["id"] for f in F}
say("I43 franchises", len(F))
say("I43 series with franchise_id", sum(1 for s in S if s["franchise_id"]))
say("I43 franchise_id not in franchises", [s["id"] for s in S if s["franchise_id"] and s["franchise_id"] not in fids])
inrel = {r["from_series"] for r in R} | {r["to_series"] for r in R}
say("I43 series in a relation with null franchise_id", sum(1 for s in S if s["id"] in inrel and not s["franchise_id"]))
cross = [(r["from_series"], r["to_series"], r["kind"]) for r in R if sid.get(r["from_series"], {}).get("franchise_id") != sid.get(r["to_series"], {}).get("franchise_id")]
say("I43 relations whose two series sit in different franchises (null counted)", f"{len(cross)} {cross[:8]}")
badbase = [f["id"] for f in F if f["base_series_id"] and sid.get(f["base_series_id"], {}).get("franchise_id") != f["id"]]
say("I43 franchises whose base series is not a member", badbase)
# I17
say("I17 relation kinds", dict(Counter(r["kind"] for r in R)))
# I45 / I13(e)
comp_ids = defaultdict(set)
for c in C: comp_ids[c["series_id"]].add(c["anilist_id"])
both = [(w["series_id"], w["anilist_id"], w["position"], w["origin"]) for w in W if w["anilist_id"] is not None and (w["anilist_id"] in comp_ids[w["series_id"]] or w["anilist_id"] == sid.get(w["series_id"], {}).get("anilist_id"))]
say("I13e/I45 ledger rows whose anilist_id is a component or head of the same series", f"{len(both)} {both[:8]}")
say("I45 ledger origins", dict(Counter(w["origin"] for w in W)))
say("I45 ledger standings", dict(Counter(w["standing"] for w in W)))
say("I45 ledger kinds", dict(Counter(w["kind"] for w in W)))
dupw = Counter((w["series_id"], w["anilist_id"]) for w in W if w["anilist_id"] is not None)
say("I46 (series, anilist_id) with more than one ledger row", f"{sum(1 for v in dupw.values() if v > 1)} {[k for k,v in dupw.items() if v>1][:6]}")
# I46 registry
rwown = defaultdict(set)
for r in RW: rwown[(r["source"], str(r["external_id"]))].add(r["anilist_id"])
say("I46 related-work external ids held by more than one anilist_id", sum(1 for v in rwown.values() if len(v) > 1))
say("I46 related_work_external_ids sources", dict(Counter(r["source"] for r in RW)))
say("I46 MAL 59832 registered", [r for r in RW if str(r["external_id"]) == "59832"])
# I40
say("I40 source_relation by source_type", dict(Counter((s["source_relation"], s["source_type"]) for s in S)))
# I11
say("I11 dispositions", dict(Counter(m["disposition"] for m in SM)))
# I36
bym = defaultdict(list)
for s in S:
    if s["manga_anilist_id"]: bym[s["manga_anilist_id"]].append(s["id"])
scoped = {x["series_id"] for x in SC}
shared = {m: v for m, v in bym.items() if len(v) > 1}
uns = {m: v for m, v in shared.items() if not all(i in scoped for i in v)}
say("I36 manga ids shared by more than one series", len(shared))
say("I36 of those with a series lacking a scope row", f"{len(uns)} {list(uns.values())[:8]}")
say("I36 scope rows", len(SC))
print("\n".join(out))
