"""Proof that the split lost and changed nothing (kit docs D8: a partition, read from the commit before).
Rebuilds DESIGN_SYSTEM.md as it stood at <commit> from today's index and parts: each part's first two lines (its
header) taken off, each `](../x)` link target given back as `](x)`, and the slices put back in their old places by
ranges.json; then compares, byte for byte. python3 -I <this> <commit>"""
import json, subprocess, sys, re
commit = sys.argv[1]
old = subprocess.run(['git', 'show', f'{commit}:DESIGN_SYSTEM.md'], capture_output=True, text=True, check=True).stdout
L = old.split('\n')
R = json.load(open('docs/restructure/2026-12-10-design-split/ranges.json'))
out = [None] * len(L)
idx = open('DESIGN_SYSTEM.md', encoding='utf-8').read().split('\n')
for i in range(*R['index']):
    out[i] = idx[i]
for name, slices in R['parts'].items():
    body = open(f'DESIGN_SYSTEM/{name}.md', encoding='utf-8').read().split('\n')[2:]
    body = [re.sub(r'\]\(\.\./([^)]+)\)', r'](\1)', l) for l in body]
    k = 0
    for a, b in slices:
        for i in range(a, b):
            out[i] = body[k]; k += 1
    assert all(l == '' for l in body[k:]), (name, body[k:k + 3])
missing = [i for i, l in enumerate(out) if l is None]
same = '\n'.join(l if l is not None else '' for l in out) == old
print(f'lines {len(L)}; unplaced {len(missing)}; byte for byte: {same}')
sys.exit(0 if same and not missing else 1)
