import json,os,collections,sys
S='/private/tmp/claude-501/s/012739196640/scratchpad/second/'
A='docs/restructure/2026-12-16-rm78-step3/readings/'; B=S+'all/'; P='docs/restructure/2026-12-16-rm78-step3/packets/'
def key(r,fe=True): 
    k=(r.get('chapter'),r.get('volume'),r.get('work'),r.get('extent'),r.get('pages_from'),r.get('pages_to'),bool(r.get('reshown')))
    return k+((r.get('first_episode'),) if fe else ())
def ck(r): return (r.get('chapter'),r.get('volume'),r.get('work'))
tot=collections.Counter(); dis=[]; trans=collections.Counter(); notes=collections.Counter()
for f in sorted(os.listdir(B)):
    pk={l['episode']:l for l in json.load(open(P+f))['lists']}
    a={l['episode']:l for l in json.load(open(A+f))['lists']}; b={l['episode']:l for l in json.load(open(B+f))['lists']}
    for e,pl in pk.items():
        la,lb=a[e],b[e]; hasnote=bool(pl.get('notes'))
        if la['outcome']!=lb['outcome']:
            k='outcome: rows→research' if la['outcome']=='rows' else 'outcome: research→rows'
        elif la['outcome']=='needs_research': k='both research'
        elif sorted(map(str,(key(r) for r in la['rows'])))==sorted(map(str,(key(r) for r in lb['rows']))): k='same rows'
        elif sorted(map(str,(key(r,False) for r in la['rows'])))==sorted(map(str,(key(r,False) for r in lb['rows']))): k='same but first_episode'
        elif sorted(map(str,(ck(r) for r in la['rows'])))==sorted(map(str,(ck(r) for r in lb['rows']))): k='same chapters, a field differs'
        else: k='different chapters'
        tot[k]+=1; notes[(k,hasnote)]+=1
        if k not in('same rows','both research','same but first_episode'):
            dis.append({'file':f,'episode':e,'kind':k,'has_note':hasnote})
        if k=='same chapters, a field differs':
            da=collections.defaultdict(list); db=collections.defaultdict(list)
            for r in la['rows']: da[ck(r)].append(r)
            for r in lb['rows']: db[ck(r)].append(r)
            for c in da:
                if len(da[c])==1 and len(db[c])==1:
                    x,y=da[c][0],db[c][0]
                    if x['extent']!=y['extent']: trans[(x['extent'],y['extent'])]+=1
                    elif bool(x.get('reshown'))!=bool(y.get('reshown')): trans[('reshown %s'%bool(x.get('reshown')),'reshown %s'%bool(y.get('reshown')))]+=1
                    elif (x.get('pages_from'),x.get('pages_to'))!=(y.get('pages_from'),y.get('pages_to')): trans[('pages','pages differ')]+=1
print(sum(tot.values()),dict(tot))
print('with a note / without:'); 
for k in tot: print('  ',k,notes[(k,True)],'/',notes[(k,False)])
print('extent moves, first → second (lists whose chapters agree):')
for (x,y),n in trans.most_common(24): print('  ',n,x,'→',y)
json.dump(dis,open(S+'disagreements.json','w'))
print('to adjudicate',len(dis))
