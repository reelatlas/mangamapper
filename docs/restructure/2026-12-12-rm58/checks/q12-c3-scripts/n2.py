import json,collections
E=collections.defaultdict(list)
for l in open('data/shift-eps.jsonl'):
    d=json.loads(l); E[d['series_id']].append(d)
S={s['id']:s for s in map(json.loads,open('data/series.jsonl'))}
bad=0
for sid,rows in sorted(E.items()):
    rows.sort(key=lambda r:r['number']); ns=[r['number'] for r in rows]
    gaps=sorted(set(range(ns[0],ns[-1]+1))-set(ns))
    dup=[rows[i]['number'] for i in range(1,len(rows)) if rows[i]['title'] and rows[i]['title']==rows[i-1]['title']]
    s=S[sid]; agt=(s['aired_episodes'] or 0)>ns[-1]
    ok=not gaps and not dup and not agt; bad+=not ok
    print(sid,'rows',len(rows),'range',ns[0],ns[-1],'gaps',gaps[:5],'dup',dup[:5],'aired',s['aired_episodes'],'total',s['total_episodes'],'aired>max',agt)
print('series',len(E),'not clean',bad)
