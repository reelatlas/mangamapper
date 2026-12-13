import json, collections, re, sys
D='/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c3/data/'
def rows(n): return [json.loads(l) for l in open(D+n) if l.strip()]
s=rows('series.jsonl')
print('series', len(s))
print('visibility', collections.Counter(r['visibility'] for r in s))
print('id==afl_slug', sum(1 for r in s if r['afl_slug'] and r['id']==r['afl_slug']), 'id digits', sum(1 for r in s if r['id'].isdigit()))
from urllib.parse import urlparse
print('cover hosts', collections.Counter(urlparse(r['cover_url']).hostname if r['cover_url'] else None for r in s))
print('source_type', collections.Counter(r['source_type'] for r in s))
print('status', collections.Counter(r['status'] for r in s))
staged=[r for r in s if r['visibility']=='staged']; pub=[r for r in s if r['visibility']=='public']
# for each public series, staged rows with greater popularity
hit=[sum(1 for t in staged if (t['popularity'] or 0)>(p['popularity'] or 0)) for p in pub if p['popularity'] is not None]
print('public series with >=1 staged above', sum(1 for h in hit if h>0), 'of', len(hit), 'max staged above', max(hit), 'public with all 34 above', sum(1 for h in hit if h==len(staged)))
print('staged null popularity', sum(1 for t in staged if t['popularity'] is None))
w=rows('woe.jsonl')
print('woe', len(w), 'with display_label', sum(1 for r in w if r.get('display_label') not in (None,'')))
e=rows('extids.jsonl'); print('ext sources', collections.Counter(r['source'] for r in e))
u=rows('uy.jsonl'); print('uy tail', [ (r['synopsis_html'] or '')[-120:] for r in u])
