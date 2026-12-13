# The part of audit-ui-truth.ts#verdict (lines 1213-1224) that the live series and
# chapter_anchors columns alone can decide. NOT decided here: 'mapping not full'
# (classes.ok_full) and 'open: ...' (the OPEN_CLASSES census items) -- those need the audit run.
import json, sys, collections
d=sys.argv[1]
def load(p): return [json.loads(l) for l in open(p) if l.strip().startswith('{')]
series=load(d+'/series.jsonl'); anchors=load(d+'/anchors.jsonl')
NO_INSTRUMENT={'original','visual_novel','video_game'}  # source-kinds.ts: original (no source) and unit 'none'
researched={a['series_id'] for a in anchors if a['source'] not in ('afg','mu','afg-continua')}
out=collections.Counter(); keep=[]
for r in series:
    st=r.get('source_type')
    if r['status']!='finished': why='anime '+str(r['status'])
    elif not st or st=='other': why='source kind '+str(st)
    elif st in NO_INSTRUMENT: why=None
    elif r['manga_status']!='finished': why='source '+str(r['manga_status'])
    elif r['id'] not in researched: why='no research/manual-tier anchor'
    else: why=None
    out[why or 'passes the columns-only part']+=1
    if why is None: keep.append({'series_id':r['id'],'source_type':st,'instrument': st not in NO_INSTRUMENT})
for k,v in out.most_common(): print('prefilter', k, v)
print('prefilter passing no-instrument', sum(1 for k in keep if not k['instrument']))
print('prefilter passing with-instrument', sum(1 for k in keep if k['instrument']))
with open(d+'/prefilter.jsonl','w') as f:
    for k in keep: f.write(json.dumps(k)+'\n')
src=collections.Counter(a['source'] for a in anchors)
for k,v in src.most_common(): print('anchor source', k, v)
