# which of the six rows carry an anchor: python3 -I anch.py PAD
import json, sys
P = sys.argv[1]
want = {('beelzebub',49),('dragon-ball-super',6),('fullmetal-alchemist',37),('one-piece',214),('one-piece',216),('one-piece',319)}
got = {}
for l in open(f'{P}/data/anchors-check.jsonl'):
    if l.strip().startswith('{'):
        r = json.loads(l)
        if (r['series_id'], r['episode']) in want: got[(r['series_id'], r['episode'])] = f"ch {r['chapter']} source {r['source']}"
for k in sorted(want): print('anchor', k[0], k[1], got.get(k, 'none'))
