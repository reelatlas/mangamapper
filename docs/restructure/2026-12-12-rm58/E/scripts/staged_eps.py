# usage: staged_eps.py <all_afg_pages.jsonl> slug=lo-hi ...   prints the staged AFG chapters of those episodes
import json, sys
want={}
for a in sys.argv[2:]:
    s,r=a.rsplit('=',1); lo,hi=r.split('-'); want[s]=(int(lo),int(hi))
for l in open(sys.argv[1]):
    if not l.startswith('{'): continue
    p=json.loads(l); r=want.get(p['slug'])
    if r and p.get('raw'):
        for e in p['raw']['episodes']:
            if r[0]<=e['number']<=r[1]: print('staged', p['slug'], e['number'], e['type'], e['chapters'])
