#!/usr/bin/env python3
"""Builds the working page "Step 3: the rows, before they are written" (RM78 step 3). Reads the repo, writes nothing in it.

Usage:  python3 -I build.py            (from this folder; the repo path is below)
        python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

The written extent of every row comes from the repo's own rowsFromReading (rows.ts imports it and prints the totals);
nothing here re-implements the few_pages rule. The build stops if the totals differ from the dry run's.
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = pathlib.Path('/Users/sean/Projects/mangamapper')
S3 = REPO / 'docs/restructure/2026-12-16-rm78-step3'

out = subprocess.run(['npx', 'tsx', str(HERE / 'rows.ts')], cwd=REPO, capture_output=True, text=True)
if out.returncode:
    sys.exit('rows.ts failed: ' + out.stderr[-600:])
got = json.loads(out.stdout.strip().splitlines()[-1])
DRY = {'lists': 2011, 'rows': 6720, 'research': 45, 'tally': {'whole': 3881, 'partially_adapted': 2010, 'few_pages': 493, 'moved_scene': 259, 'shortened': 77}}
if got != DRY:
    sys.exit(f'the totals differ from the dry run: {got} against {DRY}')

final = json.loads((HERE / 'rows.json').read_text())
first = json.loads((HERE / 'first.json').read_text())
settled = {(d['file'], d['episode']) for d in json.loads((S3 / 'checks/second-disagreements.json').read_text())}
if len(settled) != 205:
    sys.exit(f'{len(settled)} settled lists, not 205')

series, lists = [], []
by_id = {}
for pf in sorted((S3 / 'packets').glob('*.json')):
    if pf.name in ('index.json', 'manifest.json', 'plain.json'):
        continue
    packet = json.loads(pf.read_text())
    reading = json.loads((S3 / 'readings' / pf.name).read_text())
    sid = packet['series_id']
    if sid not in by_id:
        by_id[sid] = len(series)
        series.append({'id': sid, 'title': packet['title']})
    answers = {l['episode']: l for l in reading['lists']}
    rows = {l['episode']: l['rows'] for l in final[pf.name]['lists']}
    for pl in packet['lists']:
        a = answers[pl['episode']]
        ep = pl['episode']
        remark = a.get('remark') or ''
        kind = 'note' if remark.startswith('note:') else 'settled' if remark.startswith('settled:') else ''
        item = {'s': by_id[sid], 'e': ep, 't': pl['episode_title'], 'x': pl['sentence'],
                'n': [[n['kind'], n['chapters'], n['note']] for n in pl['notes']]}
        if a['outcome'] == 'needs_research':
            item['q'] = a['question']
        else:
            item['r'] = rows[ep]
            item['l'] = [[o['chapter'], o['why'], o.get('work')] for o in a['left_out']]
        if kind:
            item['k'] = kind
            item['m'] = remark.split(':', 1)[1].strip()
        if (pf.name, ep) in settled:
            item['k'] = 'settled'
            item['m'] = remark.split(':', 1)[1].strip() if remark.startswith('settled:') else remark
            item['d'] = 1
            key = f'{pf.name}#{ep}'
            if key not in first:
                sys.exit(f'no first reading for {key}')
            item['f'] = first[key] if first[key] is not None else 'research'
        lists.append(item)
n_settled = sum(1 for l in lists if l.get('d'))
if n_settled != 205 or len(lists) != 2056:
    sys.exit(f'{n_settled} settled, {len(lists)} lists')
order = sorted(range(len(series)), key=lambda i: series[i]['title'].lower())
rank = {old: new for new, old in enumerate(order)}
series = [series[i] for i in order]
for l in lists:
    l['s'] = rank[l['s']]
lists.sort(key=lambda l: (l['s'], l['e']))
text = json.dumps({'series': series, 'lists': lists}, ensure_ascii=False, separators=(',', ':'))
text = text.replace('</', '<\\/').replace('<!--', '<\\!--')
template = (HERE / 'template.html').read_text()
for marker in ('/*DATA*/null', '<!--PAGE-KIT-->'):
    if template.count(marker) != 1:
        sys.exit(f'template.html: the marker {marker} must stand exactly once')
template = template.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(text.join(template.split('/*DATA*/null')))
print('index.html', len(template) + len(text), 'bytes |', len(lists), 'lists |', got['rows'], 'rows |', got['tally'])
