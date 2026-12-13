# Per-batch counts: anchors with <2 sources, anime-only-canon type corrections, END != last listed chapter. Usage: python3 -I perbatch.py <repo> <out>
import sys, json, glob, re, collections, os
repo, out = sys.argv[1], sys.argv[2]
rows = collections.defaultdict(collections.Counter)
def last(s):
    s = re.sub(r'\([^)]*\)', '', str(s))
    parts = [p.strip() for p in s.split(',') if re.search(r'\d', p)]
    if not parts: return None
    nums = re.findall(r'\d+(?:\.\d+)?', parts[-1])
    return float(nums[-1]) if nums else None
for f in sorted(glob.glob(os.path.join(repo, 'scripts/ingest/research/batch*/out/*.json'))):
    b = f.split('/research/')[1].split('/')[0]
    try: v = json.load(open(f))
    except Exception: continue
    if not isinstance(v, dict): continue
    for a in v.get('anchors') or []:
        if not isinstance(a, dict): continue
        rows[b]['anchors'] += 1
        if len(a.get('sources') or []) < 2: rows[b]['lt2'] += 1
        l = last(a.get('chapters_adapted')) if a.get('chapters_adapted') else None
        try: e = float(a.get('end_chapter'))
        except Exception: e = None
        if l is not None and e is not None and l != e: rows[b]['end_ne_last_listed'] += 1
    for t in v.get('type_corrections') or []:
        if isinstance(t, dict) and t.get('type') == 'anime-only-canon': rows[b]['aoc'] += 1
tot = collections.Counter()
with open(out, 'w') as o:
    for b in sorted(rows, key=lambda s: int(re.sub(r'\D', '', s))):
        o.write(f"batch {b} " + ' '.join(f"{k}={n}" for k, n in sorted(rows[b].items())) + "\n"); tot.update(rows[b])
    o.write("total " + ' '.join(f"{k}={n}" for k, n in sorted(tot.items())) + "\n")
