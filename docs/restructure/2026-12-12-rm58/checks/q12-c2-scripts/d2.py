import json,sys,collections,re
P,F=sys.argv[1],sys.argv[2]
def L(n): return [json.loads(l) for l in open(f'{P}/data/{n}.jsonl')]
A=L('chapter_anchors');E=L('episodes');N=L('episode_annotations');S=L('series')
ser={s['id']:s for s in S}; typ={(e['series_id'],e['number']):e['type'] for e in E}
byS=collections.defaultdict(list)
for a in A: byS[a['series_id']].append(a)
for v in byS.values(): v.sort(key=lambda a:a['episode'])
# fA-44: anchors on typed non-canon rows
nc=[(a['series_id'],a['episode'],typ[(a['series_id'],a['episode'])],ser[a['series_id']]['mapping_mode'],a['source'],a['chapter']) for a in A if (a['series_id'],a['episode']) in typ and typ[(a['series_id'],a['episode'])] not in ('canon','mixed')]
print('fA-44 anchors on typed noncanon rows',len(nc),nc)
print('anchors with no episode row',sum(1 for a in A if (a['series_id'],a['episode']) not in typ))
# my-dress-up max
md=byS['my-dress-up-darling'];print('mdd max END',max(a['chapter'] for a in md),'last ep',md[-1]['episode'],md[-1]['chapter'])
rk=byS['rurouni-kenshin-2023'];print('rk2023 max END',max(a['chapter'] for a in rk),'eps',len(rk))
# cv-6 with row-less included, non-loose
def inrows(sid,ep): t=typ.get((sid,ep)); return t is None or t in ('canon','mixed')
c_all=0;c_nl=0
for sid,aa in byS.items():
  rows=[a for a in aa if a['chapter'] is not None and inrows(sid,a['episode'])]
  for i,a in enumerate(rows):
    if a['continue_source']=='healer' and a['continue_kind']=='open':
      g=rows[i+1] if i+1<len(rows) else None
      if g and g['start_chapter'] is not None and g['start_chapter']==a['chapter']:
        c_all+=1
        if ser[sid]['mapping_mode']!='loose': c_nl+=1
print('cv-6 healer/open with next row START==END',c_all,'non-loose',c_nl)
print('mapping_mode counts',collections.Counter(s['mapping_mode'] for s in S))
# cv-11 qualified chapter strictly inside START..END
Q=re.compile(r'p\.|pp\.|page|partial|part\b|recap|flashback',re.I)
def segs(r): return [x.strip() for x in re.split(r'[,;](?![^()]*\))',r) if x.strip()]
n11=0
for a in A:
  r=a['chapters_adapted']; s=a['start_chapter']; e=a['chapter']
  if not r or s is None or e is None: continue
  hit=False
  for sg in segs(r):
    m=re.match(r'^(\d+)\s*(.*)$',sg)
    if m and m.group(2) and Q.search(m.group(2)) and s<int(m.group(1))<e: hit=True
  n11+=hit
print('cv-11 my rebuild rows with qualified chapter strictly inside START..END',n11)
# fA-6 afg cases of END<record max
def nums(r):
  r=re.sub(r'\([^)]*\)','',r); out=[]
  for m in re.finditer(r'(?<![\d.])(\d+)(?:\s*-\s*(\d+))?(?![\d.])',r): out.append(int(m.group(2) or m.group(1)))
  return out
rec=[a for a in A if a['chapters_adapted'] and nums(a['chapters_adapted'])]
bl=[a for a in rec if a['chapter'] is not None and a['chapter']<max(nums(a['chapters_adapted']))]
print('fA-6 integer parse: with numbers',len(rec),'below max',len(bl),collections.Counter(a['source'] for a in bl))
for a in bl:
  if a['source']!='manual': print('  afg case',a['series_id'],a['episode'],a['chapter'],repr(a['chapters_adapted'][:80]))
# conan types
print('conan',[(ep,typ.get(('detective-conan',ep))) for ep in (128,1000,1001)])
# cv-35 three numbers: non-loose series with anchors and continue_from_chapter
tot=0;diff=0
for sid,aa in byS.items():
  s=ser[sid]
  if s['mapping_mode']=='loose' or s['continue_from_chapter'] is None: continue
  rows=[a for a in aa if a['chapter'] is not None]
  if not rows: continue
  tot+=1; app=max(a['chapter'] for a in rows)+1; last=rows[-1]; walk=last['continue_chapter'] if last['continue_chapter'] is not None else last['chapter']+1
  if len({app,walk,s['continue_from_chapter']})>1: diff+=1
print('cv-35 series with anchors and continue_from (non-loose)',tot,'three numbers differ',diff)
# suppressed map
t=open(f'{F}/scripts/ingest/lib/rulings/anchor-suppressed.ts').read()
sup=collections.defaultdict(set)
for m in re.finditer(r"seriesId: '([^']+)',\s*ruleId: '(\w+)',\s*value: \[([^\]]*)\]",t):
  for x in m.group(3).split(','):
    if x.strip(): sup[m.group(1)].add(int(x))
rows=[(s,e) for s,v in sup.items() for e in v]
print('suppressed rows',len(rows),'series',len(sup),'d-gray-man' in sup, 'rk2023' ,'rurouni-kenshin-2023' in sup)
inside=0;cm=0
for s,e in rows:
  aa=[a['episode'] for a in byS.get(s,[]) if a['chapter'] is not None]
  if typ.get((s,e)) in ('canon','mixed'): cm+=1
  if aa and min(aa)<e<max(aa) and typ.get((s,e)) in ('canon','mixed'): inside+=1
print('suppressed canon/mixed',cm,'inside frontier (canon/mixed, between first and last anchor)',inside)
print('anchors standing on suppressed rows',[(s,e) for s,e in rows if any(a['episode']==e for a in byS.get(s,[]))])
