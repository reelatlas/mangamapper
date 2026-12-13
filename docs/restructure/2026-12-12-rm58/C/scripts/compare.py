# RM58 worker C: source-vs-source and source-vs-stored comparisons from saved query output.
# Usage: python3 -I compare.py <data dir>   -> writes <data dir>/compare.txt, one "pair ..." line per comparison
import json,sys,collections,re
D=sys.argv[1]
def load(n): return [json.loads(l) for l in open(f'{D}/{n}') if l.strip().startswith('{')]
series={s['id']:s for s in load('series.jsonl')}
ext=collections.defaultdict(lambda: collections.defaultdict(list))
for e in load('extids.jsonl'): ext[e['series_id']][e['source']].append(e['external_id'])
afl={r['slug']:r['raw'] for r in load('afl.jsonl')}
afg={r['slug']:r['raw'] for r in load('afg.jsonl')}
mu={r['manga_anilist_id']:r['raw'] for r in load('mu.jsonl')}
al={r['anilist_id']:r['raw'] for r in load('anilist.jsonl')}
eps=collections.defaultdict(dict)
for e in load('episodes.jsonl'): eps[e['series_id']][e['number']]=e
anc=collections.defaultdict(dict)
for a in load('anchors.jsonl'): anc[a['series_id']][a['episode']]=a
vols=collections.defaultdict(dict)
for v in load('volumes.jsonl'): vols[v['manga_anilist_id']][v['volume']]=v
out=open(f'{D}/compare.txt','w')
def report(name,compared,differ,ex,extra=''):
    exs=sorted(set(ex))[:3]
    line=f'pair {name} compared={compared} differ={differ} examples={",".join(exs)}{(" "+extra) if extra else ""}'
    print(line,file=out); print(line)
# single-page pairs: one AFL slug and one AFG slug, both staged
def one(sid,src,stage):
    ids=[x for x in ext[sid].get(src,[]) if x in stage]
    return ids[0] if len(ids)==1 and len(ext[sid].get(src,[]))==1 else None
pairs=[(sid,one(sid,'afl',afl),one(sid,'afg',afg)) for sid in series]
both=[(s,a,g) for s,a,g in pairs if a and g]
print(f'info single-page series with AFL and AFG both staged: {len(both)}',file=out)
# 1 type: staged AFL vs staged AFG, raw numbers, where AFG makes a claim (non-canon, or canon with chapters)
cmp=dif=strong=0; ex=[]; ser=set(); serd=set()
for sid,a,g in both:
    at={e['number']:e['type'] for e in afl[a]['episodes']}
    for e in afg[g].get('episodes') or []:
        n=e['number']
        if n not in at: continue
        claims=e['type']!='canon' or bool(e.get('chapters'))
        if not claims: continue
        cmp+=1; ser.add(sid)
        t_afl={'anime-only-canon':'anime-only-canon'}.get(at[n],at[n])
        if t_afl!=e['type']:
            dif+=1; serd.add(sid); ex.append(sid)
            if not (t_afl=='mixed' and e['type']=='canon'): strong+=1
report('type afl_staged~afg_staged rows',cmp,dif,ex,f'strong={strong} series_compared={len(ser)} series_differ={len(serd)}')
# 1b type: stored vs staged AFL (single AFL page series, raw numbers)
cmp=dif=0; ex=[]; kinds=collections.Counter()
for sid,a,_ in pairs:
    if not a: continue
    for e in afl[a]['episodes']:
        r=eps[sid].get(e['number'])
        if not r: continue
        cmp+=1
        if r['type']!=e['type']: dif+=1; ex.append(sid); kinds[(e['type'],r['type'])]+=1
