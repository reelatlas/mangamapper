#!/usr/bin/env python3
"""Builds the workshop's page for RM78 step 4 (2026-12-20): how an episode's row reads today and as recommended. Reads
the repo and the database (read-only, through cases.ts and counts.ts); writes data.json, counts.json and index.html in
this folder.

Usage:  python3 -I build.py            (from anywhere; add --keep to build from the data.json and counts.json at hand)

Every word comes from spec.json and the rules table from ../RULES.md; every number from counts.json. "Today" is the repo's own walk (cases.ts, through
lib/continues.ts#readContinueRulingInput); "Recommended" is sketch.ts, a sketch of the recommended rules run on the
stored rows (its header says what it sketches and what it does not). This script works nothing out: it lays the two
side by side and says where they differ.
"""
import html, json, os, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
REPO = pathlib.Path('/Users/sean/Projects/mangamapper')
e = lambda v: html.escape(str(v), quote=True)

def run(script, out):
    if '--keep' in sys.argv and (HERE / out).exists():
        return json.loads((HERE / out).read_text())
    r = subprocess.run(['npx', 'tsx', '--env-file=.env.ingest', str(HERE / script)], cwd=REPO, capture_output=True, text=True, env={**os.environ, 'INGEST_DRY_RUN': '1'})
    if r.returncode:
        sys.exit(f'{script} failed: ' + r.stderr[-600:])
    got = json.loads(r.stdout.strip().splitlines()[-1])
    (HERE / out).write_text(json.dumps(got, ensure_ascii=False, indent=1) + '\n')
    return got

spec = json.loads((HERE / 'spec.json').read_text())
# the rules: the table of RULES.md, beside this folder, drawn as it is written (one home for them, S40)
RULES = [[c.strip() for c in l.strip().strip('|').split('|')] for l in (HERE.parent / 'RULES.md').read_text().splitlines() if l.startswith('| ') and l[2:3].isdigit()]
if len(RULES) < 10: sys.exit('RULES.md holds no table of rules')
counts = run('counts.ts', 'counts.json')
data = run('cases.ts', 'data.json')

kinds = counts['annotation_kinds']
flat = {k: f'{v:,}' for k, v in counts.items() if isinstance(v, int)}
flat['rearranged'] = f"{kinds.get('rearranged', 0):,}"
flat['annotation_kinds'] = ', '.join(f'{k} {v:,}' for k, v in sorted(kinds.items(), key=lambda kv: -kv[1]))
def fill(s):
    for k, v in flat.items():
        s = s.replace('{' + k + '}', v)
    if '{' in s:
        sys.exit('a count the spec names is not in counts.json: ' + s)
    return s

EXTENT = {'whole': None, 'shortened': 'Shortened', 'partially_adapted': 'Partially adapted', 'moved_scene': 'Moved scene'}
TONE = {'Partially adapted': 'warn', 'Moved scene': 'miss', 'Shortened': 'info', 'Re-shown': 'info', 'Glimpse': 'accent'}
KIND = {'open': 'Partially adapted', 'default': 'Next chapter', 'walk': 'Next new chapter', 'post_series': 'Last episode'}
g = lambda n: f'{float(n):g}'

def chip(r):
    tags = [t for t in [EXTENT[r['extent']], 'Re-shown' if r['reshown'] else None, 'Glimpse' if r['weight'] == 'glimpse' else None] if t]
    tone = TONE.get(tags[-1]) if tags else None
    h = '<span class="chip rc"' + (f' data-tone="{tone}"' if tone else '') + f'><b class="rt">{e(r["chapter"])}</b>'
    for t in tags: h += f' <span class="rt">{e(t)}</span>'
    if r['reshown'] and r['first_episode']: h += f' <span class="rt pg">first in ep {e(r["first_episode"])}</span>'
    if r['pages']: h += f' <span class="rt pg">{e(r["pages"])}</span>'
    if r['by'].endswith('worked_out'): h += ' <span class="rt pg">worked out</span>'
    return h + '</span>'

def part(label, sub, body):
    return f'<div class="part"><div class="lab"><b>{e(label)}</b>{e(sub)}</div><div class="body">{body}</div></div>'

def episode(series_title, ep):
    name = f'{series_title} · episode {ep["episode"]}' + (f' "{ep["title"]}"' if ep['title'] else '')
    h = f'<div class="ep"><p class="ep-name">{e(name)}</p>'
    h += f'<p class="sent">{e(ep["sentence"]) if ep["sentence"] else "No list stored"}</p>'
    if ep['rows']:
        h += '<div class="line">' + ''.join(chip(r) for r in ep['rows']) + '</div>'
        said = [r for r in ep['rows'] if r['note']]
        if said: h += '<ul class="words">' + ''.join(f'<li><b>ch {e(r["chapter"])}</b> {e(r["note"])}</li>' for r in said) + '</ul>'
    else:
        h += '<p class="said">No rows yet.</p>'
    return h + '</div>'

HEAD = '<thead><tr><th scope="col">Ep</th><th scope="col">Chapters</th><th scope="col">Continue point</th><th scope="col">Note</th><th scope="col">Back end only</th></tr></thead>'
def row(ep, chapters, cont, note, backend, moved=False):
    return f'<tr><th scope="row">{e(ep["episode"])} <span class="ty">{e(ep["type"] or "")}</span></th><td>{e(chapters) or "None"}</td><td' + (' class="moved"' if moved else '') + f'>{e(cont)}</td><td>{e(note) or "None"}</td><td class="be">{e(backend)}</td></tr>'

