"""Pick the groups two blind checkers read, and write each a claims file.

Usage: python3 -I pick.py <classify folder in the repo> <scratch classify folder>
check-1: every group in force where the table and my ruling do not agree outright (differs; the reason names one
         part of a mixed episode; no row covers it) and 30 where a needed fact is unsaid (every seventh, in file order).
check-2: 60 groups where they agree: every agreeing mixed group, then canon and filler alternately, spread evenly.
A claims line holds the group's facts in the proposed words and nothing of what the table made of them."""
import json, sys, os
folder, scratch = sys.argv[1], sys.argv[2]
P = [json.loads(l) for l in open(f"{folder}/proof.jsonl")]
def claim(l): return {"g": l["g"], "case": l["case"], "series": l["series"], "episodes": l["episodes"], "adopted": l["adopted"],
                      "parts": [{k: p[k] for k in ("what", "from", "here", "role", "story", "how")} for p in l["parts"]]}
odd = [l for l in P if l["verdict"].startswith(("differs", "the reason names", "cannot say: no_rule"))]
miss = [l for l in P if l["verdict"].startswith("cannot say: fact")]
miss = miss[::max(1, len(miss) // 30)][:30]
agree = [l for l in P if l["verdict"] == "agrees"]
mixed = [l for l in agree if l["ruled"] == "mixed"]
rest = [l for l in agree if l["ruled"] != "mixed"]
need = 60 - len(mixed); rest = rest[::max(1, len(rest) // need)][:need]
for name, rows in (("check-1", odd + miss), ("check-2", mixed + rest)):
    os.makedirs(f"{scratch}/{name}", exist_ok=True)
    with open(f"{scratch}/{name}/claims.jsonl", "w") as f:
        for l in rows: f.write(json.dumps(claim(l), ensure_ascii=False) + "\n")
    print(name, len(rows), "groups", sum(len(l["episodes"]) for l in rows), "episodes")
print("check-1 holds", len(odd), "that do not agree outright and", len(miss), "with a fact unsaid; check-2 holds", len(mixed), "agreeing mixed and", len(rest), "others")
