"""Anchors and continue kinds on the parallel series; staged rows' minters. Writes data/dbs.txt."""
import json, os
from collections import Counter
PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(PAD, 'data')
load = lambda n: [json.loads(l) for l in open(os.path.join(D, n + '.jsonl')) if l.startswith('{')]
anc = load('anchors'); ser = {s['id']: s for s in load('series')}
par = [s for s in ser if ser[s]['source_relation'] == 'parallel']
out = ['anchors on parallel series: %d' % sum(1 for a in anc if a['series_id'] in par),
       'continue kinds on parallel series: %d' % sum(1 for a in anc if a['series_id'] in par and a['continue_kind'])]
open(os.path.join(D, 'dbs.txt'), 'w').write('\n'.join(out) + '\n'); print('\n'.join(out))
