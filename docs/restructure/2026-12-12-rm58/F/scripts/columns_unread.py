"""For each column of the canonical (page-facing) tables, does its name appear as a whole word in any census script?
Args: schema.jsonl, then the census script paths. A name appearing is NOT proof a class checks it (it may only be selected);
a name absent is strong evidence no census script reads it by that name (a lib function could still read it)."""
import json, re, sys
schema, files = sys.argv[1], sys.argv[2:]
texts = {f.rsplit('/', 1)[-1]: open(f, encoding='utf8').read() for f in files}
CANON = ['series', 'episodes', 'chapter_anchors', 'series_components', 'episode_annotations', 'volume_boundaries',
         'watch_order_entries', 'series_scopes', 'series_relations', 'series_arcs', 'episode_correspondence', 'franchises']
cols = {}
for l in open(schema):
    r = json.loads(l)
    if r['table'] in CANON:
        cols.setdefault(r['table'], []).append(r['column'])
for t in CANON:
    for c in cols.get(t, []):
        hits = [n for n, s in texts.items() if re.search(r'(?<![A-Za-z0-9_])' + re.escape(c) + r'(?![A-Za-z0-9_])', s)]
        print(f"{t}.{c}\t{'UNREAD' if not hits else 'read:' + ','.join(hits)}")
