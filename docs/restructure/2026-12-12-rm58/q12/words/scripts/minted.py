"""Episode type by minted_by, and on staged vs public series. Writes data/minted.txt."""
import json, os
from collections import Counter
PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(PAD, 'data')
load = lambda n: [json.loads(l) for l in open(os.path.join(D, n + '.jsonl')) if l.startswith('{')]
eps = load('episodes'); ser = {s['id']: s for s in load('series')}
out = []
out.append('type by minted_by: ' + str(dict(Counter((e['minted_by'], e['type']) for e in eps))))
out.append('type on staged series: ' + str(dict(Counter((e['minted_by'], e['type']) for e in eps if ser[e['series_id']]['visibility'] == 'staged'))))
st = [s for s in ser if ser[s]['visibility'] == 'staged']
out.append('staged series count: %d' % len(st))
out.append('public series whose every row is minted by wiki/anilist/stitch/manual: ' + str(sorted({e['series_id'] for e in eps if ser[e['series_id']]['visibility'] == 'public'} - {e['series_id'] for e in eps if e['minted_by'] in ('afl', 'afg')})[:12]))
pub_nocls = sorted({e['series_id'] for e in eps if ser[e['series_id']]['visibility'] == 'public'} - {e['series_id'] for e in eps if e['minted_by'] in ('afl', 'afg')})
out.append('count of those: %d' % len(pub_nocls))
out.append('types on those: ' + str(dict(Counter(e['type'] for e in eps if e['series_id'] in pub_nocls))))
open(os.path.join(D, 'minted.txt'), 'w').write('\n'.join(out) + '\n')
print('\n'.join(out))
