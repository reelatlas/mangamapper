"""fam-A detail reads for named rows. Run: python3 -I detail.py <PAD>."""
import json, sys, re

P = sys.argv[1]
def load(n):
    return [json.loads(l) for l in open(f'{P}/data/{n}.jsonl') if l.strip().startswith('{')]
A = load('anchors'); E = load('episodes'); N = load('annotations')
typ = {(e['series_id'], e['number']): e['type'] for e in E}
off = {(a['series_id'], a['episode']): a['kind'] for a in N if a['kind'] in ('adopted', 'side_source')}

def show(sid, lo, hi):
    for a in A:
        if a['series_id'] == sid and lo <= a['episode'] <= hi:
            print(f"  {sid} ep {a['episode']} [{typ.get((sid, a['episode']))}] src {a['source']} START {a['start_chapter']} END {a['chapter']} cont {a['continue_chapter']} rec {repr((a['chapters_adapted'] or '')[:70])}")

for a in A:
    if (a['series_id'], a['episode']) in off:
        print('T26-anchor', a['series_id'], a['episode'], off[(a['series_id'], a['episode'])], a['source'], a['chapter'], typ.get((a['series_id'], a['episode'])))
        show(a['series_id'], a['episode'] - 1, a['episode'] + 1)

print('dress-up-darling around 13 (max END over the series:', max(a['chapter'] for a in A if a['series_id'] == 'my-dress-up-darling'), ')')
show('my-dress-up-darling', 11, 15)
for sid in ('elfen-lied', 'beelzebub', 'mashle-magic-and-muscles'):
    mx = max(a['chapter'] for a in A if a['series_id'] == sid)
    print(sid, 'max END', mx, '; rows listing a chapter above it:')
    for a in A:
        if a['series_id'] == sid and a['chapters_adapted']:
            nums = [int(x) for x in re.findall(r'(?<![.\d])(\d+)(?![.\d])', re.sub(r'\([^)]*\)', '', a['chapters_adapted']))]
            if nums and max(nums) > mx:
                show(sid, a['episode'], a['episode'])
print('mashle 23-25'); show('mashle-magic-and-muscles', 23, 25)
print('x 8-19 types:', [(n, typ.get(('x', n))) for n in range(8, 20)])
show('x', 15, 19)
print('blood-blockade 11-13'); show('blood-blockade-battlefront', 11, 13)
