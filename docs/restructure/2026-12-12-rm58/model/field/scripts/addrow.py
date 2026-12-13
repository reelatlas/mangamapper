# usage: python3 -I addrow.py <json object> ... -- appends rows to PAD/rows.jsonl, filling q, kind web, read_by, date
import sys, json
P = "/private/tmp/claude-501/s/012847902297/scratchpad/model/field"
with open(P + "/rows.jsonl", "a") as f:
    for a in sys.argv[1:]:
        r = json.loads(a)
        r.setdefault("q", 12); r.setdefault("kind", "web"); r.setdefault("line", None)
        r.setdefault("read_by", "fetcher"); r.setdefault("date", "2026-12-12"); r.setdefault("level", "asserted")
        if r["saved"] and not r["saved"].startswith("/"): r["saved"] = P + "/downloads/" + r["saved"]
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
