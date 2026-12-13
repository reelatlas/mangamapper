import json,sys,collections,re
P=sys.argv[1]
def L(n): return [json.loads(l) for l in open(f'{P}/data/{n}.jsonl')]
A=L('chapter_anchors');E=L('episodes');N=L('episode_annotations');S=L('series')
print('series keys',sorted(S[0].keys()))
ser={s['id']:s for s in S}
typ={(e['series_id'],e['number']):e for e in E}
ann=collections.defaultdict(list)
for n in N: ann[(n['series_id'],n['episode'])].append(n['kind'])
anc={(a['series_id'],a['episode']):a for a in A}
print('anchors',len(A),'episodes',len(E),'annos',len(N))
def mm(sid): return ser.get(sid,{}).get('mapping_mode')
def show(sid,ep):
  a=anc.get((sid,ep)); e=typ.get((sid,ep))
  print(' ',sid,ep,'type',e and e['type'],'fmt',e and e.get('format'),'mode',mm(sid),'ann',ann.get((sid,ep)),
   'anchor',a and {k:a[k] for k in ('source','start_chapter','chapter','continue_chapter','continue_kind','continue_source','continue_note','chapters_adapted')})
for sid,ep in [('blood-blockade-battlefront',12),('my-dress-up-darling',13),('rurouni-kenshin-2023',34),('inuyasha',170),('mashle-magic-and-muscles',24),('shugo-chara',65),('claymore',26),('fist-of-the-north-star',130),('one-piece',214),('one-piece',216),('one-piece',319),('d-gray-man',66),('the-apothecary-diaries',7),('the-apothecary-diaries',8),('hunter-x-hunter',92),('yowamushi-pedal',3),('neon-genesis-evangelion',25),('neon-genesis-evangelion',26),('to-love-ru',32)]+[('x',i) for i in range(15,20)]:
  show(sid,ep)
# noncanon anchors
nc=[(a['series_id'],a['episode'],typ.get((a['series_id'],a['episode']),{}).get('type'),mm(a['series_id']),a['source']) for a in A if typ.get((a['series_id'],a['episode']),{}).get('type') not in ('canon','mixed')]
print('anchors on non canon/mixed rows',len(nc),nc[:10])
# adopted/side_source annotations with anchors
for n in N:
  if n['kind'] in ('adopted','side_source') and (n['series_id'],n['episode']) in anc:
    print(' anno-anchor',n['series_id'],n['episode'],n['kind'],anc[(n['series_id'],n['episode'])]['source'],anc[(n['series_id'],n['episode'])]['chapter'])
print('annotation kinds',collections.Counter(n['kind'] for n in N))
# END<START
print('END<START',[(a['series_id'],a['episode'],a['start_chapter'],a['chapter'],a['source']) for a in A if a['start_chapter'] is not None and a['chapter'] is not None and a['chapter']<a['start_chapter']])
# records
rec=[a for a in A if a['chapters_adapted']]
print('with record',len(rec),'by source',collections.Counter(a['source'] for a in rec))
def nums(r):
  r=re.sub(r'\([^)]*\)','',r)
  out=[]
  for m in re.finditer(r'(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?',r):
    out.append(float(m.group(2) or m.group(1)))
  return out
below=[a for a in rec if nums(a['chapters_adapted']) and a['chapter'] is not None and a['chapter']<max(nums(a['chapters_adapted']))]
print('END below record max (my parse, parens stripped)',len(below),collections.Counter(a['source'] for a in below))
# continues
cs=[a for a in A if a['continue_chapter'] is not None]
eq=[a for a in cs if a['continue_chapter']==a['chapter']]
print('continue rows',len(cs),'continue==END',len(eq),collections.Counter(f"{a['continue_source']}/{a['continue_kind']}" for a in eq))
print('continue source/kind overall',collections.Counter(f"{a['continue_source']}/{a['continue_kind']}" for a in cs))
print('asterisk_review',collections.Counter(s.get('asterisk_review') for s in S))
x=ser['x'];print('x',{k:x.get(k) for k in ('id','source_type','manga_status','asterisk_review','source_relation','mapping_mode')})
for sid in ('mashle-magic-and-muscles','hunter-x-hunter'):
  aa=[a for a in A if a['series_id']==sid]; mx=max(a['chapter'] for a in aa if a['chapter'] is not None)
  last=max(aa,key=lambda a:a['episode'])
  print(sid,'maxEND',mx,'last ep',last['episode'],last['chapter'],last['continue_chapter'],last['continue_kind'],'series.continue_from_chapter',ser[sid].get('continue_from_chapter'),'status',ser[sid].get('status'))
# healer open with next START==END
byS=collections.defaultdict(list)
for a in A: byS[a['series_id']].append(a)
cnt=0;cnt2=0
for sid,aa in byS.items():
  aa.sort(key=lambda a:a['episode'])
  for i,a in enumerate(aa):
    if a['continue_source']=='healer' and a['continue_kind']=='open' and a['continue_chapter']==a['chapter']:
      cnt2+=1
      nxt=[b for b in aa[i+1:] if typ.get((sid,b['episode']),{}).get('type') in ('canon','mixed')]
      if nxt and nxt[0]['start_chapter'] is not None and nxt[0]['start_chapter']==a['chapter']: cnt+=1
print('healer open continue==END',cnt2,'of which next canon/mixed anchor START==END',cnt)
