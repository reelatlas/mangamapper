import json,os,sys,collections
B='/private/tmp/claude-501/s/201709156859/scratchpad/step3/'
P=B+'packets/'; models=sys.argv[1:] or ['sonnet','haiku']
def key(r): return (r.get('chapter'),r.get('volume'),r.get('work'),r.get('extent'),r.get('pages_from'),r.get('pages_to'),bool(r.get('reshown')),r.get('first_episode'))
def load(m,s):
    f=B+f'trial/{m}/{s}.json'
    if not os.path.exists(f): return None
    try: return {l['episode']:l for l in json.load(open(f))['lists']}
    except Exception as e: return 'BAD:'+str(e)[:50]
series=sorted({f[:-5] for m in models for f in (os.listdir(B+f'trial/{m}') if os.path.isdir(B+f'trial/{m}') else []) if f.endswith('.json')})
tot=collections.Counter(); dis=[]
for s in series:
    pk={l['episode']:l for l in json.load(open(P+s+'.json'))['lists']}
    R={m:load(m,s) for m in models}
    line=[s,str(len(pk))]
    for m in models:
        r=R[m]
        if not isinstance(r,dict): line.append(f'{m}: {r}'); continue
        nr=sum(1 for l in r.values() if l.get('outcome')=='needs_research'); rows=sum(len(l.get('rows') or []) for l in r.values())
        line.append(f'{m}: rows {rows}, research {nr}')
    if all(isinstance(R[m],dict) for m in models) and len(models)==2:
        a,b=R[models[0]],R[models[1]]; same=0
        for e in pk:
            la,lb=a.get(e),b.get(e)
            if not la or not lb: dis.append((s,e,'missing')); continue
            if la.get('outcome')!=lb.get('outcome'): dis.append((s,e,'outcome')); tot['outcome differs']+=1; continue
            if la.get('outcome')=='needs_research': same+=1; tot['both research']+=1; continue
            if sorted(map(str,map(key,la['rows'])))==sorted(map(str,map(key,lb['rows']))): same+=1; tot['same rows']+=1
            else: dis.append((s,e,'rows')); tot['rows differ']+=1
        line.append(f'agree {same}/{len(pk)}')
    print(' | '.join(line))
print(dict(tot))
json.dump(dis,open(B+'trial/disagreements.json','w'))
