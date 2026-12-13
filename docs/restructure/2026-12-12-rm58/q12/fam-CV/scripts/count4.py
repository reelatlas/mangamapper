"""fam-CV examples for the questions: three series-level continue numbers side by side; touched-only interior chapters."""
import json, sys, collections, os, re
D = os.path.join(sys.argv[1], 'data')
def load(n):
    return [json.loads(l) for l in open(os.path.join(D, n)) if l.strip().startswith('{')]
A = load('anchors.jsonl'); E = load('episodes.jsonl'); S = load('series.jsonl')
typ = {(e['series_id'], e['number']): e['type'] for e in E}
by = collections.defaultdict(list)
for a in A:
    if a['chapter'] is not None and typ.get((a['series_id'], a['episode'])) in (None, 'canon', 'mixed'):
        by[a['series_id']].append(a)
n = 0; diff = 0
for s in S:
    rows = sorted(by.get(s['id'], []), key=lambda a: a['episode'])
    if not rows or s.get('continue_from_chapter') is None or s.get('mapping_mode') == 'loose': continue
    n += 1
    last = rows[-1]; mx = max(r['chapter'] for r in rows)
    walk_last = last['continue_chapter'] if last['continue_chapter'] is not None else last['chapter'] + 1
    if len({mx + 1, walk_last, s['continue_from_chapter']}) > 1:
        diff += 1
        if diff <= 4:
            print(f"three numbers {s['id']} ({s['status']}): app continueFrom max+1 = {mx + 1}; last row ep {last['episode']} END {last['chapter']} walk continue {walk_last} [{last['continue_kind']}]; series.continue_from_chapter {s['continue_from_chapter']}")
print(f"series with continue_from_chapter and anchors {n}; where the three numbers are not all equal {diff}")
# interior chapters a row lists with a page / partial qualifier, strictly between START and END
pat = re.compile(r'(\d+)\s*\(([^)]*)\)')
k = 0; cnt = 0
for a in A:
    if a['chapter'] is None or a['start_chapter'] is None or not a['chapters_adapted']: continue
    for m in pat.finditer(a['chapters_adapted']):
        c = int(m.group(1)); q = m.group(2)
        if a['start_chapter'] < c < a['chapter'] and re.search(r'partial|\bp\.?\s*\d|pages?|half|recap|flashback', q, re.I):
            cnt += 1
            if k < 3:
                k += 1
                print(f"touched interior: {a['series_id']} ep {a['episode']} span {a['chapters_adapted'][:120]!r} START {a['start_chapter']} END {a['chapter']} continue {a['continue_chapter']} [{a['continue_kind']}]")
            break
print(f"rows listing a qualified (partial / page / recap / flashback) chapter strictly inside START..END: {cnt}")
