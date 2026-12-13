import json, sys
# usage: python3 -I add.py PAD rowsfile.json  (a JSON list of rows; defaults filled)
pad, src = sys.argv[1], sys.argv[2]
rows = json.load(open(src))
with open(pad + "/rows.jsonl", "a") as f:
    for r in rows:
        r.setdefault("q", 12); r.setdefault("date", "2026-12-12")
        r.setdefault("saved", None)
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(len(rows), "added")
