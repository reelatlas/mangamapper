#!/usr/bin/env python3
"""Proof that moving the state file's queue into the roadmap lost nothing (claude-kit R30, 2026-12-08; kit testing T84).

Reads docs/STATE.md as it stood at <commit> (default 1d230409, the last commit that held the long rows), takes
its `next action` and `open sidecars` cells, and checks that every word of each stands in docs/PLAN.md today:
the cell is rebuilt from the bullets under RM7 and RM16 and compared, whitespace aside. Exit 0 when both match.

    python3 docs/restructure/2026-12-08-r30-state-queue-proof.py [<commit>]
"""
import re, subprocess, sys

commit = sys.argv[1] if len(sys.argv) > 1 else '1d230409'
old = subprocess.run(['git', 'show', f'{commit}:docs/STATE.md'], capture_output=True, text=True, check=True).stdout
plan = open('docs/PLAN.md', encoding='utf-8').read().split('\n')

def cell(label):
    l = next(l for l in old.split('\n') if l.startswith(f'| **{label}** | '))
    return l[len(f'| **{label}** | '):].rstrip()[:-1].rstrip()

def bullets(after):
    i = next(i for i, l in enumerate(plan) if after in l)
    out = []
    for l in plan[i + 1:]:
        if not l.startswith('    - '):
            break
        out.append(l[6:])
    return out

norm = lambda t: ' '.join(t.split())
bad = 0
for label, marker, sep in (('next action', 'held it in its next-action row until 2026-12-08', ' '),
                           ('open sidecars', 'The open sidecars as `docs/STATE.md` held them until 2026-12-08', ' · ')):
    was, now = norm(cell(label)), norm(sep.join(bullets(marker)))
    same = was == now
    bad += not same
    print(f'{label}: {len(was.encode())} bytes at {commit}, {len(bullets(marker))} lines in docs/PLAN.md, {"word for word" if same else "DIFFERS"}')
sys.exit(1 if bad else 0)
