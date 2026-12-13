"""fam-A: how many chapters_adapted records follow A30's canonical serialization, and the A47 sole-segment rows.
Run: python3 -I records.py <PAD>. Splits segments the way lib/sliver.ts#allSegments does."""
import json, re, sys, collections

P = sys.argv[1]
A = [json.loads(l) for l in open(f'{P}/data/anchors.jsonl') if l.strip().startswith('{')]
split = re.compile(r'[,;](?![^()]*\))|\s·\s')
seg_ok = re.compile(r'^\d+(\.\d+)?(\s*[-–]\s*\d+(\.\d+)?)?(\s*\([^()]*\))?$')
tot = collections.Counter(); bad = collections.Counter(); ex = []
for a in A:
    rec = a['chapters_adapted']
    if not rec:
        continue
    tot[a['source']] += 1
    segs = [s.strip() for s in split.split(rec) if s.strip()]
    if not all(seg_ok.match(s) for s in segs):
        bad[a['source']] += 1
        if a['source'] == 'manual' and len(ex) < 6:
            ex.append((a['series_id'], a['episode'], rec[:80]))
print(f'A30 records by source: {dict(tot)}; outside the canonical grammar: {dict(bad)}')
for e in ex:
    print('  noncanonical', e)
for sid, ep in (('d-gray-man', 66), ('reborn', 159)):
    hit = [a for a in A if a['series_id'] == sid and a['episode'] == ep]
    print(f'A47 sole-segment witness {sid} ep {ep}:', [(h['source'], h['start_chapter'], h['chapter'], h['chapters_adapted']) for h in hit] or 'no anchor stored')
