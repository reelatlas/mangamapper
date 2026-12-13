"""fam-N: the anchor rows behind check F (latest_known below the non-mu anchor max) and check D."""
import json, sys, os
PAD = sys.argv[1]
def load(n):
    with open(os.path.join(PAD, 'data', n)) as f:
        return [json.loads(l) for l in f if l.startswith('{')]
series = {s['id']: s for s in load('series.jsonl')}
anchors = load('anchors.jsonl')
for sid in ['ajin-demi-human', 'orient', 'soul-eater-not', 'space-adventure-cobra', 'that-time-i-got-reincarnated-as-a-slime']:
    s = series[sid]
    rows = [a for a in anchors if a['series_id'] == sid]
    nonmu = [a for a in rows if a['source'] != 'mu']
    top = max(nonmu, key=lambda a: float(a['chapter']))
    srcs = sorted({a['source'] for a in rows})
    print(f"F {sid} total={s['total_chapters']} latest={s['latest_known_chapters']} status={s['status']} anchors={len(rows)} sources={srcs} top_nonmu=ep{top['episode']} ch{top['chapter']} ({top['source']}) continue={top.get('continue_chapter')}")
