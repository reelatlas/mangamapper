# Part 1 (the list): every provenance column in the live tables, each stored value with its count.
import json, collections, sys
D = sys.argv[1]
def load(n): return [json.loads(l) for l in open(f'{D}/data/{n}.jsonl')]
cols = {
 'chapter_anchors': ['source', 'continue_source'],
 'episodes': ['minted_by'],
 'episode_annotations': ['origin', 'basis'],
 'watch_order_entries': ['origin', 'standing'],
 'series_arcs': ['origin'],
 'episode_correspondence': ['origin'],
 'ingest_fractionals': ['source', 'disposition'],
 'volume_boundaries': ['source'],
 'series_external_ids': ['source'],
 'related_work_external_ids': ['source', 'registered_by'],
 'source_map': ['match_method', 'confidence', 'verified', 'disposition'],
 'ingest_flags': ['source'],
 'ingest_runs': ['source'],
}
def key(t, r):
    if 'series_id' in r and 'episode' in r: return f"{r['series_id']}#{r['episode']}"
    if 'series_id' in r and 'number' in r: return f"{r['series_id']}#{r['number']}"
    for k in ('series_id', 'manga_anilist_id', 'anilist_id', 'afl_slug', 'id'):
        if k in r: return str(r[k])
out = open(f'{D}/rows.jsonl', 'a')
for t, cs in cols.items():
    rows = load(t)
    for c in cs:
        cnt = collections.Counter(); ex = collections.defaultdict(list)
        for r in rows:
            v = r.get(c)
            if isinstance(v, (dict, list)): v = json.dumps(v)
            if c == 'basis' and v is not None: v = v[:60]  # basis is free text: grouped by its first 60 characters
            cnt[v] += 1
            if len(ex[v]) < 3: ex[v].append(key(t, r))
        distinct = len(cnt)
        for v, n in cnt.most_common(None if distinct <= 40 else 25):
            out.write(json.dumps({'part': 'list', 'source': v, 'table': t, 'column': c, 'rows': n,
              'compared_with': None, 'same': None, 'differ': None,
              'rule': f'count of {t} rows whose {c} is this value as stored' + (' (first 60 characters)' if c == 'basis' else ''),
              'examples': ex[v], 'table_rows': len(rows), 'distinct_values': distinct}) + '\n')
        print(t, c, 'rows', len(rows), 'distinct', distinct, dict(cnt.most_common(12)))
