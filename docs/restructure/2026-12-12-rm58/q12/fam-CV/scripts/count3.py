"""fam-CV: continues on loose series (the inline count, kept as a script)."""
import json, sys
P = sys.argv[1]
S = {j['id']: j for j in map(json.loads, open(P + '/data/series.jsonl'))}
A = [json.loads(l) for l in open(P + '/data/anchors.jsonl')]
l = [a for a in A if a['continue_chapter'] is not None and S.get(a['series_id'], {}).get('mapping_mode') == 'loose']
print(f"continues on loose series rows (walked by neither healer nor census): {len(l)} across {len(set(a['series_id'] for a in l))} series")
