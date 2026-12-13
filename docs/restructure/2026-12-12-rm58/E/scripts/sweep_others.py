# Catalog-wide: for every staged AFG page joined to a series (afl_slug, id, or series_external_ids source=afg, as refresh-afg.ts 38-46),
# re-derive what syncAnchors would write (spike filter, type gate, curated protection, curated-consistency) and list the episodes
# whose derived row is DROPPED ONLY by the curated-consistency filter and that carry no anchor of any source now.
# The RM68 signature: such episodes exist AND the series' afg rows were all rewritten after the save point (2026-09-08).
# 'latent' = such episodes exist but the afg rows predate the save point (the next page change would remove any standing ones; here none stand).
# The simulation ignores per-series translation/suppression rulings, so a series is reported only with its 'sim_equal' flag.
import json, sys, collections
def jl(p): return [json.loads(l) for l in open(p) if l.startswith('{')]
d=sys.argv[1]
pages=jl(d+'/all_afg_pages.jsonl'); anchors=jl(d+'/all_anchors.jsonl'); eps=jl(d+'/all_episodes.jsonl')
series=jl(d+'/all_series.jsonl'); ext=jl(d+'/ext_afg.jsonl')
by={}
for s in series:
    if s['afl_slug']: by[s['afl_slug']]=s['id']
    by[s['id']]=s['id']
for r in ext: by[r['external_id']]=r['series_id']
A=collections.defaultdict(list)
for a in anchors: A[a['series_id']].append(a)
T=collections.defaultdict(dict)
for e in eps: T[e['series_id']][e['number']]=e['type']
def derive(pe):
    cand=[]
    for e in sorted(pe,key=lambda e:e['number']):
        ml=[c for c in (e.get('chapters') or []) if float(c).is_integer()]
        if ml: cand.append((e['number'],max(ml)))
    if len(cand)<2: return cand
    n=len(cand); lis=[1]*n; prev=[-1]*n; best=0
    for i in range(1,n):
        for j in range(i):
            if cand[j][1]<=cand[i][1] and lis[j]+1>lis[i]: lis[i]=lis[j]+1; prev[i]=j
        if lis[i]>lis[best]: best=i
    keep=set(); i=best
    while i>=0: keep.add(i); i=prev[i]
    return [c for k,c in enumerate(cand) if k in keep]
out=[]
for p in pages:
    sid=by.get(p['slug'])
    if not sid or not p.get('raw'): continue
    cand=derive(p['raw'].get('episodes') or [])
    rows=A[sid]; cur=[a for a in rows if a['source'] in ('manual','wiki') and a['chapter'] is not None]
    prot={c['episode'] for c in cur}; anchored={a['episode'] for a in rows}
    types=T[sid]; pred=[]; dropped=[]; blockers=set()
    for ep,ch in cand:
        t=types.get(ep)
        if not (t is None or t in ('canon','mixed')) or ep in prot: continue
        bad=[c for c in cur if (ep<c['episode'] and ch>float(c['chapter'])) or (ep>c['episode'] and ch<float(c['chapter']))]
        if bad:
            if ep not in anchored: dropped.append(ep); blockers.update(c['episode'] for c in bad)
        else: pred.append(ep)
    afg=[a for a in rows if a['source']=='afg']
    stored=sorted(a['episode'] for a in afg)
    afg_times=sorted(set(a['created_at'][:19] for a in afg))
    rewritten_after = bool(afg) and min(a['created_at'] for a in afg) >= '2026-09-08'
    if dropped:
        out.append(dict(series=sid, slug=p['slug'], dropped_unanchored=len(dropped), dropped_eps=dropped[:40], blocked_by_curated_eps=sorted(blockers)[:20],
            afg_rows=len(afg), afg_written=afg_times[:3], afg_rewritten_after_save_point=rewritten_after, page_changed_at=p['changed_at'],
            sim_equal=(sorted(pred)==stored), signature=('rm68' if rewritten_after else 'latent')))
out.sort(key=lambda o:(-o['dropped_unanchored']))
for o in out: print(json.dumps(o))
print('series with dropped-unanchored eps', len(out), 'rm68 signature', sum(o['signature']=='rm68' for o in out), 'latent', sum(o['signature']=='latent' for o in out))
