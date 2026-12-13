import json,sys,os,collections
D=sys.argv[1]
def rd(n): return [json.loads(l) for l in open(os.path.join(D,n)) if l.strip()]
S={s['id']:s for s in rd('series.jsonl')}; AFL={r['slug']:r['raw'] for r in rd('afl.jsonl')}; AFG={r['slug']:r['raw'] for r in rd('afg.jsonl')}
C=rd('components.jsonl'); X=rd('extids.jsonl'); A=rd('anchors.jsonl')
comp=collections.defaultdict(list)
for c in C: comp[c['series_id']].append(c)
def run(name,keep):
    cmp=dif=o12=0
    for sid,s in S.items():
        if not s['afl_slug'] or s['afl_slug'] not in AFL or s['aired_episodes'] is None: continue
        if not keep(sid): continue
        eps=AFL[s['afl_slug']].get('episodes') or []
        if not eps: continue
        m=max(e['number'] for e in eps); cmp+=1; dif+= m!=s['aired_episodes']; o12+= abs(m-s['aired_episodes'])>12
    print(name,'compared',cmp,'differ',dif,'over12',o12)
run('all',lambda sid: True)
run('comp rows<=1',lambda sid: len(comp[sid])<=1)
run('ranged comps<=1',lambda sid: len([c for c in comp[sid] if c['episode_start'] is not None])<=1)
run('season comps<=1',lambda sid: len([c for c in comp[sid] if c['kind'] in ('season',None)])<=1)
# c-42 variants
reg=collections.defaultdict(list)
for x in X:
    if x['source']=='afg': reg[x['series_id']].append(x['external_id'])
anc={(a['series_id'],a['episode']):a for a in A if a['source'] in ('manual','wiki')}
for lab,f in [('max all',lambda ch: ch),('max int',lambda ch:[c for c in ch if float(c).is_integer()])]:
    cmp=dif=o2=0
    for sid,sl in reg.items():
        for slug in sl:
            for g in (AFG.get(slug) or {}).get('episodes') or []:
                ml=f(g.get('chapters') or [])
                if not ml: continue
                a=anc.get((sid,g['number']))
                if not a: continue
                cmp+=1; e=max(ml); dif+= float(a['chapter'])!=float(e); o2+= abs(float(a['chapter'])-float(e))>2
    print('c-42',lab,cmp,dif,o2)
