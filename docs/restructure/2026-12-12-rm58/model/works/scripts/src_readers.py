import os, re, sys
SRC, OUT = sys.argv[1], sys.argv[2]
terms = ['series_components', 'season_order', 'watch_position', 'series_relations', "from('franchises", 'related_work_external_ids', "'standing'", 'source_relation', '.format', 'permanence']
hits = {t: [] for t in terms}
for root, _, files in os.walk(SRC):
    for f in files:
        if not f.endswith(('.ts', '.tsx')) or '.test.' in f: continue
        p = os.path.join(root, f); rel = os.path.relpath(p, SRC)
        if rel.startswith('integrations/supabase/types.ts'): continue
        for i, line in enumerate(open(p, encoding='utf-8'), 1):
            for t in terms:
                if t in line: hits[t].append(f'{rel}:{i}')
with open(OUT, 'w') as o:
    for t in terms:
        s = f'src readers of {t} (excluding tests and generated types): {len(hits[t])} {" ".join(hits[t][:8])}'
        print(s); o.write(s + '\n')
