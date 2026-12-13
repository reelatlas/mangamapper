import json,collections
L=lambda f:[json.loads(l) for l in open('data/'+f)]
F=L('flags.jsonl'); op=[f for f in F if f['status']=='open']
print('flags',len(F),'open',len(op),collections.Counter(f['status'] for f in F))
k=collections.Counter((f['series_key'],f['kind']) for f in op)
print('open keys',len(k),'keys >1',sum(1 for v in k.values() if v>1),'flags in them',sum(v for v in k.values() if v>1),[x for x in k.items() if x[1]>1][:5])
def shape(key): return key.split(':')[0]+':' if ':' in key else '(slug)'
c=collections.Counter((f['source'],f['kind'],shape(f['series_key'])) for f in op if f['kind']=='count_mismatch')
print('count_mismatch open by source/keyshape',c)
g13=[f for f in op if f['source']=='resolve' and f['kind']=='count_mismatch' and 'anilistAired' in (f['detail'] or {}) and not (f['detail'] or {}).get('sparse')]
sp=[f for f in op if f['source']=='resolve' and f['kind']=='count_mismatch' and (f['detail'] or {}).get('sparse')]
print('G13-shape open',len(g13),'sparse open',len(sp))
for f in sorted(g13,key=lambda f:f['created_at']): print(' ',f['id'],f['series_key'],f['created_at'][:10],f['detail'])
other=[f for f in op if f['source']=='resolve' and f['kind']=='count_mismatch' and f not in g13 and f not in sp]
print('other resolve cm open',len(other),[ (f['series_key'],list((f['detail'] or {}).keys())) for f in other[:6]])
for fid in (970,1015):
    f=[x for x in F if x['id']==fid]; print(fid,[(x['series_key'],x['source'],x['kind'],x['status'],str(x['detail'])[:200]) for x in f])
pot=[(f['id'],f['series_key'],f['kind'],f['status'],str(f['detail'])[:160]) for f in F if 'prince-of-tennis' in f['series_key']]
print('pot',pot)
json.dump([f['series_key'] for f in g13],open('data/g13keys.json','w'))