report('type stored~afl_staged rows',cmp,dif,ex,'top='+';'.join(f'{k[0]}->{k[1]}:{v}' for k,v in kinds.most_common(5)))
# 2 series title: AniList title (stored) vs AFL page title vs AFG heading, normalized to lowercase alphanumerics
norm=lambda t: re.sub(r'[^0-9a-z]','',(t or '').lower())
for src,stage in (('afl',afl),('afg',afg)):
    cmp=dif=0; ex=[]
    for sid,s in series.items():
        k=one(sid,src,stage)
        if not k or not stage[k].get('title'): continue
        cmp+=1
        if norm(stage[k]['title'])!=norm(s['title']) and norm(stage[k]['title'])!=norm(s.get('title_english')): dif+=1; ex.append(sid)
    report(f'title anilist_stored~{src}_page_title series',cmp,dif,ex)
# 3 episode count: AniList aired (stored) vs AFL max / AFG max (single page)
for src,stage in (('afl',afl),('afg',afg)):
    cmp=dif=big=0; ex=[]
    for sid,s in series.items():
        k=one(sid,src,stage); ep=(stage[k].get('episodes') if k else None)
        if not ep or s['aired_episodes'] is None: continue
        if len(ext[sid].get('anilist',[]))>1: continue  # stitched (several AniList entries): our aired sums components
        cmp+=1; m=max(e['number'] for e in ep)
        if m!=s['aired_episodes']: dif+=1; ex.append(sid)
        if abs(m-s['aired_episodes'])>12: big+=1
    report(f'episodes anilist_aired_stored~{src}_max series(one anilist entry)',cmp,dif,ex,f'over_12={big}')
# 4 manga status: stored (AniList-derived) vs MU mapped by muPublicationStatus
def mus(r):
    if r.get('completed') is True: return 'finished'
    st=(r.get('status') or '').split('\n')[0]
    if not st: return 'publishing' if r.get('completed') is False else None
    if re.search('complete',st,re.I): return 'finished'
    if re.search('hiatus',st,re.I): return 'hiatus'
    if re.search('ongoing',st,re.I): return 'publishing'
    return 'publishing' if r.get('completed') is False else None
cmp=dif=0; ex=[]; kinds=collections.Counter(); ourvals=collections.Counter(s['manga_status'] for s in series.values())
for sid,s in series.items():
    r=mu.get(s['manga_anilist_id'])
    if not r or not s['manga_status'] or s['manga_status']=='none': continue
    m=mus(r)
    if not m: continue
    cmp+=1
    if m!=s['manga_status']: dif+=1; ex.append(sid); kinds[(s['manga_status'],m)]+=1
report('manga_status anilist_stored~mu_staged series',cmp,dif,ex,'ours->mu '+';'.join(f'{a}->{b}:{v}' for (a,b),v in kinds.most_common())+' stored_values '+';'.join(f'{k}:{v}' for k,v in ourvals.most_common()))
# 5 chapter count: AniList total_chapters (stored) vs MU latest_chapter (staged) where both
cmp=dif=0; ex=[]; above=0
for sid,s in series.items():
    r=mu.get(s['manga_anilist_id'])
    if not r or s['total_chapters'] is None or r.get('latest_chapter') is None: continue
    cmp+=1
    if int(r['latest_chapter'])!=int(s['total_chapters']): dif+=1; ex.append(sid)
    if abs(int(r['latest_chapter'])-int(s['total_chapters']))>10: above+=1
report('chapters anilist_total_stored~mu_latest_staged series',cmp,dif,ex,f'over_10={above}')
# 5b stored latest_known_chapters vs MU staged latest_chapter
cmp=dif=0; ex=[]
for sid,s in series.items():
    r=mu.get(s['manga_anilist_id'])
    if not r or s['latest_known_chapters'] is None or r.get('latest_chapter') is None: continue
    cmp+=1
    if int(r['latest_chapter'])!=int(s['latest_known_chapters']): dif+=1; ex.append(sid)
report('chapters latest_known_stored~mu_latest_staged series',cmp,dif,ex)
# 6 volume count: AniList total_volumes (stored) vs the highest stored volume boundary
cmp=dif=0; ex=[]
for sid,s in series.items():
    vb=vols.get(s['manga_anilist_id'])
    if not vb or s['total_volumes'] is None: continue
    cmp+=1
    if max(vb)!=s['total_volumes']: dif+=1; ex.append(sid)
