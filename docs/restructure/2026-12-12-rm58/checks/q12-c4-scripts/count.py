import json,sys,collections as C
D=sys.argv[1]
def L(t): return [json.loads(l) for l in open(f'{D}/{t}.jsonl')]
S=L('series'); E=L('episodes'); A=L('episode_annotations'); K=L('chapter_anchors'); W=L('watch_order_entries'); R=L('series_relations'); V=L('volume_boundaries'); X=L('episode_correspondence')
print('series keys',list(S[0].keys()))
for col in S[0]:
  vals=C.Counter(str(s[col]) for s in S)
  if len(vals)<=12 and col not in('format','status','season'): print('series.',col,dict(vals))
sm={s['id']:s for s in S}
ety={(e['series_id'],e['number']):e for e in E}
ak=C.defaultdict(list)
for a in A: ak[(a['series_id'],a['episode'])].append(a['kind'])
anc={(k['series_id'],k['episode']):k for k in K}
print('ep keys dup?',len(ety),len(E),'anchor dup?',len(anc),len(K))
# w-22
dv=C.Counter(); dvs=C.defaultdict(set); miss=0
for a in A:
  if a['kind']=='divergence':
    e=ety.get((a['series_id'],a['episode']))
    if not e: miss+=1; continue
    dv[e['type']]+=1; dvs[e['type']].add(a['series_id'])
print('w22 divergence by type',dict(dv),'no-episode',miss)
print('w23 filler div series',len(dvs['filler']),'both canon&filler',len(dvs['filler']&dvs['canon']))
# w-41 filler with anchor
fa=[(k,ety[k]['type'],ak.get(k),anc[k]['source'],anc[k]['chapter']) for k in anc if k in ety and ety[k]['type']=='filler']
print('w41 filler w anchor',len(fa),fa)
print('anchors with no episode',sum(1 for k in anc if k not in ety))
k=('rurouni-kenshin-2023',34); print('w34',ety.get(k,{}).get('type'),ak.get(k),anc.get(k,{}).get('source'),anc.get(k,{}).get('chapter'))
# w-52
c=C.Counter((s['source_type'],s['manga_status']) for s in S); print('w52/15 st x ms',dict(c))
print('w52 none&source!=original',sum(v for (st,ms),v in c.items() if ms=='none' and st!='original'))
t=[s for s in S if 'tanya' in s['id']]; print('w102',[(s['id'],s['source_type'],s['manga_status']) for s in t])
k=anc.get(('a-couple-of-cuckoos',24)); print('w99',k and (k['chapter'],k['continue_kind'],k['continue_source'],k['continue_chapter']))
print('w6 continue_kind',dict(C.Counter(str(k['continue_kind']) for k in K)))
print('w5 anchor source',dict(C.Counter(k['source'] for k in K)))
loose=[s['id'] for s in S if s.get('mapping_mode')=='loose']
print('loose',len(loose))
la=C.Counter(k['series_id'] for k in K if k['series_id'] in loose); print('w60 anchors on loose',sum(la.values()),dict(la))
k=anc.get(('to-love-ru',44)); print('w103',k and (k['chapter'],k['source']))
orig=set(s['id'] for s in S if s['source_type']=='original')
print('w85 types on original',dict(C.Counter(e['type'] for e in E if e['series_id'] in orig)))
mo=C.Counter(e['series_id'] for e in E if e['series_id'] in orig and e['type']=='mixed'); print('w86',len(mo),dict(mo))
e=ety.get(('yu-gi-oh-gx',5)); print('w100',e and (e['type'],e['minted_by']), sm.get('yu-gi-oh-gx',{}).get('source_type'))
st=set(s['id'] for s in S if s.get('visibility')=='staged'); print('w77 staged',len(st),dict(C.Counter((e['minted_by'],e['type']) for e in E if e['series_id'] in st)))
e=ety.get(('attack-on-titan-lost-girls',1)); print('w101',e and (e['type'],e['minted_by']),'staged' if 'attack-on-titan-lost-girls' in st else 'not staged')
rf=[(e['series_id'],e['number'],e['type'],ak.get((e['series_id'],e['number']),[])) for e in E if e['format']=='recap']; print('w27/105',rf)
print('episodes.format',dict(C.Counter(str(e['format']) for e in E)))
rc=[(a['series_id'],a['episode'],ety.get((a['series_id'],a['episode']),{}).get('type')) for a in A if a['kind']=='recap']
print('w97 recap ann by type',dict(C.Counter(x[2] for x in rc)),[x for x in rc if x[2]=='canon'])
print('w29 watch kind',dict(C.Counter(str(w['kind']) for w in W)))
print('w29 recap standing',dict(C.Counter(str(w['standing']) for w in W if w['kind']=='recap')))
print('w9 standing',dict(C.Counter(str(w['standing']) for w in W)))
print('w11 watch relation',dict(C.Counter(str(w['relation']) for w in W)))
print('w11 relations kind',dict(C.Counter(r['kind'] for r in R)))
print('w19 vb source',dict(C.Counter(v['source'] for v in V)))
print('w45 corr series',dict(C.Counter(x['series_id'] for x in X)),'align x type',dict(C.Counter((x['alignment'],ety.get((x['series_id'],x['episode']),{}).get('type')) for x in X)))
print('w46 corr rows w divergence ann',sum(1 for x in X if 'divergence' in ak.get((x['series_id'],x['episode']),[])))
ss=[(k,ety[k]['type']) for k,v in ak.items() if 'side_source' in v and 'adopted' not in v and k in ety and ety[k]['type'] in('canon','mixed')]; print('w36',len(ss),ss)
print('w4 basis',dict(C.Counter(str(a['basis']) for a in A)),'adopted',sum(1 for a in A if a['kind']=='adopted'),'origin',dict(C.Counter(a['origin'] for a in A)))
print('basis on non-adopted',sum(1 for a in A if a['basis'] and a['kind']!='adopted'),'adopted no basis',sum(1 for a in A if a['kind']=='adopted' and not a['basis']))
