import json, collections, re
exec(open('/private/tmp/claude-501/s/012739196640/scratchpad/plain/shapes.py').read().split('recs = []')[0])
recs = json.load(open(OUT + 'shapes.json'))
res = collections.Counter(); bad = []
for r in recs:
    if r['wait'] != 'outside_start_end' or r['writer'] != 'afg' or 'below' not in r['shape']: continue
    me = row[(r['series'], r['ep'])]
    allrows = by[r['series']]; i = [k for k, x in enumerate(allrows) if x['episode'] == r['ep']][0]
    prev = allrows[i-1] if i else None   # previous stored row of ANY writer
    chs, _ = parse(me['chapters_adapted']); main = [c for c in chs if c == int(c)]
    pe = prev['chapter'] if prev else 0
    on = [c for c in main if pe <= c <= me['chapter']]
    want = min(on) if on else me['chapter']
    ok = want == me['start_chapter']
    res[(ok, prev['source'] if prev else None, (r['ep'] - prev['episode']) if prev else None)] += 1
    if not ok: bad.append((r['series'], r['ep'], me['chapters_adapted'], me['start_chapter'], me['chapter'], prev and (prev['episode'], prev['chapters_adapted'], prev['start_chapter'], prev['chapter'], prev['source'])))
print(res)
for b in bad[:12]: print(b)
# END check for afg plain lists: END == max integer listed
endc = collections.Counter()
for r in recs:
    if r['writer'] != 'afg': continue
    me = row[(r['series'], r['ep'])]; chs, _ = parse(me['chapters_adapted'])
    endc[max(c for c in chs if c == int(c)) == me['chapter']] += 1
print('afg END == max integer listed:', endc)