report('volumes anilist_total_stored~max_volume_boundary series',cmp,dif,ex)
# 7 anchor: AFG chart END chapter (staged, raw numbers) vs stored research-tier anchor (manual/wiki) at the same episode
cmp=dif=over2=0; ex=[]; srcs=collections.Counter(a['source'] for d in anc.values() for a in d.values())
for sid,a,g in pairs:
    if not g: continue
    for e in afg[g].get('episodes') or []:
        ch=e.get('chapters') or []
        h=anc[sid].get(e['number'])
        if not ch or not h or h['source'] not in ('manual','wiki'): continue
        cmp+=1; d=abs(float(h['chapter'])-max(ch))
        if d>0: dif+=1; ex.append(sid)
        if d>2: over2+=1
report('anchor afg_chart_staged~manual_or_wiki_stored rows',cmp,dif,ex,f'over_2={over2} stored_anchor_sources '+';'.join(f'{k}:{v}' for k,v in srcs.most_common()))
# 8 volume boundary: AFG continua (staged) vs stored boundary at that volume
cmp=dif=0; ex=[]; vsrc=collections.Counter(v['source'] for d in vols.values() for v in d.values())
for sid,s in series.items():
    for g in ext[sid].get('afg',[]):
        c=(afg.get(g) or {}).get('continua') or {}
        if c.get('continueVolume') is None or c.get('volumeStart') is None or c.get('volumeEnd') is None: continue
        v=vols.get(s['manga_anilist_id'],{}).get(c['continueVolume'])
        if not v: continue
        cmp+=1
        if v['chapter_start']!=c['volumeStart'] or v['chapter_end']!=c['volumeEnd']: dif+=1; ex.append(sid)
report('volume_boundary afg_continua_staged~stored rows',cmp,dif,ex,'stored_sources '+';'.join(f'{k}:{v}' for k,v in vsrc.most_common()))
# 9 episode title and 10 air date: AFL staged vs stored, and AFL staged vs AFG staged
for fld,afld in (('title','title'),('air_date','airDate')):
    cmp=dif=0; ex=[]
    for sid,a,_ in pairs:
        if not a: continue
        for e in afl[a]['episodes']:
            r=eps[sid].get(e['number'])
            if not r or not e.get(afld) or not r.get(fld): continue
            cmp+=1
            if (norm(e[afld])!=norm(r[fld])) if fld=='title' else (e[afld]!=r[fld]): dif+=1; ex.append(sid)
    report(f'episode_{fld} afl_staged~stored rows',cmp,dif,ex)
cmp=dif=0; ex=[]
for sid,a,g in both:
    at={e['number']:e.get('title') for e in afl[a]['episodes']}
    for e in afg[g].get('episodes') or []:
        if not e.get('title') or not at.get(e['number']): continue
        cmp+=1
        if norm(e['title'])!=norm(at[e['number']]): dif+=1; ex.append(sid)
report('episode_title afl_staged~afg_staged rows',cmp,dif,ex)
# 11 relation: our series_relations vs AniList's relation edges between the two series' AniList ids
anis=collections.defaultdict(set)
for sid in series:
    for x in ext[sid].get('anilist',[]): anis[sid].add(int(x))
cmp=dif=0; ex=[]; kinds=collections.Counter()
for r in load('relations.jsonl'):
    A,B=anis.get(r['from_series']),anis.get(r['to_series'])
    if not A or not B: continue
    cmp+=1; hit=False
    for x in A:
        for edge in ((al.get(x) or {}).get('relations') or {}).get('edges') or []:
            if (edge.get('node') or {}).get('id') in B: hit=True
    if not hit: dif+=1; ex.append(r['from_series']); kinds[r['kind']]+=1
report('relation ours_stored~anilist_staged_edge pairs(no direct AniList edge)',cmp,dif,ex,'kinds '+';'.join(f'{k}:{v}' for k,v in kinds.most_common()))
out.close()
