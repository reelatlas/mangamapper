# Explicit counts (zeros included) of top-level verdict keys. Usage: python3 -I keys.py <repo> <out>
import sys, json, glob, os
repo, out = sys.argv[1], sys.argv[2]
files = sorted(glob.glob(os.path.join(repo, 'scripts/ingest/research/batch*/out/*.json')))
vs = []
for f in files:
    try: v = json.load(open(f))
    except Exception: continue
    if isinstance(v, dict): vs.append(v)
with open(out, 'w') as o:
    for k in ('rules_applied', 'protocol', 'protocol_pin', 'pin', 'protocol_hash', 'structure', 'anchor_hostile', 'zone_level_only'):
        o.write(f"key {k} {sum(1 for v in vs if k in v)} of {len(vs)}\n")
    o.write(f"any key containing 'pin' or 'protocol' {sum(1 for v in vs if any(('pin' in k.lower() or 'protocol' in k.lower()) for k in v))} of {len(vs)}\n")
