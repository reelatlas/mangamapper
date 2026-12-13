"""Pick stored examples for the questions. Writes data/examples.txt."""
import json, os
PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(PAD, 'data')
load = lambda n: [json.loads(l) for l in open(os.path.join(D, n + '.jsonl')) if l.startswith('{')]
eps = load('episodes'); anc = load('anchors'); ser = {s['id']: s for s in load('series')}
out = []
h = sorted([a for a in anc if a['continue_kind'] == 'hole'], key=lambda a: (a['series_id'], a['episode']))[:3]
out += ['hole example: %s %s chapter=%s kind=%s source=%s' % (a['series_id'], a['episode'], a['chapter'], a['continue_kind'], a['continue_source']) for a in h]
y = sorted([e for e in eps if e['series_id'] == 'yu-gi-oh-gx' and e['type'] == 'mixed'], key=lambda e: e['number'])[:3]
out += ['original mixed example: %s %s type=%s minted_by=%s source_type=%s' % (e['series_id'], e['number'], e['type'], e['minted_by'], ser[e['series_id']]['source_type']) for e in y]
st = sorted([e for e in eps if ser[e['series_id']]['visibility'] == 'staged'], key=lambda e: (e['series_id'], e['number']))[:2]
out += ['staged example: %s %s type=%s minted_by=%s' % (e['series_id'], e['number'], e['type'], e['minted_by']) for e in st]
t = [s for s in ser.values() if s['id'] == 'saga-of-tanya-the-evil'][0]
out.append('tanya: source_type=%s manga_status=%s source_origin_country=%s' % (t['source_type'], t['manga_status'], t['source_origin_country']))
tl = [a for a in anc if a['series_id'] == 'to-love-ru'][:2]
out += ['loose anchor example: %s %s chapter=%s source=%s' % (a['series_id'], a['episode'], a['chapter'], a['source']) for a in tl]
open(os.path.join(D, 'examples.txt'), 'w').write('\n'.join(out) + '\n'); print('\n'.join(out))
