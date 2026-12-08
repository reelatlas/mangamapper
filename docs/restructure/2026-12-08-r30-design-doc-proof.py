#!/usr/bin/env python3
"""Proof that cutting DESIGN_SYSTEM.md to its number lost nothing (claude-kit R30, 2026-12-08; kit testing T84).

Every line of the doc as it stood at <commit> must stand, word for word, in today's DESIGN_SYSTEM.md or in
DESIGN_LOG.md. Two kinds of line are structure, not content, and are matched another way:
  - a heading: its words must stand as a heading at any level (the log keeps the old headings two levels down);
  - a `---` rule between sections, and a blank line: not counted.
Exit 0 when every line is found, 1 with the lines that are not.

    python3 docs/restructure/2026-12-08-r30-design-doc-proof.py [<commit>]     (default: 6a1f2742, the last commit
                                                                                that held the long doc)
What it does not prove: that a rule's short form in the doc says what its paragraph in the log said. That was
read by hand, and the log's head says which wins.
"""
import re, subprocess, sys

commit = sys.argv[1] if len(sys.argv) > 1 else '6a1f2742'
old = subprocess.run(['git', 'show', f'{commit}:DESIGN_SYSTEM.md'], capture_output=True, text=True, check=True).stdout
doc = open('DESIGN_SYSTEM.md', encoding='utf-8').read()
log = open('DESIGN_LOG.md', encoding='utf-8').read()

def lines(text):
    return {l.rstrip() for l in text.split('\n') if l.strip()}

def heads(text):
    return {re.sub(r'^#+\s*', '', l).strip() for l in text.split('\n') if re.match(r'#{1,6} ', l)}

doc_lines, log_lines = lines(doc), lines(log)
all_heads = heads(doc) | heads(log)
in_doc = in_log = in_both = as_head = skipped = 0
missing = []
for n, raw in enumerate(old.split('\n'), 1):
    l = raw.rstrip()
    if not l.strip() or l.strip() == '---':
        skipped += 1
        continue
    d, g = l in doc_lines, l in log_lines
    if d and g:
        in_both += 1
    elif d:
        in_doc += 1
    elif g:
        in_log += 1
    elif re.match(r'#{1,6} ', l) and re.sub(r'^#+\s*', '', l).strip() in all_heads:
        as_head += 1
    else:
        missing.append((n, l))

total = in_doc + in_log + in_both + as_head
print(f'old doc at {commit}: {len(old.encode())} bytes, {total} lines of content ({skipped} blank or rule lines not counted)')
print(f'  still in DESIGN_SYSTEM.md, word for word: {in_doc}')
print(f'  in DESIGN_LOG.md, word for word:          {in_log}')
print(f'  in both:                                  {in_both}')
print(f'  headings kept as headings:                {as_head}')
print(f'  in neither:                               {len(missing)}')
print(f'today: DESIGN_SYSTEM.md {len(doc.encode())} bytes, DESIGN_LOG.md {len(log.encode())} bytes')
for n, l in missing:
    print(f'  MISSING old line {n}: {l[:160]}')
sys.exit(1 if missing else 0)
