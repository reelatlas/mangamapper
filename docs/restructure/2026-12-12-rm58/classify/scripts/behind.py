"""What stands behind every stored episode's type today: one bucket an episode, counted.

Usage: python3 -I behind.py <classify folder in the repo> <input dir with episodes.jsonl and entries.jsonl>
Reads the workers' edges (edges/edges.jsonl), the table's proof (proof.jsonl) and the pins in force.
Writes <folder>/behind.json and prints it. Exits 1 unless the buckets add up to the episodes table."""
import json, sys, collections
folder, inp = sys.argv[1], sys.argv[2]
eps = [json.loads(l) for l in open(f"{inp}/episodes.jsonl")]
E = [json.loads(l) for l in open(f"{inp}/entries.jsonl")]
pin = {}
for e in E:
    for n, t in e["episodes"]: pin[(e["series"], float(n))] = t
verdict = {}
for l in open(f"{folder}/proof.jsonl"):
    r = json.loads(l)
    for n in r["episodes"]: verdict[(r["series"], float(n))] = r["verdict"]
edge = {}
for l in open(f"{folder}/edges/edges.jsonl"):
    r = json.loads(l)
    for n in r["episodes"]: edge[(r["series"], float(n))] = r["kind"]
have = {(e["series_id"], float(e["number"])) for e in eps}
b = collections.Counter(); by_type = collections.defaultdict(collections.Counter)
for e in eps:
    k = (e["series_id"], float(e["number"]))
    if k in pin:
        v = verdict.get(k, "pinned, in no group")
        name = "a ruling of mine: " + ("the table works out the same type" if v == "agrees" else "the table differs" if v.startswith("differs") else
                                        "the reason leaves a needed fact unsaid" if v.startswith("cannot say: fact") or v.startswith("the reason names") else
                                        "a confirmation with no content" if v.startswith("confirmation") else "no row of the table covers it" if "no_rule" in v else v)
    elif k in edge:
        name = "undecided today: " + edge[k]
    else:
        name = "a list's label alone, nothing recorded of what the episode is made of"
    b[name] += 1; by_type[name][e["type"]] += 1
out = {"read": "2026-12-13", "episodes": len(eps), "pins_in_force": len(pin), "pins_with_no_stored_episode": len(set(pin) - have),
       "buckets": [{"what": k, "episodes": v, "by_stored_type": dict(by_type[k])} for k, v in sorted(b.items(), key=lambda x: -x[1])]}
json.dump(out, open(f"{folder}/behind.json", "w"), indent=1, ensure_ascii=False)
for x in out["buckets"]: print(f'{x["episodes"]:6d}  {x["what"]}  {x["by_stored_type"]}')
print("pins with no stored episode:", out["pins_with_no_stored_episode"], "| total", sum(b.values()), "of", len(eps))
sys.exit(0 if sum(b.values()) == len(eps) else 1)
