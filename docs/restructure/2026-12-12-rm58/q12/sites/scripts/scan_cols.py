import json,re,sys,collections
P=sys.argv[1]
url=re.compile(r'https?://[^\s\)\]\}"\'<>,;]+')
dom=re.compile(r'\b(?:[a-z0-9-]+\.)+(?:com|org|net|jp|io|tv|wiki|co|info|me|fr|de|es|it|moe)\b',re.I)
for t in ['chapter_anchors','episode_annotations','episode_correspondence','volume_boundaries','watch_order_entries','series_arcs']:
  c=collections.Counter(); d=collections.Counter(); n=0
  for l in open(f'{P}/data/{t}.jsonl'):
    l=l.strip()
    if not l.startswith('{'): continue
    r=json.loads(l); n+=1
    for k,v in r.items():
      if isinstance(v,str):
        if url.search(v): c[k]+=1
        elif dom.search(v): d[k]+=1
  print(t,n,'url-cols',dict(c),'bare-domain-cols',dict(d))
