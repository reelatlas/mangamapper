import json, sys
want={'kowloon-generic-romance':(9,13),'hajime-no-ippo-the-fighting':(100,127),'haikyu':(60,75),'boruto-naruto-next-generations':(216,222),'ayakashi-triangle':(8,12)}
for l in open(sys.argv[1]):
    if not l.startswith('{'): continue
    a=json.loads(l); r=want.get(a['series_id'])
    if r and r[0]<=a['episode']<=r[1]: print(a['series_id'],a['episode'],a['chapter'],a['source'],a['created_at'][:19])
