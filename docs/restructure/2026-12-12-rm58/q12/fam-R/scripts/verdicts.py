# Counts fields across stored verdict files (repo, read-only). Usage: python3 -I verdicts.py <repo> <out>
import sys, json, glob, re, collections, os
repo, out = sys.argv[1], sys.argv[2]
files = sorted(glob.glob(os.path.join(repo, 'scripts/ingest/research/batch*/out/*.json')))
c = collections.Counter(); conf = collections.Counter(); tc = collections.Counter(); kinds = collections.Counter()
bybatch = collections.defaultdict(collections.Counter)
ca_mismatch = []; top = collections.Counter()
def maxint(s):
    nums = [float(x) for x in re.findall(r'\d+(?:\.\d+)?', re.sub(r'\([^)]*\)', '', str(s)))]
    return max(nums) if nums else None
for f in files:
    b = f.split('/research/')[1].split('/')[0]
    try: v = json.load(open(f))
    except Exception: c['unparsed'] += 1; continue
    if not isinstance(v, dict): c['not_object'] += 1; continue
    c['files'] += 1; bybatch[b]['files'] += 1
    for k in v: top[k] += 1
    for k in ('rules_applied', 'protocol', 'protocol_pin', 'pin', 'zone_level_only', 'anchor_hostile', 'flags_for_sean'):
        if k in v: bybatch[b][k] += 1; c['has_'+k] += 1
    for a in v.get('anchors') or []:
        if not isinstance(a, dict): continue
        c['anchors'] += 1
        conf[str(a.get('confidence'))] += 1
        if len(a.get('sources') or []) < 2: c['anchors_lt2_sources'] += 1
        if a.get('chapters_adapted') is None: c['anchors_no_chapters_adapted'] += 1
        if a.get('start_chapter') is None: c['anchors_no_start'] += 1
        if a.get('volume') is None: c['anchors_no_volume'] += 1
        m = maxint(a.get('chapters_adapted')) if a.get('chapters_adapted') else None
        try: e = float(a.get('end_chapter'))
        except Exception: e = None
        if m is not None and e is not None and m != e:
            ca_mismatch.append((os.path.relpath(f, repo), a.get('episode'), a.get('end_chapter'), a.get('chapters_adapted')))
    for t in v.get('type_corrections') or []:
        if isinstance(t, dict): tc[str(t.get('type'))] += 1
    for an in v.get('annotations') or []:
        if isinstance(an, dict): kinds[str(an.get('kind'))] += 1
    for r in v.get('repairs') or []:
        if isinstance(r, dict):
            c['repairs'] += 1
            if 'old' not in r: c['repairs_no_old'] += 1
with open(out, 'w') as o:
    o.write(f"verdict files {len(files)}\n")
    for k, n in sorted(c.items()): o.write(f"count {k} {n}\n")
    for k, n in conf.most_common(): o.write(f"confidence {k} {n}\n")
    for k, n in tc.most_common(): o.write(f"type_correction_type {k} {n}\n")
    for k, n in kinds.most_common(): o.write(f"annotation_kind {k} {n}\n")
    for k, n in top.most_common(40): o.write(f"top_key {k} {n}\n")
    for b in sorted(bybatch, key=lambda s: int(re.sub(r'\D', '', s) or 0)): o.write(f"batch {b} " + ' '.join(f"{k}={n}" for k, n in sorted(bybatch[b].items())) + "\n")
    o.write(f"chapters_adapted_max_ne_end {len(ca_mismatch)}\n")
    for x in ca_mismatch[:40]: o.write(f"mismatch {x[0]} ep={x[1]} end={x[2]} ca={x[3]}\n")
