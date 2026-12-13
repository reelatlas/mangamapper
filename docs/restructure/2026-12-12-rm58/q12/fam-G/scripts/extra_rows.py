"""fam-G: two rows appended after make_rows.py (the sibling ceiling and the suppression return)."""
import json, sys
pad = sys.argv[1]
M = '/Users/sean/Projects/mangamapper/scripts/ingest/lib/mu-frontier.ts'
extra = [
    ('applyMuFrontier keeps only pairs below the sibling ceiling, as G33 says.', 123, 'const inScope = inBand.filter((p) => p.chapter < ceiling);', 'read mu-frontier.ts:107-134'),
    ('applyMuFrontier returns suppressed for a listed entry after the delete, as G37 says.', 67, "if (MU_FRONTIER_SUPPRESSED[s.id]) return 'suppressed';", 'read mu-frontier.ts:66-67'),
]
rows = [json.loads(l) for l in open(pad + '/rows.jsonl') if l.strip()]
n = len(rows)
with open(pad + '/rows.jsonl', 'a') as f:
    for i, (c, line, q, chk) in enumerate(extra, 1):
        f.write(json.dumps({'id': f'g-{n + i}', 'q': 12, 'claim': c, 'kind': 'code', 'source': M, 'line': line, 'quote': q,
                            'saved': None, 'date': '2026-12-12', 'level': 'measured', 'check': chk}) + '\n')
print('appended', len(extra), 'from', f'g-{n + 1}')
