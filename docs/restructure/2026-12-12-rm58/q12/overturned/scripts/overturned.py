# RM58 q12 overturned: derived source value vs settled value (typed ruling, or manual/wiki anchor), from saved query output.
# Usage: python3 -I overturned.py <PAD>  -> PAD/data/summary.txt (one line a figure) and PAD/data/diffs.jsonl (every difference)
# Matching follows C/scripts/compare.py: a series with exactly one AFL (or AFG) external id, that page staged, episode numbers raw.
import json,sys,collections,re
P=sys.argv[1]; D=P+'/data'
def load(n): return [json.loads(l) for l in open(f'{D}/{n}') if l.strip().startswith('{')]
series={s['id']:s for s in load('series.jsonl')}
ext=collections.defaultdict(lambda: collections.defaultdict(list))
for e in load('extids.jsonl'): ext[e['series_id']][e['source']].append(e['external_id'])
afl={r['slug']:r['raw'] for r in load('afl.jsonl')}
afg={r['slug']:r['raw'] for r in load('afg.jsonl')}
mu={r['manga_anilist_id']:r['raw'] for r in load('mu.jsonl')}
eps=collections.defaultdict(dict)
for e in load('episodes.jsonl'): eps[e['series_id']][e['number']]=e
anc=collections.defaultdict(dict)
for a in load('anchors.jsonl'): anc[a['series_id']][a['episode']]=a
comp=load('components.jsonl')
ru=load('rulings.jsonl')
over=collections.defaultdict(dict)
for r in ru:
    if r['map']=='episode-types':
        for k,v in r['value'].items(): over[r['seriesId']][int(k)]=v
supp=collections.defaultdict(set)
for r in ru:
    if r['map']=='anchor-suppressed': supp[r['seriesId']].update(r['value'])
out=open(f'{D}/summary.txt','w'); dif_out=open(f'{D}/diffs.jsonl','w')
def say(s): print(s,file=out); print(s)
def one(sid,src,stage):
    ids=[x for x in ext[sid].get(src,[]) if x in stage]
    return ids[0] if len(ids)==1 and len(ext[sid].get(src,[]))==1 else None
# pages whose AFL slug carries a non-zero component offset: raw numbers would mis-join, so excluded and counted
offset_slugs={c['afl_slug'] for c in comp if c['afl_slug'] and c['afl_offset']}
afg_users=collections.Counter(x for sid in series for x in ext[sid].get('afg',[]))
pairs={sid:(one(sid,'afl',afl),one(sid,'afg',afg)) for sid in series}
excluded_offset=[sid for sid,(a,g) in pairs.items() if a in offset_slugs]
say(f'info series={len(series)} single_afl={sum(1 for a,g in pairs.values() if a)} single_afg={sum(1 for a,g in pairs.values() if g)} single_afl_with_offset_excluded={len(excluded_offset)}')
norm_t=lambda t:'canon' if t=='anime-only-canon' else t
def tshape(src,settled):
    s={src,settled}
    if s=={'canon','mixed'}: return 'type_canon_vs_mixed'
    if s=={'filler','mixed'}: return 'type_filler_vs_mixed'
    if s=={'canon','filler'}: return 'type_canon_vs_filler'
    return 'other'
def cshape(d):
    a=abs(d)
    return 'off_by_one' if a<=1 else ('off_by_two_to_five' if a<=5 else 'off_by_more')
R=[]  # (source,fact,settled_rows,differ,series_set,diffs,none_list)
def record(source,fact,n,diffs,ser,none):
    R.append((source,fact,n,diffs,ser,none))
    for d in diffs: print(json.dumps(dict(source=source,fact=fact,**d)),file=dif_out)
# 1 and 2: episode type, staged page vs EPISODE_TYPE_OVERRIDES (T6)
ov_total=sum(len(v) for v in over.values())
for src,stage,idx in (('afl',afl,0),('afg',afg,1)):
    n=0; diffs=[]; ser=set(); none=[]; aoc=0; uncovered=0
    for sid,m in over.items():
        k=pairs.get(sid,(None,None))[idx]
        if not k or (src=='afl' and k in offset_slugs): uncovered+=len(m); continue
        st={e['number']:e for e in stage[k].get('episodes') or []}
        for ep,v in m.items():
            e=st.get(ep)
            if not e: none.append(dict(series=sid,episode=ep,settled=v,source_value=None)); continue
            if src=='afg' and e['type']=='canon' and not e.get('chapters'): none.append(dict(series=sid,episode=ep,settled=v,source_value='canon, no chapters')); continue
            n+=1; t=norm_t(e['type'])
            if t!=v:
                ser.add(sid); aoc+=e['type']=='anime-only-canon'
                diffs.append(dict(series=sid,episode=ep,settled=v,source_value=e['type'],shape=tshape(t,v)))
    say(f'info {src} type overrides_total={ov_total} not_joinable={uncovered} anime_only_canon_in_differ={aoc}')
    record(src,'episode_type',n,diffs,ser,none)
