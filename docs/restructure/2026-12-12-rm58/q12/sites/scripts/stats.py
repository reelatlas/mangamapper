import json,sys,collections,re
P=sys.argv[1]
def rows(t):
  for l in open(f'{P}/data/{t}.jsonl'):
    if l.startswith('{'): yield json.loads(l)
cits=[json.loads(l) for l in open(f'{P}/data/citations.jsonl')]
sites=[json.loads(l) for l in open(f'{P}/sites.jsonl')]
L=[]
st=collections.Counter(c['store'] for c in cits)
L.append('stat citations-extracted '+str(len(cits))+' by store '+', '.join(f'{k} {v}' for k,v in st.most_common()))
L.append(f"stat sites {len(sites)} (registrable domains after folding truncated URLs); cited three times or fewer {sum(1 for s in sites if s['cited']<=3)}")
for s in sites[:12]: L.append(f"stat top {s['site']} cited {s['cited']} in {s['in']} series {s['series']} class {s['class']}" + (f" wikis {s['wikis']}" if 'wikis' in s else ''))
cc=collections.Counter(); cs=collections.Counter()
for s in sites: cc[s['class']]+=s['cited']; cs[s['class']]+=1
L.append('stat class citations '+', '.join(f'{k} {v}' for k,v in cc.most_common()))
L.append('stat class sites '+', '.join(f'{k} {v}' for k,v in cs.most_common()))
ca=list(rows('chapter_anchors')); U=re.compile(r'https?://')
tier=collections.defaultdict(lambda:[0,0])
for r in ca:
  t=tier[r['source']]; t[1]+=1
  if r['note'] and U.search(r['note']): t[0]+=1
L.append('stat anchors-with-a-url by tier '+', '.join(f'{k} {v[0]} of {v[1]}' for k,v in sorted(tier.items())))
ln=collections.Counter(len(r['note'] or '') for r in ca)
L.append(f"stat anchor-notes exactly 600 characters {ln[600]}; exactly 900 {ln[900]}; longest {max(ln)}")
tr=json.load(open(f'{P}/data/truncated.json'))
L.append(f"stat truncated-urls {len(tr)} ({collections.Counter(t['store'] for t in tr)}); in a note of 600 characters {sum(1 for t in tr if t['note_len']==600)}; no site recoverable {sum(1 for t in tr if t['fold'] is None)}")
vb=list(rows('volume_boundaries'))
L.append(f"stat volume_boundaries {len(vb)} rows; source {dict(collections.Counter(r['source'] for r in vb))}; source_page is a URL {sum(1 for r in vb if r['source_page'] and U.search(r['source_page']))}; source_page null {sum(1 for r in vb if not r['source_page'])}")
ea=list(rows('episode_annotations'))
L.append(f"stat annotations {len(ea)} rows; with a URL in note {sum(1 for r in ea if r['note'] and U.search(r['note']))}; with any citation {len({c['ref'] for c in cits if c['store']=='annotations'})}")
inner=collections.Counter()
for c in cits:
  if c['site']=='archive.org':
    m=re.search(r'web\.archive\.org/web/[^/]+/(?:https?://)?([^/]+)',c['url'] or ''); inner[m.group(1).lower().removeprefix('www.').split(':')[0] if m else '(none)']+=1
L.append('stat archive-inner '+', '.join(f'{k} {v}' for k,v in inner.most_common(8)))
for store in ['anchors','annotations','rulings','verdicts','boundaries']:
  d=sorted(c['date'] for c in cits if c['store']==store and c['date'])
  L.append(f"stat dates {store} first {d[0] if d else None} last {d[-1] if d else None} undated {sum(1 for c in cits if c['store']==store and not c['date'])}")
fw=[s for s in sites if s['site']=='fandom.com'][0]
L.append(f"stat fandom facts {fw['facts']}")
wp=[s for s in sites if s['site']=='wikipedia.org'][0]
L.append(f"stat wikipedia facts {wp['facts']}")
lang=collections.Counter(c['host'].split('.')[0] for c in cits if c['site']=='wikipedia.org' and c['host'])
L.append('stat wikipedia hosts '+', '.join(f'{k} {v}' for k,v in lang.most_common(8)))
open(f'{P}/data/stats.txt','w').write('\n'.join(L)+'\n'); print('\n'.join(L))
