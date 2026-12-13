import json,collections
L=lambda f:[json.loads(l) for l in open('data/'+f)]
sm={r['afl_slug']:r for r in L('source_map.jsonl')}
al={r['anilist_id']:r for r in L('al16.jsonl')}
for r in L('afl16.jsonl'):
    a=al.get(sm[r['slug']]['anilist_id'],{}); n=len(r['eps'] or [])
    print(r['slug'],'afl eps',n,'al eps',a.get('episodes'),a.get('status'),'under60',a.get('episodes') is not None and n<a['episodes']*0.6)
vb=L('vb-slime.jsonl'); print('slime vb max chapter_end',max([v['chapter_end'] or 0 for v in vb],default=None),'rows',len(vb))
R=L('relations.jsonl'); print('self pairs',sum(1 for r in R if r['from_series']==r['to_series']))
pairs=collections.defaultdict(set)
for r in R: pairs[(r['from_series'],r['to_series'])].add(r['kind'])
print('ordered pairs',len(pairs),'ordered pairs with reverse',sum(1 for k in pairs if (k[1],k[0]) in pairs))
afl={r['slug']:r for r in L('afl.jsonl')}
act=[r['afl_slug'] for r in L('source_map.jsonl') if r['disposition']=='active']
print('dispositions',collections.Counter(r['disposition'] for r in L('source_map.jsonl')))
import datetime
now=datetime.datetime(2026,12,13,6,41,tzinfo=datetime.timezone.utc)
old=[s for s,r in afl.items() if (now-datetime.datetime.fromisoformat(r['fetched_at'].replace('Z','+00:00'))).days>8]
print('afl pages',len(afl),'older than 8d',len(old),'active',len(act),'old&active',[s for s in old if s in act])
