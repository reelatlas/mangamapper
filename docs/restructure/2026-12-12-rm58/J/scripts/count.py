# count distinct values of each fixed-set column; writes data/counts.txt
import json, sys, collections, os
J = sys.argv[1]
spec = {
 'flags.jsonl': ('ingest_flags', ['kind','source','status']),
 'anchors.jsonl': ('chapter_anchors', ['source','continue_kind','continue_source']),
 'episodes.jsonl': ('episodes', ['type','format','minted_by']),
 'runs.jsonl': ('ingest_runs', ['source','status']),
 'series.jsonl': ('series', ['status','format','mapping_mode','permanence','visibility','asterisk_review','source_relation']),
 'source_map.jsonl': ('source_map', ['match_method','disposition']),
 'correspondence.jsonl': ('episode_correspondence', ['alignment','origin']),
}
out = []
for f,(t,cols) in spec.items():
    rows=[]
    for l in open(os.path.join(J,'data',f)):
        l=l.strip()
        if not l or l.startswith('rows '): continue
        try: rows.append(json.loads(l))
        except Exception: pass
    for c in cols:
        cnt = collections.Counter(r.get(c) for r in rows)
        parts = ' '.join(f'{k}={v}' for k,v in sorted(cnt.items(), key=lambda kv:(-kv[1], str(kv[0]))))
        out.append(f'{t}.{c} n={len(rows)} distinct={len(cnt)}: {parts}')
open(os.path.join(J,'data','counts.txt'),'w').write('\n'.join(out)+'\n')
print('\n'.join(out))
