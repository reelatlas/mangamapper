import json,collections
D='/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c1/data/'
L=lambda n:[json.loads(l) for l in open(D+n+'.jsonl')]
A=L('anchors_ns_kgr'); P={p['slug']:p for p in L('afg_raw2')}
ns=[a for a in A if a['series_id']=='naruto-shippuden']
afg=[a for a in ns if a['source']=='afg']
print('NS anchors by source',collections.Counter(a['source'] for a in ns))
print('NS afg created_at',collections.Counter(a['created_at'] for a in afg))
print('NS newest anchor overall',max(a['created_at'] for a in ns))
p=P['naruto-shippuden']; print('NS page',p['changed_at'],p['fetched_at'],p['last_modified'])
cur=[a for a in ns if a['source'] in ('manual','wiki')]
print('NS curated below 281',[(a['episode'],a['chapter'],a['source'],a['created_at']) for a in cur if a['chapter']<281])
eps=p['raw']['episodes']; print('raw ep keys',list(eps[0].keys()))
E={e['number']:e for e in eps}
print('NS staged 1-33',[(n,E[n].get('type'),E[n]['chapters']) for n in range(1,34) if n in E])
# simulate syncAnchors
types={e['number']:e['type'] for e in L('eps_ns')}
cand=[]
for e in sorted(eps,key=lambda e:e['number']):
  ml=[c for c in e['chapters'] if float(c).is_integer()]
  if not ml: continue
  cand.append({'episode':e['number'],'chapter':max(ml)})
n=len(cand); lis=[1]*n; prev=[-1]*n; best=0
for i in range(1,n):
  for j in range(i):
    if cand[j]['chapter']<=cand[i]['chapter'] and lis[j]+1>lis[i]: lis[i]=lis[j]+1; prev[i]=j
  if lis[i]>lis[best]: best=i
keep=set(); i=best
while i>=0:
  keep.add(i)
  if prev[i]==-1: break
  i=prev[i]
kept=[c for k,c in enumerate(cand) if k in keep]
print('candidates',n,'after spike',len(kept),'kept<=31',[c['episode'] for c in kept if c['episode']<=31])
print('dropped by spike',[ (c['episode'],c['chapter']) for k,c in enumerate(cand) if k not in keep][:20])
prot={c['episode'] for c in cur}
def cons(a,cs): return all((a['chapter']<=c['chapter']) if a['episode']<c['episode'] else (a['chapter']>=c['chapter']) if a['episode']>c['episode'] else True for c in cs)
rows=[a for a in kept if types.get(a['episode']) in (None,'canon','mixed') and a['episode'] not in prot]
pre_cons=rows
rows=[a for a in rows if cons(a,cur)]
stored={a['episode']:a['chapter'] for a in afg}
pred={a['episode']:a['chapter'] for a in rows}
print('predicted',len(pred),'stored',len(stored),'equal',pred==stored)
blocked=[a['episode'] for a in pre_cons if not cons(a,cur)]
print('blocked by consistency',blocked)
print('blockers for <=31', sorted({c['episode'] for a in pre_cons if a['episode']<=31 for c in cur if not cons(a,[c])}))
others=[a for a in cur if a['episode'] not in (119,120)]
print('without 119/120, eps<=31 written:',len([a for a in pre_cons if a['episode']<=31 and cons(a,others)]))
print('ep28 type',types.get(28),'ep8 type',types.get(8))
# kowloon
k=[a for a in A if a['series_id']=='kowloon-generic-romance']
print('KGR anchors',sorted((a['episode'],a['chapter'],a['source'],a['created_at'][:19]) for a in k))
pk=P['kowloon-generic-romance']; Ek={e['number']:e for e in pk['raw']['episodes']}
print('KGR staged 10-13',[(n,Ek[n].get('type'),Ek[n]['chapters']) for n in range(10,14) if n in Ek], 'changed_at',pk['changed_at'])
# pages changed
G=L('afg_pages'); ch=sorted(g['changed_at'] for g in G if g['changed_at'])
print('pages',len(G),'null changed',sum(1 for g in G if not g['changed_at']),'min changed',ch[0])
print('changed 09-04..09-20',sum(1 for c in ch if '2026-09-04'<=c[:10]<='2026-09-20'),'before 09-04',sum(1 for c in ch if c[:10]<'2026-09-04'))
print('RUN1781',L('run1781'))
R=L('runs'); print('killed counters',[(r['id'],r['fetched'],r['changed']) for r in R if r['status']!='ok'])
print('flags4083',[(f['series_key'],f['kind'],f['status']) for f in L('flags_4083')])
