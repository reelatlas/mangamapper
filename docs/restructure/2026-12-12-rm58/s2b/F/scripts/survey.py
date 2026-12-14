import json, glob, re, collections
R='/Users/sean/Projects/mangamapper/scripts/ingest/research'
files=sorted(glob.glob(R+'/batch*/out*/**/*.json',recursive=True))
print('files',len(files)); bad=0; nosid=0; rkeys=collections.Counter(); akeys=collections.Counter(); dirs=collections.Counter()
for f in files:
    dirs[f.split('/research/')[1].split('/')[0]+'/'+f.split('/research/')[1].split('/')[1]]+=1
    try: d=json.load(open(f))
    except Exception as e: bad+=1; print('bad',f,e); continue
    if not isinstance(d,dict): print('notdict',f,type(d)); continue
    if not d.get('series_id'): nosid+=1; print('nosid',f)
    for rp in d.get('repairs') or []: rkeys[tuple(sorted(rp.keys())) if isinstance(rp,dict) else type(rp).__name__]+=1
    for a in d.get('anchors') or []: akeys['end_chapter' in a]+=1
print(dirs); print('bad',bad,'nosid',nosid); print('anchor has end_chapter',akeys)
for k,v in rkeys.most_common(): print(v,k)
