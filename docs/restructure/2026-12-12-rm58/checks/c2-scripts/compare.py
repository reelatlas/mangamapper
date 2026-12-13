import json,sys,os,collections
D=sys.argv[1]
def rd(n): return [json.loads(l) for l in open(os.path.join(D,n)) if l.strip()]
S={s['id']:s for s in rd('series.jsonl')}; AFL={r['slug']:r['raw'] for r in rd('afl.jsonl')}; AFG={r['slug']:r['raw'] for r in rd('afg.jsonl')}
MU={r['manga_anilist_id']:r['raw'] for r in rd('mu.jsonl')}; X=rd('extids.jsonl'); A=rd('anchors.jsonl'); V=rd('vb.jsonl'); C=rd('components.jsonl')
reg=collections.defaultdict(lambda: collections.defaultdict(list))
for x in X: reg[x['series_id']][x['source']].append(x['external_id'])
comp=collections.defaultdict(set)
for c in C: comp[c['series_id']].add(c['anilist_id'])
# c-36
cmp=dif=o12=0
for sid,s in S.items():
    if not s['afl_slug'] or s['afl_slug'] not in AFL: continue
    if len(comp[sid])>1: continue
    eps=AFL[s['afl_slug']].get('episodes') or []
    if not eps or s['aired_episodes'] is None: continue
    m=max(e['number'] for e in eps); cmp+=1
    if m!=s['aired_episodes']: dif+=1
    if abs(m-s['aired_episodes'])>12: o12+=1
print('c-36 aired~aflmax single-entry compared',cmp,'differ',dif,'over12',o12)
# c-39 / c-40
def mulatest(m):
    v=MU.get(m,{}).get('latest_chapter'); return v
for fld,thr,tag in [('total_chapters',10,'c-39'),('latest_known_chapters',None,'c-40')]:
    cmp=dif=over=0
    for sid,s in S.items():
        m=s['manga_anilist_id']
        if m is None or m not in MU: continue
        lt=mulatest(m)
        if lt is None or s[fld] is None: continue
        cmp+=1
        if float(lt)!=float(s[fld]): dif+=1
        if thr and abs(float(lt)-float(s[fld]))>thr: over+=1
    print(tag,fld,'~mu latest compared',cmp,'differ',dif,'over',thr,over)
# c-43
vb={(v['manga_anilist_id'],v['volume']):v for v in V}
cmp=dif=0;ex=[]; nostored=0
for sid,r in reg.items():
    for slug in r.get('afg',[]):
        ct=(AFG.get(slug) or {}).get('continua') or {}
        m=S.get(sid,{}).get('manga_anilist_id')
        if not m or ct.get('continueVolume') is None or ct.get('volumeStart') is None or ct.get('volumeEnd') is None: continue
        b=vb.get((m,ct['continueVolume']))
        if not b: nostored+=1; continue
        cmp+=1
        if float(b['chapter_start'])!=float(ct['volumeStart']) or b['chapter_end'] is None or float(b['chapter_end'])!=float(ct['volumeEnd']): dif+=1; ex.append(sid)
print('c-43 continua~stored compared',cmp,'differ',dif,ex[:5],'no stored',nostored)
# c-32 single page: one afl slug + one afg slug, both staged
cmp=dif=strong=0; sc=sd=0
for sid,s in S.items():
    r=reg.get(sid,{}); afl=r.get('afl',[]); afg=r.get('afg',[])
    if len(afl)!=1 or len(afg)!=1 or afl[0] not in AFL or afg[0] not in AFG: continue
    fa={e['number']:e for e in (AFL[afl[0]].get('episodes') or [])}
    rows=0; d=0
    for g in (AFG[afg[0]].get('episodes') or []):
        claims=g['type']!='canon' or len(g.get('chapters') or [])>0
        if not claims or g['number'] not in fa: continue
        rows+=1; t=fa[g['number']]['type']
        if t!=g['type']:
            d+=1
            if not (t=='mixed' and g['type']=='canon'): strong+=1
    if rows: sc+=1; cmp+=rows; dif+=d; sd+= d>0
print('c-32 type afl~afg rows compared',cmp,'differ',dif,'strong',strong,'series',sc,'series differ',sd)
# c-42 AFG chart END (max integer chapter, raw numbers) at manual/wiki anchors
anc={(a['series_id'],a['episode']):a for a in A if a['source'] in ('manual','wiki')}
cmp=dif=o2=0
for sid,r in reg.items():
    for slug in r.get('afg',[]):
        for g in (AFG.get(slug) or {}).get('episodes') or []:
            ml=[c for c in (g.get('chapters') or []) if float(c).is_integer()]
            if not ml: continue
            a=anc.get((sid,g['number']))
            if not a: continue
            cmp+=1; e=max(ml)
            if float(a['chapter'])!=float(e): dif+=1
            if abs(float(a['chapter'])-float(e))>2: o2+=1
print('c-42 afg end~manual/wiki compared',cmp,'differ',dif,'over2',o2)
