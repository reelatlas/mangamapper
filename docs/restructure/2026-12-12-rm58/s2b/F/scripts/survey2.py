import json, glob, collections, re, os
R='/Users/sean/Projects/mangamapper/scripts/ingest/research'
files=sorted(glob.glob(R+'/batch*/out*/**/*.json',recursive=True))
A={json.loads(l)['series_id'] for l in open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl')}
c=collections.Counter(); miss=set(); fnmis=[]
for f in files:
    d=json.load(open(f)); sid=d['series_id']
    if sid not in A: miss.add(sid)
    base=os.path.basename(f)[:-5]
    if not base.startswith(sid): fnmis.append((base,sid))
    for rp in d.get('repairs') or []:
        c[(rp.get('field'),rp.get('target'),rp.get('kind'))]+=1
        if rp.get('series_id') and rp['series_id']!=sid: print('repair other series',f,rp['series_id'])
print('verdict series not in anchors',miss); print('filename not starting with sid',fnmis[:20],len(fnmis))
for k,v in c.most_common(): print(v,k)
