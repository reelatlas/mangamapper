"""Run the table again on the facts two blind checkers read, and say what moved.

Usage: python3 -I recheck.py <classify folder in the repo>
Reads proof.jsonl (the first run) and check-1/verdicts.jsonl, check-2/verdicts.jsonl (a checker's reading of each
group's facts, in the proposed words, made without the table). Writes proof2.jsonl: every group in force, with the
checker's facts where one read it. Prints, for the groups read: how many facts held, and what the table says of
each before and after; then the tally over all pins in force.
What it does not prove: a group no checker read is as the first run left it."""
import json, sys, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from table import summarize, decide
folder = sys.argv[1]
P = [json.loads(l) for l in open(f"{folder}/proof.jsonl")]
V = {}
for name in ("check-1", "check-2"):
    path = f"{folder}/{name}/verdicts.jsonl"
    if not os.path.isfile(path): print("not there yet:", path); continue
    for l in open(path):
        if l.strip():
            v = json.loads(l); v["by"] = name; V[v["g"]] = v
own = {"outlaw-star"}
def verdict(l, typ, lane):
    if typ is None: return "confirmation only" if l["decider"] == "confirmed_default" else "cannot say: " + lane
    if typ == l["ruled"]: return "agrees"
    if l["ruled"] == "mixed" and len(l["parts"]) == 1: return "the reason names one part of a mixed episode"
    return f"differs: table {typ}, ruled {l['ruled']}"
moved = collections.Counter(); held = collections.Counter(); out = []
for l in P:
    v = V.get(l["g"])
    if v:
        parts = [{k: p.get(k, "unknown") for k in ("what", "from", "here", "role", "story", "how")} | {"quote": p.get("quote", "")} for p in v["parts"]]
        adopted = v.get("adopted", l["adopted"])
        S, O, R, notes = summarize(parts, adopted, l["series"] in own)
        typ, lane, row, why = decide(S, O, R)
        new = dict(l, parts=parts, adopted=adopted, S=S, O=O, R=R, table=typ, lane=lane, row=row, why=why, notes=notes, checked=v["by"], check=v["verdict"], changed=v.get("changed"), hard=v.get("hard"))
        new["verdict"] = verdict(new, typ, lane)
        before = l["verdict"].split(":")[0] if l["verdict"].startswith("differs") else l["verdict"]
        after = new["verdict"].split(":")[0] if new["verdict"].startswith("differs") else new["verdict"]
        moved[(before, after)] += len(l["episodes"]); held[(v["by"], v["verdict"])] += 1
        out.append(new)
    else:
        out.append(dict(l, checked=None))
# the second reading of when a source scene counts, on the same facts
t2 = collections.Counter(); g2 = collections.Counter()
for l in out:
    S, O, R, notes = summarize(l["parts"], l["adopted"], l["series"] in own, rule="story")
    typ, lane, row, why = decide(S, O, R)
    v2 = verdict(l, typ, lane)
    l["story_rule"] = {"S": S, "O": O, "R": R, "table": typ, "lane": lane, "row": row, "verdict": v2}
    k = v2.split(":")[0] if v2.startswith("differs") else v2
    t2[k] += len(l["episodes"]); g2[k] += 1
with open(f"{folder}/proof2.jsonl", "w") as f:
    for l in out: f.write(json.dumps(l, ensure_ascii=False) + "\n")
print("groups a checker read:", len(V), "| the facts:", dict(held))
for (b, a), n in sorted(moved.items(), key=lambda x: -x[1]): print(f"  {n:4d} episodes  {b}  ->  {a}")
t = collections.Counter(); g = collections.Counter()
for l in out:
    k = l["verdict"].split(":")[0] if l["verdict"].startswith("differs") else l["verdict"]
    t[k] += len(l["episodes"]); g[k] += 1
print("all pins in force, after the checkers:")
for k, n in sorted(t.items(), key=lambda x: -x[1]): print(f"  {n:4d} episodes  {g[k]:3d} groups  {k}")
print("the same facts, where a source scene or moment counts only when the story moves in it:")
for k, n in sorted(t2.items(), key=lambda x: -x[1]): print(f"  {n:4d} episodes  {g2[k]:3d} groups  {k}")
import datetime
cut = "2026-09-04"   # the day of T28's sliver clause
for name, test in (("ruled before " + cut, lambda l: l["ruled_on"] < cut), ("ruled on or after it", lambda l: l["ruled_on"] >= cut)):
    a = sum(len(l["episodes"]) for l in out if test(l) and l["verdict"] == "agrees"); d = sum(len(l["episodes"]) for l in out if test(l) and l["verdict"].startswith("differs"))
    print(f"{name}: agrees {a}, differs {d}")