# 3: AFG chart END chapter vs manual/wiki anchor at the same episode; and A44 rows the chart gives a position
n=0; diffs=[]; ser=set(); none=[]; a44=[]
for sid,(a,g) in pairs.items():
    if not g: continue
    st={e['number']:e for e in afg[g].get('episodes') or []}
    for ep,h in anc[sid].items():
        if h['source'] not in ('manual','wiki'): continue
        e=st.get(ep)
        if not e: continue
        ch=e.get('chapters') or []
        if not ch: none.append(dict(series=sid,episode=ep,settled=float(h['chapter']),source_value=None)); continue
        n+=1; d=max(ch)-float(h['chapter'])
        if d: ser.add(sid); diffs.append(dict(series=sid,episode=ep,settled=float(h['chapter']),source_value=max(ch),delta=d,shape=cshape(d),sign='later_chapter' if d>0 else 'earlier_chapter'))
    for ep in supp.get(sid,()):
        e=st.get(ep)
        if e and e.get('chapters'): a44.append(dict(series=sid,episode=ep,settled='position-less (A44)',source_value=max(e['chapters'])))
say(f'info afg chart rows ruled position-less (A44) where the chart gives chapters={len(a44)} series={len({x["series"] for x in a44})}')
record('afg','chart_end_chapter',n,diffs,ser,none)
# 4: AFG continua endChapter vs manual/wiki anchor at endEpisode (endSeason null or 1, the page used by one series only)
n=0; diffs=[]; ser=set(); none=[]; skipped=0
for sid,(a,g) in pairs.items():
    if not g: continue
    c=afg[g].get('continua') or {}
    if c.get('endEpisode') is None or c.get('endChapter') is None: continue
    if c.get('endSeason') not in (None,1) or afg_users[g]!=1: skipped+=1; continue
    h=anc[sid].get(c['endEpisode'])
    if not h or h['source'] not in ('manual','wiki'): continue
    n+=1; d=c['endChapter']-float(h['chapter'])
    if d: ser.add(sid); diffs.append(dict(series=sid,episode=c['endEpisode'],settled=float(h['chapter']),source_value=c['endChapter'],delta=d,shape=cshape(d),sign='later_chapter' if d>0 else 'earlier_chapter'))
say(f'info afg continua skipped (later season or shared page)={skipped}')
record('afg','continua_end_chapter',n,diffs,ser,none)
# 5: MU anime.end "Chap N" (one token only) vs the series' last anchored episode, when that anchor is manual/wiki and the manga is held by one series
mcount=collections.Counter(s['manga_anilist_id'] for s in series.values() if s['manga_anilist_id'])
n=0; diffs=[]; ser=set(); none=[]; multi=0
for sid,s in series.items():
    r=mu.get(s['manga_anilist_id'])
    if not r or mcount[s['manga_anilist_id']]!=1: continue
    end=((r.get('anime') or {}).get('end') or '')
    toks=re.findall(r'Chap\.?\s*(\d+(?:\.\d+)?)',end)
    if len(toks)!=1: multi+=bool(end); continue
    if not anc[sid]: continue
    last=max(anc[sid]); h=anc[sid][last]
    if h['source'] not in ('manual','wiki'): continue
    n+=1; v=float(toks[0]); d=v-float(h['chapter'])
    if d: ser.add(sid); diffs.append(dict(series=sid,episode=last,settled=float(h['chapter']),source_value=v,delta=d,shape=cshape(d),sign='later_chapter' if d>0 else 'earlier_chapter',mu_end=end[:120]))
say(f'info mu end strings with not exactly one Chap token (skipped)={multi}')
record('mu','anime_end_chapter',n,diffs,ser,none)
rates=open(f'{P}/rates.jsonl.tmp','w'); shapes=open(f'{P}/shapes.jsonl.tmp','w')
for source,fact,n,diffs,ser,none in R:
    rate=round(len(diffs)/n,4) if n else None
    say(f'rate {source} {fact} settled_rows={n} differ={len(diffs)} rate={rate} series={len(ser)} source_has_none={len(none)}')
    print(json.dumps(dict(source=source,fact=fact,settled_rows=n,differ=len(diffs),rate=rate,series=len(ser))),file=rates)
    groups=collections.defaultdict(list)
    for d in diffs:
        groups[d['shape']].append(d)
        if 'sign' in d: groups[d['sign']].append(d)
    if none: groups['source_has_none']=none
    if fact=='chart_end_chapter' and a44: groups['other']=a44
    for sh,L in groups.items():
        ex=[f"{x['series']} ep {x['episode']}: settled {x['settled']}, source {x['source_value']}" for x in L[:3]]
        say(f'shape {source} {fact} {sh} count={len(L)} series={len({x["series"] for x in L})} ex=' + ' | '.join(ex))
        print(json.dumps(dict(source=source,fact=fact,shape=sh,count=len(L),examples=ex)),file=shapes)
