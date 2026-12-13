import json,sys
P=sys.argv[1]
rows=[json.loads(l) for l in open(f'{P}/rows.jsonl')]
byid={r['id']:r for r in rows}
sites=[json.loads(l) for l in open(f'{P}/sites.jsonl')]
DOCS={'fandom.com':['s-1','s-3','s-20'],'wikipedia.org':['s-4','s-8','s-9','s-24'],'animefillerguide.com':['s-18','s-3','s-11'],
 'animefillerlist.com':['s-19','s-7'],'mangadex.org':['s-12','s-23'],'detectiveconanworld.com':['s-22'],'syoboi.jp':['s-10'],
 'omoi.com':['s-13'],'mechacomic.jp':['s-13'],'ytv.co.jp':['s-14'],'b-ch.com':['s-14'],'conanwiki.org':['s-15'],'archive.org':['s-16','s-41'],
 'programming-cafe.com':['s-17'],'opwiki.org':['s-21'],'myanimelist.net':['s-24'],'anilist.co':['s-7'],'mangaupdates.com':['s-8'],'reddit.com':['s-6']}
lines=[]; n=100; rowof={}
for s in sites:
  ln=f"site {s['site']} cited {s['cited']} in {json.dumps(s['in'])} series {s['series']} first {s['first']} last {s['last']} class {s['class']}"
  lines.append(ln); rid=f's-{n}'; n+=1; rowof[s['site']]=rid
  rows.append(dict(id=rid,q=12,claim=f"{s['site']} is cited {s['cited']} times across {s['series']} series, classed {s['class']}.",kind='data',source=f'{P}/scripts/attach.py',line=None,quote=ln,saved=f'{P}/data/site_counts.txt',read_by=None,date='2026-12-12',level='measured',check=f'count {s["site"]} in {P}/data/citations.jsonl'))
  d=DOCS.get(s['site'],[])
  s['our_docs_say']=byid[d[0]]['quote'] if d else None
  s['rows']=[rid]+d
open(f'{P}/data/site_counts.txt','w').write('\n'.join(lines)+'\n')
open(f'{P}/sites.jsonl','w').write(''.join(json.dumps(s,ensure_ascii=False)+'\n' for s in sites))
one=[json.loads(l) for l in open(f'{P}/oneoffs.jsonl')]
for o in one: o['rows']=[rowof[o['site']]]
open(f'{P}/oneoffs.jsonl','w').write(''.join(json.dumps(o,ensure_ascii=False)+'\n' for o in one))
open(f'{P}/rows.jsonl','w').write(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in rows))
print(len(rows),len(sites),len(one))