def bare(ep):
    """an episode with no position: a dash where its chapters and its continue point would stand (A1, A44)"""
    if ep['type'] == 'filler':
        return row(ep, '—', '—', '', 'Filler: no source chapters')
    return row(ep, '—', '—', '', 'No position stored' + (': ' + '; '.join(ep['annotations']) if ep['annotations'] else ''))

def today_value(ep):
    w, sc = ep['walk'], ep['stored_continue'] or {}
    return float(sc['value']) if sc.get('source') == 'manual' and sc.get('value') is not None else float(w['value'])

def tables(groups, assumed):
    today, rec, moves = '', '', []
    for title, eps in groups:
        for ep in eps:
            w, sc, r = ep['walk'], ep['stored_continue'] or {}, ep['rec']
            if not w:
                today += bare(ep); rec += bare(ep)
                continue
            by_hand = sc.get('source') == 'manual' and sc.get('value') is not None
            be = KIND[w['kind']] if not by_hand else 'Set by hand' + (f'; the rule alone gives ch {g(w["value"])}' if float(sc['value']) != float(w['value']) else '')
            today += row(ep, w['cell'], f'Ch {g(today_value(ep))}', w['note'], be)
            if not r:
                rec += row(ep, '', 'Not worked out', '', 'No rows yet for this episode')
                continue
            moved = r['value'] is not None and float(r['value']) != today_value(ep)
            rec += row(ep, r['chapters'], f'Ch {g(r["value"])}' if r['value'] is not None else 'None', r['note'], ' · '.join(r['backend']), moved)
            if moved: moves.append(f'{title} {ep["episode"]}: the continue point moves from {g(today_value(ep))} to {g(r["value"])}')
            if r['chapters'] != w['cell']: moves.append(f'{title} {ep["episode"]}: the chapters read {w["cell"] or "nothing"} today and {r["chapters"]} from the rows')
    t = lambda body: '<div class="scroll"><table class="table reads">' + HEAD + '<tbody>' + body + '</tbody></table></div>'
    return t(today), t(rec) + (f'<p class="off">{e(assumed)}</p>' if assumed else ''), moves

by_key = {}
for d in data: by_key.setdefault(d['key'], []).append(d)
cases, n_moves = [], 0
for n, c in enumerate(spec['cases'], 1):
    groups = [(d['title'], d['episodes']) for d in by_key[c['key']]]
    head = f'<div class="case-head"><h2 id="h-{n}">{n}. {e(c["name"])}</h2></div><p class="said">{e(c["what"])}</p><p class="where">{e(fill(c["count"]))}</p>'
    today, rec, moves = tables(groups, c.get('assumed'))
    n_moves += len(moves)
    changes = '<ul class="points">' + ''.join(f'<li>{e(x)}</li>' for x in c['changes'] + moves) + '</ul>'
    stored = '<details class="rows-fold"><summary>The stored list and rows</summary>' + ''.join(episode(t, ep) for t, eps in groups for ep in eps) + '</details>'
    parts = [part('Today', 'Read from the list', today), part('Recommended', 'Worked out from the rows', rec), part('What changes', '', changes)]
    if c.get('draft'): parts.append(part('Drafted 2026-12-16', 'The opened row, never built', f'<pre class="app">{e(c["draft"])}</pre>'))
    parts.append(part('Back end', 'What is stored', stored))
    cases.append(f'<section class="panel" id="case-{n}" aria-labelledby="h-{n}">' + head + ''.join(parts) + '</section>')

def table(head, rows):
    h = '<thead><tr>' + ''.join(f'<th scope="col">{e(x)}</th>' for x in head) + '</tr></thead><tbody>'
    for r in rows:
        r = [fill(x) for x in r]
        h += '<tr>' + f'<th scope="row">{e(r[0])}</th>' + ''.join(f'<td>{e(x)}</td>' for x in r[1:]) + '</tr>'
    return h + '</tbody>'

t = (HERE / 'template.html').read_text()
jump = ''.join(f'<a href="#case-{n}">{n}. {e(c["name"])}</a>' for n, c in enumerate(spec['cases'], 1))
li = lambda xs: ''.join(f'<li>{e(fill(b))}</li>' for b in xs)
for k, v in [('TITLE', e(spec['title'])), ('SUB', e(spec['sub'])), ('LINE', e(spec['line'])), ('BULLETS', li(spec['head_bullets'])),
             ('RECTITLE', e(spec['rec_title'])), ('RULES', table(['#', 'About', 'The rule', 'Today'], RULES)), ('RULESNOTE', e(spec['rules_note'])),
             ('FACTSTITLE', e(spec['facts_title'])), ('FACTS', table(spec['facts_head'], spec['facts'])),
             ('LEGEND', ''.join(f'<dt>{e(a)}</dt><dd>{e(b)}</dd>' for a, b in spec['legend'])), ('AFTER', li(spec['notes_after'])),
             ('JUMP', jump), ('CASES', '\n'.join(cases))]:
    t = t.replace(f'<!--{k}-->', v)
t = t.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(t)
r = subprocess.run(['python3', '-I', str(pathlib.Path.home() / 'Projects/claude-kit/tooling/page-kit.py'), 'build', str(HERE / 'index.html')], capture_output=True, text=True)
print(r.stdout[-300:], r.stderr[-300:])
if r.returncode: sys.exit(1)
print('index.html', (HERE / 'index.html').stat().st_size, 'bytes;', len(cases), 'cases;', n_moves, 'lines where the recommended row differs from today\'s')
