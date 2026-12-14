import json, sys, collections
sys.path.insert(0, sys.argv[1] + '/scripts')
from afgindex import afg_cells, load
D = sys.argv[1]
cells, m, pages = afg_cells(D)
ca = load(D, 'chapter_anchors')
c = collections.Counter(); bad = []
for r in ca:
    if r['source'] != 'afg': continue
    e = cells.get((r['series_id'], r['episode']))
    if not e: c['no cell'] += 1; bad.append(('nocell', r['series_id'], r['episode'])); continue
    ml = [x for x in e['chapters'] if float(x).is_integer()]
    if not ml: c['no mainline'] += 1; continue
    if int(max(ml)) == r['chapter']: c['end same'] += 1
    else: c['end differs'] += 1; bad.append((r['series_id'], r['episode'], r['chapter'], e['chapters']))
print(c); print(bad[:15])
print('series with afg id', len(m), 'pages missing', [s for s in m.values() if s not in pages][:10])
