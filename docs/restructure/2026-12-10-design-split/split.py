"""Splits DESIGN_SYSTEM.md into an index and parts by the kind of work that reads each (kit docs D71, E21, E22;
claude-kit R40, 2026-12-10). Every section moves whole and unchanged, its heading and number kept; only relative link
targets gain `../`, since a part sits one folder down. Writes DESIGN_SYSTEM.md (the index), DESIGN_SYSTEM/<part>.md,
and ranges.json (which old lines each part holds, for the proof). Run once from the repo root: python3 -I <this>."""
import json, re, os

SRC = 'DESIGN_SYSTEM.md'
old = open(SRC, encoding='utf-8').read()
assert not os.path.exists('DESIGN_SYSTEM'), 'the parts folder exists already: this split has run'
L = old.split('\n')

def start(prefix):
    hits = [i for i, l in enumerate(L) if l.startswith(prefix)]
    assert len(hits) == 1, (prefix, hits)
    return hits[0]

s1, s11, s15, s16 = start('## 1. Foundations'), start('### 1.1 '), start('### 1.5 '), start('### 1.6 ')
s2, s3, s4, s5, s6 = (start(f'## {n}. ') for n in range(2, 7))
END = len(L)
# each part: its title line, what it holds, what reads it, and its slices of old lines [a, b)
PARTS = [
    ('foundations', 'Foundations', '§1 and §1.1 to §1.4, §1.6: color, type, radius and elevation, borders and the card rhythm, utilities', 'a token, a color, type, a border, a spacing, a utility class', [(s1, s15), (s16, s2)]),
    ('copy', 'Copy', '§1.5: copy and microcopy', 'any words the app shows', [(s15, s16)]),
    ('motion', 'Motion', '§2: motion and animation, the motion vocabulary №1 to №15', 'anything that moves', [(s2, s3)]),
    ('interaction', 'Interaction', '§3: the interaction grammar, laws 1 to 6', 'a key, focus, a dialog', [(s3, s4)]),
    ('card', 'The card', '§4: the card interior', "the card's interior regions", [(s4, s5)]),
    ('parts', 'Parts', '§5: the rule each part carries', 'a change to a named part', [(s5, s6)]),
    ('layout', 'Layout', '§6: layout and content', 'a layout, a row, an empty state', [(s6, END)]),
]
covered = sorted(r for p in PARTS for r in p[4])
assert covered[0][0] == s1 and covered[-1][1] == END and all(a[1] == b[0] for a, b in zip(covered, covered[1:])), covered

LINK = re.compile(r'\]\((?!https?:|#|\.\./|mailto:)([^)]+)\)')
os.makedirs('DESIGN_SYSTEM')
for name, title, holds, when, slices in PARTS:
    body = '\n'.join('\n'.join(L[a:b]) for a, b in slices)
    body = LINK.sub(lambda m: '](../' + m[1] + ')', body).rstrip('\n') + '\n'
    head = (f'Part of [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), the index; holds {holds}. Read for {when}.\n\n')
    open(f'DESIGN_SYSTEM/{name}.md', 'w', encoding='utf-8').write(head + body)

pre = '\n'.join(L[:s1]).rstrip('\n')
table = ['', '## Where each part is', '',
         'This file is the index. The rules stand in its parts, each moved whole with its section number, so a citation',
         'by section (`DESIGN_SYSTEM §6`) still finds its rule. Each part is held to 24,000 bytes on its own (kit docs D71).', '',
         '| part | holds | read for |', '|---|---|---|']
table += [f'| [{t}](DESIGN_SYSTEM/{n}.md) | {h} | {w} |' for n, t, h, w, _ in PARTS]
open(SRC, 'w', encoding='utf-8').write(pre + '\n' + '\n'.join(table) + '\n')
json.dump({'index': [0, s1], 'parts': {n: s for n, _, _, _, s in PARTS}}, open('docs/restructure/2026-12-10-design-split/ranges.json', 'w'))
print('index', len((pre + '\n'.join(table)).encode()), 'bytes;', ', '.join(f'{n} {os.path.getsize(f"DESIGN_SYSTEM/{n}.md")}' for n, *_ in PARTS))
