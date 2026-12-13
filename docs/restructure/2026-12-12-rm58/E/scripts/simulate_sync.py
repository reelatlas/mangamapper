# Re-derives what syncAnchors (scripts/ingest/lib/anchors.ts:270-407, deriveAnchors afg.ts:171-) would write for naruto-shippuden
# from the staged AFG page today, the curated anchors today and the episode types today. No translation/suppression map names
# the series (grep of lib/rulings). Prints the predicted episode set, the stored afg set, and the predicted set with eps 119-120 removed.
import json, sys
page=json.loads(open(sys.argv[1]).readline())['raw']['episodes']
anch=[json.loads(l) for l in open(sys.argv[2]) if l.startswith('{')]
types={json.loads(l)['number']:json.loads(l)['type'] for l in open(sys.argv[3]) if l.startswith('{')}
cand=[]
for e in sorted(page,key=lambda e:e['number']):
    ml=[c for c in e['chapters'] if float(c).is_integer()]
    if not ml: continue
    cand.append((e['number'],max(ml),min(ml)))
n=len(cand); lis=[1]*n; prev=[-1]*n; best=0
for i in range(1,n):
    for j in range(i):
        if cand[j][1]<=cand[i][1] and lis[j]+1>lis[i]: lis[i]=lis[j]+1; prev[i]=j
    if lis[i]>lis[best]: best=i
keep=set(); i=best
while i>=0: keep.add(i); i=prev[i]
cand=[c for k,c in enumerate(cand) if k in keep]
print('candidates after spike filter', len(cand), 'of eps<=31 kept:', [c[0] for c in cand if c[0]<=31])
def run(curated):
    prot={c['episode'] for c in curated}
    out=[]
    for ep,ch,st in cand:
        t=types.get(ep)
        if not (t is None or t in ('canon','mixed')): continue
        if ep in prot: continue
        if all((ch<=float(c['chapter'])) if ep<c['episode'] else (ch>=float(c['chapter'])) if ep>c['episode'] else True for c in curated):
            out.append(ep)
    return out
cur=[a for a in anch if a['source'] in ('manual','wiki')]
pred=run(cur); stored=sorted(a['episode'] for a in anch if a['source']=='afg')
print('predicted', len(pred), 'stored afg', len(stored), 'equal', pred==stored)
print('in predicted not stored', sorted(set(pred)-set(stored)), 'in stored not predicted', sorted(set(stored)-set(pred)))
without=run([c for c in cur if c['episode'] not in (119,120)])
print('without manual 119/120: predicted', len(without), 'eps<=31 written:', [e for e in without if e<=31])
blockers={}
for ep,ch,st in cand:
    if ep<=31:
        b=[c['episode'] for c in cur if ep<c['episode'] and ch>float(c['chapter'])]
        blockers[ep]=b
print('eps<=31 blocked by curated eps:', sorted(set(x for v in blockers.values() for x in v)))
