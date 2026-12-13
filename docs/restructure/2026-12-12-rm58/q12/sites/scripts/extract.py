# Every citation of a site, one line each, from the six live tables, the rulings and the verdict files.
import json,re,sys,glob,os,collections
P=sys.argv[1]; REPO='/Users/sean/Projects/mangamapper'
URL=re.compile(r'https?://[^\s\)\]\}"\'<>,;`|]+')
DOM=re.compile(r'(?<![\w/.@-])((?:[a-z0-9-]+\.)+(?:com|org|net|jp|io|tv|wiki|co|info|me|fr|de|es|it|moe|kr|cn|tw|uk|ru))(?![\w-])',re.I)
TWO={'org.cn','co.id','com.hk','or.kr','gr.jp','ed.jp','lg.jp','co.jp','or.jp','ne.jp','ac.jp','go.jp','co.uk','com.br','com.au','co.kr','com.cn','com.tw','com.mx'}
def reg(host):
  h=host.lower().split(':')[0].strip('.')
  if h.startswith('www.'): h=h[4:]
  p=h.split('.')
  if len(p)>=3 and '.'.join(p[-2:]) in TWO: return '.'.join(p[-3:]),h
  return '.'.join(p[-2:]),h
out=open(f'{P}/data/citations.jsonl','w')
def emit(**k): out.write(json.dumps(k,ensure_ascii=False)+'\n')
def rows(t):
  for l in open(f'{P}/data/{t}.jsonl'):
    if l.startswith('{'): yield json.loads(l)
def scan_text(txt):
  found=[]
  for m in URL.finditer(txt):
    u=m.group(0).rstrip('.')
    host=re.sub(r'^https?://','',u).split('/')[0]
    found.append(('url',u,host))
  stripped=URL.sub(' ',txt)
  have={reg(h)[0] for _,_,h in found}; seen=set()
  for m in DOM.finditer(stripped):
    b=m.group(1).lower()
    if b in ('ja.wiki','en.wiki') or reg(b)[0] in have or b in seen: continue  # our shorthand, or a site this text already links
    seen.add(b); found.append(('bare',m.group(1),m.group(1)))
  # one citation per distinct URL in one text
  out=[]; u=set()
  for f in found:
    if f[1] in u: continue
    u.add(f[1]); out.append(f)
  return [f for f in out if f[2].lower()!='www']
STORE={'chapter_anchors':'anchors','episode_annotations':'annotations','episode_correspondence':'correspondence','volume_boundaries':'boundaries','watch_order_entries':'watch_order','series_arcs':'arcs'}
for t,store in STORE.items():
  for r in rows(t):
    sid=r.get('series_id') or (f"manga:{r['manga_anilist_id']}" if r.get('manga_anilist_id') else None)
    ref=f"{t}:{sid}:{r.get('episode',r.get('volume',r.get('position',r.get('ordinal'))))}"
    date=(r.get('created_at') or '')[:10] or None
    for col,v in r.items():
      if not isinstance(v,str) or col in ('series_id','created_at'): continue
      for how,u,host in scan_text(v):
        site,h=reg(host)
        fact={'anchors':f"anchor ({r.get('source')})",'annotations':f"annotation ({r.get('kind')})",'watch_order':f"watch order ({r.get('kind')})"}.get(store,store)
        if col.startswith('continue'): fact=f"continue point ({r.get('continue_kind')})"
        emit(site=site,host=h,url=u,how=how,store=store,col=col,fact=fact,date=date,series=sid,ref=ref)
  if t=='volume_boundaries':
    for r in rows(t):
      sid=f"manga:{r['manga_anilist_id']}"
      src=r.get('source')
      emit(site={'wikipedia':'wikipedia.org'}.get(src,f'source:{src}'),host=None,url=r.get('source_page'),how='source-column',store='boundaries',col='source',fact='volume boundary',date=(r.get('created_at') or '')[:10],series=sid,ref=f"volume_boundaries:{sid}:{r['volume']}")
# rulings: URLs inside a cite array, with the entry's seriesId and ruledOn
for f in sorted(glob.glob(f'{REPO}/scripts/ingest/lib/rulings/*.ts')):
  if f.endswith('.test.ts'): continue
  s=open(f).read(); name=os.path.basename(f)[:-3]
  for m in re.finditer(r'\bcite:\s*\[',s):
    i=m.end(); depth=1
    while depth and i<len(s):
      depth+= {'[':1,']':-1}.get(s[i],0); i+=1
    arr=s[m.end():i-1]
    before=s[max(0,m.start()-6000):m.start()]
    after=s[i:i+400]
    sids=re.findall(r"seriesId:\s*'([^']+)'",before); sid=sids[-1] if sids else None
    # a key-shaped series id ('naruto': {) when no seriesId field
    if not sid:
      k=re.findall(r"\n\s*'([a-z0-9-]+)':\s*\{",before); sid=k[-1] if k else None
    don=re.findall(r"ruledOn:\s*'(\d{4}-\d\d-\d\d)'",before.split('{')[-1]+after.split('}')[0])
    line=s[:m.start()].count('\n')+1
    for how,u,host in scan_text(arr):
      if how!='url': continue
      site,h=reg(host)
      emit(site=site,host=h,url=u,how=how,store='rulings',col=f'{name}.cite',fact=f'ruling ({name})',date=don[0] if don else None,series=sid,ref=f'rulings/{name}.ts:{line}')
# verdict files: every URL, by top-level section
added={}; d=None
for l in open(f'{P}/data/git_added.txt'):
  l=l.strip()
  if l.startswith('DATE '): d=l[5:]
  elif l: added[l]=d   # log is newest first; the last write is the first add
for f in sorted(glob.glob(f'{REPO}/scripts/ingest/research/batch*/out/*.json')):
  rel=os.path.relpath(f,REPO); doc=json.load(open(f)); sid=doc.get('series_id')
  def walk(x,top):
    if isinstance(x,dict):
      for k,v in x.items(): walk(v,top if top else k)
    elif isinstance(x,list):
      for v in x: walk(v,top)
    elif isinstance(x,str):
      for how,u,host in scan_text(x):
        if how!='url': continue
        site,h=reg(host)
        emit(site=site,host=h,url=u,how=how,store='verdicts',col=top,fact=f'verdict ({top})',date=added.get(rel),series=sid,ref=rel)
  walk(doc,None)
out.close()
