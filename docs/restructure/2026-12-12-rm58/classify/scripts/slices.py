"""Cut the typing rulings into three slices, a series kept whole, each case carrying what is stored on its episodes.
Usage: python3 -I slices.py <input dir>   writes cases-a.jsonl, cases-b.jsonl, cases-c.jsonl there."""
import json, sys, collections
d = sys.argv[1]
J = lambda f: [json.loads(l) for l in open(f"{d}/{f}") if l.strip()]
E = J("entries.jsonl")
ep = {(r["series_id"], float(r["number"])): r for r in J("episodes.jsonl")}
ann = collections.defaultdict(list)
for r in J("annotations.jsonl"): ann[(r["series_id"], float(r["episode"]))].append({k: r[k] for k in ("kind", "basis", "origin", "chapters", "note")})
anc = {(r["series_id"], float(r["episode"])): {k: r[k] for k in ("source", "chapter", "start_chapter", "chapters_adapted", "continue_kind", "note")} for r in J("anchors.jsonl")}
ser = {r["id"]: r for r in J("series.jsonl")}
by = collections.OrderedDict()
for e in E: by.setdefault(e["series"], []).append(e)
weight = lambda s: sum(len(e["reason"]) + 40 * len(e["episodes"]) for e in by[s])
order = sorted(by, key=weight, reverse=True)
bins = {"a": [], "b": [], "c": []}; load = {"a": 0, "b": 0, "c": 0}
for s in order:
    k = min(load, key=load.get); bins[k].append(s); load[k] += weight(s)
for k, names in bins.items():
    n = 0
    with open(f"{d}/cases-{k}.jsonl", "w") as f, open(f"{d}/notes-{k}.jsonl", "w") as notes:
        for s in sorted(names):
            for e in by[s]:
                eps = []
                for num, ruled in e["episodes"]:
                    key = (s, float(num)); row = ep.get(key)
                    a = anc.get(key)
                    eps.append({"n": num, "ruled": ruled, "stored_type": row and row["type"], "title": row and row["title"],
                                "annotations": [{"kind": x["kind"], "basis": x["basis"], "chapters": x["chapters"]} for x in ann.get(key, [])],
                                "anchor": a and {"source": a["source"], "end": a["chapter"], "start": a["start_chapter"], "chapters_adapted": a["chapters_adapted"]}})
                    if ann.get(key) or a:
                        notes.write(json.dumps({"series": s, "n": num, "annotations": ann.get(key, []), "anchor": a}, ensure_ascii=False) + "\n")
                    n += 1
                sr = ser.get(s, {})
                f.write(json.dumps({"case": e["case"], "series": s, "series_source_type": sr.get("source_type"), "series_source_relation": sr.get("source_relation"),
                                    "series_mapping_mode": sr.get("mapping_mode"), "rule": e["rule"], "ruled_on": e["ruled_on"], "reason": e["reason"], "cite": e["cite"], "episodes": eps}, ensure_ascii=False) + "\n")
    print(k, len(names), "series", sum(len(by[s]) for s in names), "cases", n, "episode pins", load[k])
