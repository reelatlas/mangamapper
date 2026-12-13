"""fam-N: N31 (display_label) and N33 (reasoning carried in ingest_fractionals)."""
import json, sys, os, collections
PAD = sys.argv[1]
def load(n):
    with open(os.path.join(PAD, 'data', n)) as f:
        return [json.loads(l) for l in f if l.startswith('{')]
woe = load('woe.jsonl')
fr = load('fractionals.jsonl')
lab = [w for w in woe if w.get('display_label') is not None]
print(f"W N31 watch_order_entries={len(woe)} display_label_set={len(lab)} by_origin={dict(collections.Counter(w.get('origin') for w in woe))}")
for w in lab[:8]:
    print(f"W  label {w['series_id']} {w.get('kind')} {w['display_label']!r} origin={w.get('origin')}")
print(f"W N33 kind_null={sum(1 for w in woe if not w.get('kind'))}")
disp = collections.Counter(f.get('disposition') for f in fr)
print(f"X N33 fractionals={len(fr)} disposition={dict(disp)} note_null_or_empty={sum(1 for f in fr if not (f.get('note') or '').strip())} disposition_null={disp.get(None, 0)}")
