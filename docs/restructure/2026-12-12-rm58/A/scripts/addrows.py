# appends rows (a JSON array on stdin) to rows.jsonl, filling defaults
import json, sys
out = '/private/tmp/claude-501/s/538199409266/scratchpad/rm58/A/rows.jsonl'
rows = json.load(sys.stdin)
with open(out, 'a') as f:
    for r in rows:
        r.setdefault('q', 1); r.setdefault('date', '2026-12-12')
        r.setdefault('saved', None); r.setdefault('read_by', None)
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(len(rows), 'appended')
