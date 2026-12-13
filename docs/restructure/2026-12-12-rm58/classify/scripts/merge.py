"""Merge the three cases workers' groups into one file, and mark which pins are in force.

Usage: python3 -I merge.py <classify folder in the repo> <input dir with entries.jsonl>   writes <folder>/cases.jsonl

The rulings file reduces its blocks in order and a later block replaces an earlier one for the same episode
(episode-types.ts, EPISODE_TYPE_OVERRIDES). A group line keeps every episode it names, gains the day of its ruling and the annotation kinds stored on its
episodes in force (read 2026-12-13); `live` lists the episodes
whose pin in force is this case's, and `superseded` the ones a later case replaced (with that case and its type).
Prints the counts; exits 1 if an episode in force is in no group."""
import json, sys, collections
folder, inp = sys.argv[1], sys.argv[2]
E = [json.loads(l) for l in open(f"{inp}/entries.jsonl")]
order = {e["case"]: i for i, e in enumerate(E)}
day = {e["case"]: e["ruled_on"] for e in E}
ann = collections.defaultdict(list)
for l in open(f"{inp}/annotations.jsonl"):
    r = json.loads(l); ann[(r["series_id"], float(r["episode"]))].append(r["kind"] + ("{" + r["basis"] + "}" if r.get("basis") else ""))
win = {}
for e in E:
    for n, t in e["episodes"]: win[(e["series"], float(n))] = (e["case"], t)
out = []; seen = set()
for k in "abc":
    for l in open(f"{folder}/cases-{k}/groups.jsonl"):
        if not l.strip(): continue
        g = json.loads(l); g["slice"] = k; live, sup = [], []
        for n in g["episodes"]:
            c, t = win[(g["series"], float(n))]
            if c == g["case"]: live.append(n); seen.add((g["series"], float(n)))
            else: sup.append({"n": n, "by": c, "now": t})
        g["live"], g["superseded"] = live, sup
        g["ruled_on"] = day[g["case"]]
        g["stored_kinds"] = {str(n): sorted(ann[(g["series"], float(n))]) for n in live if ann.get((g["series"], float(n)))}
        out.append(g)
with open(f"{folder}/cases.jsonl", "w") as f:
    for i, g in enumerate(out, 1):
        g["g"] = f"g{i}"; f.write(json.dumps(g, ensure_ascii=False) + "\n")
left = set(win) - seen
lg = [g for g in out if g["live"]]
print("groups", len(out), "| with a pin in force", len(lg), "| episodes in force", len(seen), "of", len(win), "| superseded pins", sum(len(g["superseded"]) for g in out),
      "| superseded to another type", sum(1 for g in out for s in g["superseded"] if s["now"] != g["ruled"]))
print("in force by type", dict(collections.Counter(t for (_, t) in win.values())))
if left: print("in no group:", sorted(left)[:10]); sys.exit(1)
