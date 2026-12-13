import json, re, sys
P, SRC = sys.argv[1], sys.argv[2]
ids = re.findall(r"^\s*id: '([A-Z]\d+)'", open(SRC).read(), re.M)
R = [json.loads(l) for l in open(f"{P}/rules.jsonl")]
rows = {json.loads(l)["id"] for l in open(f"{P}/rows.jsonl")}
KEYS = ["id", "says", "held_by", "held_by_checked", "verdict", "with", "why", "reaches_reader", "rows"]
HB = {"gate", "audit", "both", "prose", "nothing"}
V = {"sound", "overlaps", "contradicts", "stale", "unheld", "judgment", "unclear"}
bad = []
got = [r["id"] for r in R]
if sorted(got) != sorted(ids): bad.append(f"ids differ: missing {set(ids)-set(got)} extra {set(got)-set(ids)}")
if len(got) != len(set(got)): bad.append("an id twice")
for r in R:
    if list(r) != KEYS: bad.append(f"{r['id']} keys {list(r)}")
    if r["held_by"] not in HB: bad.append(f"{r['id']} held_by {r['held_by']}")
    if r["held_by_checked"] not in (True, False, None): bad.append(f"{r['id']} checked")
    if r["verdict"] not in V: bad.append(f"{r['id']} verdict")
    if r["verdict"] in ("overlaps", "contradicts") and not r["with"]: bad.append(f"{r['id']} with empty")
    for x in r["rows"]:
        if x not in rows: bad.append(f"{r['id']} row {x} missing")
for q in map(json.loads, open(f"{P}/questions.jsonl")):
    for x in q["rows"]:
        if x not in rows: bad.append(f"question {q['rule']} row {x} missing")
print(f"{len(ids)} ids in the family file, {len(got)} in rules.jsonl")
print("\n".join(bad) if bad else "rules ok")
