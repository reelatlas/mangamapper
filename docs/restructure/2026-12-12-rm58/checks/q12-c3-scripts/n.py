import json,collections
D='data/'
L=lambda f:[json.loads(l) for l in open(D+f)]
S={s['id']:s for s in L('series.jsonl')}
A=L('anchors.jsonl'); E=L('episodes.jsonl')
nonmu=collections.defaultdict(float)
for a in A:
    if a['source']!='mu' and a['chapter'] is not None: nonmu[a['series_id']]=max(nonmu[a['series_id']],a['chapter'])
lk=[s for s in S.values() if s['latest_known_chapters'] is not None]
below=[(s['id'],s['latest_known_chapters'],nonmu[s['id']]) for s in lk if nonmu.get(s['id'],0)>s['latest_known_chapters']]
print('N26 with latest_known',len(lk),'below nonmu max',len(below),below)
mx=collections.defaultdict(lambda:-1)
for e in E: mx[e['series_id']]=max(mx[e['series_id']],e['number'])
over=[]
for sid,m in mx.items():
    s=S.get(sid); 
    if not s: continue
    ref=max(s['aired_episodes'] or 0,s['total_episodes'] or 0)
    if m>ref: over.append((sid,m,s['aired_episodes'],s['total_episodes'],m-ref))
print('N1 series with rows',len(mx),'overshoot',len(over),over)
bc=[e for e in E if e['series_id']=='black-clover' and e['number']>170]
print('black-clover >170 minted_by',collections.Counter(e['minted_by'] for e in bc), 'max',max(e['number'] for e in E if e['series_id']=='black-clover'))
def disp(s):
    t,l=s['total_chapters'],s['latest_known_chapters']
    return l if (t is not None and l is not None and l<t and l>=t*0.8) else t
hits=[(a['series_id'],a['episode'],a['chapter'],disp(S[a['series_id']]),a['source']) for a in A if a['series_id'] in S and disp(S[a['series_id']]) is not None and a['chapter'] is not None and a['chapter']>disp(S[a['series_id']])]
print('anchors',len(A),'above display total',hits)
fr=collections.Counter(a['source'] for a in A if a['chapter'] is not None and a['chapter']!=int(a['chapter']))
print('fractional',fr,[(a['series_id'],a['chapter']) for a in A if a['chapter'] is not None and a['chapter']!=int(a['chapter'])])
for sid in ['soul-eater-not','orient','ajin-demi-human','space-adventure-cobra','that-time-i-got-reincarnated-as-a-slime','dr-stone']:
    s=S.get(sid)
    if not s: print('missing',sid,[k for k in S if sid.split('-')[0] in k][:5]); continue
    an=sorted([(a['episode'],a['chapter'],a['source']) for a in A if a['series_id']==sid])
    print(sid,{k:s[k] for k in ['status','total_chapters','latest_known_chapters','manga_anilist_id']},'anchors',len(an),'srcs',set(x[2] for x in an),'top nonmu',max([x for x in an if x[2]!='mu'],key=lambda x:x[1],default=None),'disp',disp(s))
