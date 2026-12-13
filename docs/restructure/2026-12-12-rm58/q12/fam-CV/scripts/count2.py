"""fam-CV second pass: the open rows, null kinds, post_series against totals, null volumes inside a table."""
import json, sys, collections, os
D = os.path.join(sys.argv[1], 'data')
def load(n):
    return [json.loads(l) for l in open(os.path.join(D, n)) if l.strip().startswith('{')]
A = load('anchors.jsonl'); B = load('bounds.jsonl'); E = load('episodes.jsonl'); S = load('series.jsonl')
ser = {s['id']: s for s in S}
typ = {(e['series_id'], e['number']): e['type'] for e in E}
by = collections.defaultdict(list)
for a in A:
    if a['chapter'] is not None and typ.get((a['series_id'], a['episode'])) in (None, 'canon', 'mixed'):
        by[a['series_id']].append(a)
for v in by.values(): v.sort(key=lambda a: a['episode'])
opens = [a for a in A if a['continue_kind'] == 'open']
mech = collections.Counter(); src = collections.Counter(); ex = []
for a in opens:
    rows = by.get(a['series_id'], [])
    nxt = next((r for r in rows if r['episode'] > a['episode']), None)
    m = 'next START = END' if nxt and nxt['start_chapter'] is not None and float(nxt['start_chapter']) == float(a['chapter']) else 'other (page-partial span or curated)'
    mech[(a['continue_source'], m)] += 1; src[(a['continue_source'], a['source'])] += 1
    if m.startswith('next') and a['source'] == 'afg' and len(ex) < 3:
        ex.append(f"{a['series_id']} ep {a['episode']} span {a['chapters_adapted']!r} END {a['chapter']} continue {a['continue_chapter']}; ep {nxt['episode']} span {nxt['chapters_adapted']!r} START {nxt['start_chapter']}")
print(f"open rows {len(opens)}")
for k, v in mech.most_common(): print(f"open by mechanism {k[0]} / {k[1]}: {v}")
for k, v in src.most_common(): print(f"open by continue_source / anchor source {k[0]} / {k[1]}: {v}")
for e in ex: print(f"  open example {e}")
openser = len({a['series_id'] for a in opens}); print(f"series with an open row {openser}")
for a in [a for a in A if a['continue_chapter'] is not None and a['continue_kind'] is None]:
    s = ser.get(a['series_id'], {})
    print(f"null kind: {a['series_id']} ep {a['episode']} END {a['chapter']} continue {a['continue_chapter']} source {a['continue_source']} mapping_mode {s.get('mapping_mode')} type {typ.get((a['series_id'], a['episode']))}")
ps = [a for a in A if a['continue_kind'] == 'post_series']
over = [a for a in ps if (ser.get(a['series_id'], {}).get('total_chapters') or 0) and a['continue_chapter'] > ser[a['series_id']]['total_chapters'] + 1]
print(f"post_series rows {len(ps)}; above total_chapters + 1: {len(over)}")
for a in over[:3]: print(f"  post_series over total: {a['series_id']} ep {a['episode']} continue {a['continue_chapter']} total {ser[a['series_id']]['total_chapters']}")
notfin = [a for a in ps if ser.get(a['series_id'], {}).get('status') != 'finished']
print(f"post_series rows on a series not finished: {len(notfin)}")
byM = collections.defaultdict(list)
for b in B: byM[b['manga_anilist_id']].append(b)
mangaOf = {s['id']: s['manga_anilist_id'] for s in S}
cov = collections.Counter(); exs = []
for a in A:
    if a['volume'] is not None or a['chapter'] is None: continue
    rs = byM.get(mangaOf.get(a['series_id']))
    if not rs: continue
    tv = next((b['volume'] for b in rs if a['chapter'] >= b['chapter_start'] and (b['chapter_end'] is None or a['chapter'] <= b['chapter_end'])), None)
    cov['covered' if tv is not None else 'outside the table'] += 1
    if tv is not None and len(exs) < 3: exs.append(f"{a['series_id']} ep {a['episode']} ch {a['chapter']} table v{tv} source {a['source']}")
print("null stored volume, table exists: " + ", ".join(f"{k}={v}" for k, v in cov.items()))
for e in exs: print(f"  null-volume covered example {e}")
