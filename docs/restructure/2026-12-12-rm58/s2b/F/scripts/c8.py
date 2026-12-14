import json, runpy, re, collections, io, contextlib
D='/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/data/'
with contextlib.redirect_stdout(io.StringIO()): g=runpy.run_path('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c7.py')
latest,ver=g['run'](g['END_FIELDS_STRICT'],'any-file')
files=g['files']
print('verified',len(ver))
ext=collections.defaultdict(list)
for e in map(json.loads,open(D+'series_external_ids.jsonl')):
    if e['source']=='afg': ext[e['series_id']].append(e['external_id'])
pages={p['slug']:p['raw']['episodes'] for p in map(json.loads,open(D+'ingest_afg_pages.jsonl'))}
shifts={x['seriesId']:x['value'] for x in json.load(open(D+'numbering_shifts.json'))}
# check the shifts copy matches the repo's file for afg-relevant ids
def apply(t,rows):
    out=rows
    if t.get('resort'):
        fr,to,st=t['resort']['from'],t['resort']['to'],t['resort']['start']
        idx=[i for i,r in enumerate(out) if fr<=r['number']<=to]  # no air dates on guide rows: payload order
        ren={i:st+k for k,i in enumerate(idx)}; out=[dict(r,number=ren[i]) if i in ren else r for i,r in enumerate(out)]
    seen=set(); o2=[]
    for r in out:
        k=(r['number'],r.get('type') or '')
        if k in seen: continue
        seen.add(k); o2.append(r)
    return [dict(r,number=r['number']+sum(x['offset'] for x in t['shifts'] if r['number']>=x['from'])) for r in o2 if r['number'] not in t['drop']]
def guide(sid):
    for slug in ext.get(sid,[]):
        if slug not in pages or not pages[slug]: continue
        rows=pages[slug]; t=shifts.get(sid)
        if t and (not t.get('spaces') or 'afg' in t['spaces']): rows=apply(t,rows)
        m={}
        for r in rows:
            ints=[int(c) for c in (r.get('chapters') or []) if isinstance(c,(int,float)) and float(c)==int(c)] + [int(c) for c in (r.get('chapters') or []) if isinstance(c,str) and re.fullmatch(r'\d+',c)]
            if ints: m.setdefault(r['number'],max(ints))
        return m
    return {}
cov=same=0; diff=[]; named=0; named_any=0; agree=[]
cache={}
for (sid,ep),v in ver.items():
    if sid not in cache: cache[sid]=guide(sid)
    G=cache[sid]
    if ep not in G: continue
    cov+=1
    if G[ep]==v['end']: same+=1; agree.append(((sid,ep),v))
    else: diff.append((sid,ep,G[ep],v['end'],v['file']))
print('covered',cov,'same',same,'differ',len(diff)); print('three differing:',diff[:3])
def blob(x): return json.dumps(x).lower() if x else ''
na=0; nr=0; noanchor=0
for (sid,ep),v in agree:
    a=v.get('anchor')
    if a is None: noanchor+=1
    txt=blob({k:a.get(k) for k in ('sources','note','why')} if a else None)
    if 'animefillerguide' in txt: na+=1
print('of agreeing: anchor entry names animefillerguide in sources/note/why',na,'| agreeing keys with no anchor entry (repair-only)',noanchor)
na2=sum('animefillerguide' in blob(v.get('anchor')) for _,v in agree); print('anywhere in the anchor entry',na2)
# sensitivity: anchor-file mode
latest2,ver2=g['run'](g['END_FIELDS_STRICT'],'anchor-file')
c2=s2=0
for (sid,ep),v in ver2.items():
    G=cache.get(sid) if sid in cache else guide(sid)
    if ep in G: c2+=1; s2+= G[ep]==v['end']
print('anchor-file mode: covered',c2,'same',s2)
