# Counts the vocabularies and shapes in my saved query output (series, external ids, annotations).
import json, collections, re, sys
D = sys.argv[1]
def rows(n): return [json.loads(l) for l in open(f"{D}/{n}") if l.strip()]
S = rows("series.jsonl")
print("series rows", len(S))
for k in ["status","manga_status","source_type","mapping_mode","visibility"]:
    print(k, dict(collections.Counter(r[k] for r in S).most_common()))
hosts = collections.Counter((re.match(r"https?://([^/]+)", r["cover_url"] or "") or [None,None])[1] for r in S)
print("cover_url hosts", dict(hosts))
ids = S[:3]; print("id samples", [(r["id"], r["anilist_id"], r["afl_slug"]) for r in ids])
print("id equals afl_slug", sum(1 for r in S if r["id"] == r["afl_slug"]), "id is digits", sum(1 for r in S if str(r["id"]).isdigit()))
keys = collections.Counter(tuple(sorted(l.keys())) for r in S for l in (r["external_links"] or []))
print("external_links key sets", dict(keys))
types = collections.Counter(l.get("type") for r in S for l in (r["external_links"] or []))
print("external_links types", dict(types))
sites = collections.Counter(l.get("site") for r in S for l in (r["external_links"] or []) if l.get("type") == "STREAMING")
print("streaming sites", len(sites), dict(sites.most_common(12)))
print("synopsis with html tags", sum(1 for r in S if r["synopsis_html"] and re.search(r"<[a-z/]+", r["synopsis_html"])), "of non-null", sum(1 for r in S if r["synopsis_html"]))
print("synopsis with (Source: ", sum(1 for r in S if r["synopsis_html"] and "(Source:" in r["synopsis_html"]))
g = collections.Counter(x for r in S for x in (r["genres"] or [])); print("genres", len(g), dict(g.most_common(25)))
print("popularity null", sum(1 for r in S if r["popularity"] is None))
E = rows("extids.jsonl"); print("external id sources", dict(collections.Counter(r["source"] for r in E)))
A = rows("ann.jsonl"); print("annotation kinds", dict(collections.Counter(r["kind"] for r in A)))
