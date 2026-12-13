# what the notes say where no site is cited: manual anchors without a URL, research annotations without a citation
import json,sys,collections,re
P=sys.argv[1]
U=re.compile(r'https?://')
def rows(t):
  for l in open(f'{P}/data/{t}.jsonl'):
    if l.startswith('{'): yield json.loads(l)
cited={json.loads(l)['ref'] for l in open(f'{P}/data/citations.jsonl')}
def shape(n):
  n=n or ''
  if not n: return 'empty'
  if re.search(r'batch\s*\d+',n,re.I): return 'names a batch'
  if re.search(r'\bSean\b|ruling|ruled',n): return 'names a ruling'
  if re.search(r'fandom|wiki|AFL|AFG|MAL|anilist',n,re.I): return 'names a site in words'
  return 'other'
L=[]
m=[r for r in rows('chapter_anchors') if r['source']=='manual' and not U.search(r['note'] or '')]
c=collections.Counter(shape(r['note']) for r in m)
L.append(f"uncited manual anchors {len(m)}: "+', '.join(f'{k} {v}' for k,v in c.most_common()))
a=[r for r in rows('episode_annotations') if f"episode_annotations:{r['series_id']}:{r['episode']}" not in cited]
c2=collections.Counter((r['origin'],shape(r['note'])) for r in a)
L.append(f"uncited annotations {len(a)}: "+', '.join(f'{k[0]}/{k[1]} {v}' for k,v in c2.most_common()))
for r in a[:2]+m[:2]: L.append('sample '+(r.get('note') or '')[:160].replace('\n',' '))
open(f'{P}/data/uncited.txt','w').write('\n'.join(L)+'\n'); print('\n'.join(L))
