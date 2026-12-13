# Side checks: how stored type treats AFL anime-only-canon on rows no ruling touches; whether stored type equals each override; per-series chart differences.
import json,sys,collections
P=sys.argv[1]; D=P+'/data'
def load(n): return [json.loads(l) for l in open(f'{D}/{n}') if l.strip().startswith('{')]
ext=collections.defaultdict(lambda: collections.defaultdict(list))
for e in load('extids.jsonl'): ext[e['series_id']][e['source']].append(e['external_id'])
afl={r['slug']:r['raw'] for r in load('afl.jsonl')}
eps=collections.defaultdict(dict)
for e in load('episodes.jsonl'): eps[e['series_id']][e['number']]=e
over=collections.defaultdict(dict)
for r in load('rulings.jsonl'):
    if r['map']=='episode-types':
        for k,v in r['value'].items(): over[r['seriesId']][int(k)]=v
out=open(f'{D}/checks.txt','w')
def say(s): print(s,file=out); print(s)
c=collections.Counter(); c_all=collections.Counter()
for sid,d in ext.items():
    a=d.get('afl',[])
    if len(a)!=1 or a[0] not in afl: continue
    for e in afl[a[0]]['episodes']:
        r=eps[sid].get(e['number'])
        if not r: continue
        if e['number'] not in over.get(sid,{}): c[(e['type'],r['type'])]+=1
say('stored type of AFL rows with no type ruling, afl->stored: '+'; '.join(f'{k[0]}->{k[1]}:{v}' for k,v in sorted(c.items())))
held=miss=absent=0; ex=[]
for sid,m in over.items():
    for ep,v in m.items():
        r=eps[sid].get(ep)
        if not r: absent+=1; continue
        if r['type']==v: held+=1
        else: miss+=1; ex.append(f'{sid} {ep} ruled {v} stored {r["type"]}')
say(f'override held in stored type: held={held} differ={miss} no_stored_row={absent} ex={" | ".join(ex[:3])}')
by=collections.defaultdict(collections.Counter)
for l in open(f'{D}/diffs.jsonl'):
    d=json.loads(l)
    if d['fact']=='chart_end_chapter': by[d['series']][d['shape']]+=1
say('chart differences by series: '+'; '.join(f'{s}:{sum(c.values())}({c["off_by_one"]}/{c["off_by_two_to_five"]}/{c["off_by_more"]})' for s,c in sorted(by.items(),key=lambda x:-sum(x[1].values()))))
