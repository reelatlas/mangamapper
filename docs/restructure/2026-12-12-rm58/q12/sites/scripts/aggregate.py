import json,sys,collections,re,runpy
P=sys.argv[1]
C=runpy.run_path(f'{P}/scripts/classes.py')['C']
cits=[json.loads(l) for l in open(f'{P}/data/citations.jsonl')]
trunc={(t['ref'],t['url']):t['fold'] for t in json.load(open(f'{P}/data/truncated.json'))}
CONV=re.compile(r'where-?does|leaves?-off|what-(manga-)?chapter|chapters?-adapted|dokomade|tsuzuki|continued|which-chapter|episode-to-chapter|anime-end|-ending-|ends?-in-the-manga|filler',re.I)
keep=[];dropped=collections.Counter()
for c in cits:
  if c['site'].startswith('source:'): dropped[c['site']]+=1; continue
  k=(c['ref'],c['url'])
  if k in trunc:
    if trunc[k] is None: dropped['truncated, no site']+=1; continue
    c=dict(c,site=trunc[k],truncated=True)
  keep.append(c)
by=collections.defaultdict(list)
for c in keep: by[c['site']].append(c)
out=open(f'{P}/sites.jsonl','w'); one=open(f'{P}/oneoffs.jsonl','w'); tally=collections.Counter(); summary=[]
for site,cs in sorted(by.items(),key=lambda x:-len(x[1])):
  ins=collections.Counter(c['store'] for c in cs)
  facts=collections.Counter(c['fact'] for c in cs)
  dates=sorted(c['date'] for c in cs if c['date'])
  series={c['series'] for c in cs if c['series']}
  if site in C: cls,frm=C[site]
  else:
    urls=[c['url'] for c in cs if c['how']=='url']
    n=sum(1 for u in urls if CONV.search(u))
    if urls and n*2>len(urls): cls,frm='list-site',f'{n} of {len(urls)} of its URLs are shaped as an episode-to-chapter or where-it-ends conversion; no class word of ours names it'
    else: cls,frm='unknown',f'no class word of ours names it and {n} of {len(urls)} of its URLs are conversion-shaped'
  rec=dict(site=site,cited=len(cs),**({'wikis':len({c['host'] for c in cs if c['host'] and c['host'].endswith('.fandom.com')})} if site=='fandom.com' else {}),
           **{'in':dict(ins)},facts=[f'{k}: {v}' for k,v in facts.most_common(6)],first=dates[0] if dates else None,last=dates[-1] if dates else None,
           series=len(series),**{'class':cls},class_from=frm,our_docs_say=None,rows=[])
  tally[cls]+=1
  summary.append(rec)
  if len(cs)<=3:
    for c in cs: one.write(json.dumps(dict(site=site,series=c['series'],row=c['ref'],store=c['store'],url=c['url'],date=c['date'],rows=[]),ensure_ascii=False)+'\n')
for r in summary: out.write(json.dumps(r,ensure_ascii=False)+'\n')
cit_by_class=collections.Counter()
for r in summary: cit_by_class[r['class']]+=r['cited']
print('kept',len(keep),'dropped',dict(dropped),'sites',len(summary))
print('class sites',dict(tally)); print('class citations',dict(cit_by_class))
print('oneoff sites',sum(1 for r in summary if r['cited']<=3))
