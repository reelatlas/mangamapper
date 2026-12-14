import json, glob, re, collections, os
R='/Users/sean/Projects/mangamapper/scripts/ingest/research'
def bnum(f): return int(re.search(r'/batch(\d+)/',f).group(1))
files=sorted(glob.glob(R+'/batch*/out*/**/*.json',recursive=True), key=lambda f:(bnum(f),f))
files=[f for f in files if 14<=bnum(f)<=25]
rows={(r['series_id'],r['episode']):r for r in map(json.loads,open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl'))}
def num(x):
    try: v=float(x); return int(v) if v==int(v) else v
    except: return None
def eps(rp):
    if 'episode' in rp: e=rp['episode']; return [num(e)] if num(e) is not None else []
    return [num(e) for e in rp.get('episodes') or [] if num(e) is not None]
END_FIELDS_STRICT={'end_chapter','chapter'}
END_FIELDS_LOOSE={'end_chapter','chapter','anchor.end_chapter'}
def run(fields, mode):
    latest={}  # (sid,ep) -> dict(file, end, src)
    for f in files:
        d=json.load(open(f)); sid=d['series_id']; rel=f.split('/research/')[1]
        per={}
        for a in d.get('anchors') or []:
            e=num(a.get('episode'))
            if e is None: continue
            per[e]={'file':rel,'end':num(a.get('end_chapter')),'how':'anchors','anchor':a}
        rep={}
        for rp in d.get('repairs') or []:
            if rp.get('field') in fields and (rp.get('target') in (None,'anchor','chapter_anchors')):
                for e in eps(rp): rep[e]=num(rp.get('new'))
        if mode=='anchor-file':   # latest file with an anchors[] entry; its own repairs override
            for e,v in per.items():
                if e in rep: v=dict(v,end=rep[e],how='repair')
                latest[(sid,e)]=v
        else:  # latest file with an anchor OR a repair
            for e in set(per)|set(rep):
                v=per.get(e) or {'file':rel,'end':None,'how':'repair-only','anchor':None}
                if e in rep: v=dict(v,end=rep[e],how='repair' if e in per else 'repair-only')
                latest[(sid,e)]=v
    ver={k:v for k,v in latest.items() if k in rows and rows[k]['source']=='manual' and v['end'] is not None and rows[k]['chapter']==v['end']}
    return latest, ver
for fields in (END_FIELDS_STRICT,END_FIELDS_LOOSE):
    for mode in ('anchor-file','any-file'):
        latest,ver=run(fields,mode)
        print(sorted(fields),mode,'keys',len(latest),'matched rows',sum(k in rows for k in latest),'verified',len(ver),'via repair',sum(v['how']!='anchors' for v in ver.values()))
latest,ver=run(END_FIELDS_STRICT,'anchor-file')
json.dump({f'{k[0]}#{k[1]}':{'end':v['end'],'file':v['file'],'how':v['how']} for k,v in ver.items()},open('c7_verified.json','w'))
# compare with author's verdict_anchors.json (only for the latest-END choice)
VA=json.load(open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/data/verdict_anchors.json'))
mine={f'{k[0]}#{k[1]}':v for k,v in latest.items()}
d=[(k,VA[k]['end'],mine[k]['end'],VA[k]['file'],mine[k]['file']) for k in VA if k in mine and VA[k]['end']!=mine[k]['end']]
print('author keys',len(VA),'mine',len(mine),'onlyAuthor',len(set(VA)-set(mine)),'onlyMine',len(set(mine)-set(VA)),'END differs',len(d)); print(d[:5])
print(collections.Counter(v['how'] for v in VA.values()))
