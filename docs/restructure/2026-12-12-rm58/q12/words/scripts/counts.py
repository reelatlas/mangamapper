"""Count every value of every classifier column in the saved pulls. Prints lines 'table.column value count'."""
import json, sys, os
from collections import Counter

PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(PAD, 'data')

COLS = {
    'episodes': ['type', 'format', 'minted_by'],
    'anchors': ['source', 'continue_kind', 'continue_source'],
    'annotations': ['kind', 'basis', 'origin'],
    'correspondence': ['alignment', 'origin'],
    'watch': ['kind', 'relation', 'origin', 'standing'],
    'arcs': ['kind', 'origin'],
    'components': ['kind'],
    'relations': ['kind'],
    'series': ['format', 'status', 'source_type', 'manga_status', 'mapping_mode', 'asterisk_review',
               'permanence', 'source_relation', 'visibility', 'origin_country', 'source_origin_country'],
    'vb': ['source'],
    'extids': ['source'],
    'rwext': ['source', 'registered_by'],
}


def load(name):
    with open(os.path.join(D, name + '.jsonl')) as f:
        return [json.loads(l) for l in f if l.strip().startswith('{')]


out = []
for t, cols in COLS.items():
    rows = load(t)
    for c in cols:
        cnt = Counter(r.get(c) for r in rows)
        for v, n in sorted(cnt.items(), key=lambda x: -x[1]):
            out.append(f'{t}.{c} {v} {n}')
with open(os.path.join(D, 'counts.txt'), 'w') as f:
    f.write('\n'.join(out) + '\n')
print('\n'.join(out))
