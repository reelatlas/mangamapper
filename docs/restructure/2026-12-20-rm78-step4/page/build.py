#!/usr/bin/env python3
"""Builds the workshop's first page, "what exists", for RM78 step 4 (2026-12-20). Reads the repo and the database
(read-only, through cases.ts and counts.ts); writes data.json, counts.json and index.html in this folder.

Usage:  python3 -I build.py            (from anywhere; add --keep to build from the data.json and counts.json at hand)

Every word comes from spec.json; every number from counts.json; every episode's chapters, continue point and note from
the repo's own walk (cases.ts). Nothing here works a value out again, save one comparison it states as such: the
chapters the rows hold as adapted (first shown, not a glimpse, not a moved scene, up to the END) beside the walk's cell.
"""
import html, json, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
REPO = pathlib.Path('/Users/sean/Projects/mangamapper')
e = lambda v: html.escape(str(v), quote=True)

def run(script, out):
    if '--keep' in sys.argv and (HERE / out).exists():
        return json.loads((HERE / out).read_text())
    r = subprocess.run(['npx', 'tsx', '--env-file=.env.ingest', str(HERE / script)], cwd=REPO, capture_output=True, text=True, env={**__import__('os').environ, 'INGEST_DRY_RUN': '1'})
    if r.returncode:
        sys.exit(f'{script} failed: ' + r.stderr[-600:])
    got = json.loads(r.stdout.strip().splitlines()[-1])
    (HERE / out).write_text(json.dumps(got, ensure_ascii=False, indent=1) + '\n')
    return got

spec = json.loads((HERE / 'spec.json').read_text())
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

def numbers(xs):
    """a list as the notes write it: a pair written out, a run of three or more with a hyphen (lib/coverage.ts#formatNumbers)"""
    xs = sorted(set(xs)); out = []; i = 0
    while i < len(xs):
        j = i
        while j + 1 < len(xs) and xs[j + 1] == xs[j] + 1: j += 1
        if j - i >= 2: out.append(f'{xs[i]:g}-{xs[j]:g}')
        else: out.extend(f'{x:g}' for x in xs[i:j + 1])
        i = j + 1
    return ', '.join(out)

def chip(r):
    tags = [t for t in [EXTENT[r['extent']], 'Re-shown' if r['reshown'] else None, 'Glimpse' if r['weight'] == 'glimpse' else None] if t]
    tone = TONE.get(tags[-1]) if tags else None
    h = '<span class="chip rc"' + (f' data-tone="{tone}"' if tone else '') + f'><b class="rt">{e(r["chapter"])}</b>'
    for t in tags: h += f' <span class="rt">{e(t)}</span>'
    if r['reshown'] and r['first_episode']: h += f' <span class="rt pg">first in ep {e(r["first_episode"])}</span>'
    if r['pages']: h += f' <span class="rt pg">{e(r["pages"])}</span>'
    if r['by'].endswith('worked_out'): h += ' <span class="rt pg">worked out</span>'
    return h + '</span>'

def part(label, body):
    return f'<div class="part"><div class="lab">{e(label)}</div><div class="body">{body}</div></div>'

def episode(series_title, ep):
    name = f'{series_title} · episode {ep["episode"]}' + (f' "{ep["title"]}"' if ep['title'] else '')
    h = f'<div class="ep"><p class="ep-name">{e(name)}</p>'
    if ep['sentence'] is None and not ep['rows']:
        return h + '<p class="said">No position stored.</p></div>'
    h += f'<p class="sent">{e(ep["sentence"]) if ep["sentence"] else "No list stored"}</p>'
    if ep['rows']:
        h += '<div class="line">' + ''.join(chip(r) for r in ep['rows']) + '</div>'
        said = [r for r in ep['rows'] if r['note']]
        if said: h += '<ul class="words">' + ''.join(f'<li><b>ch {e(r["chapter"])}</b> {e(r["note"])}</li>' for r in said) + '</ul>'
    else:
        h += '<p class="said">No rows yet.</p>'
    return h + '</div>'

def reads(groups):
    body, offs = '', []
    for title, eps in groups:
        for ep in eps:
            w, sc = ep['walk'], ep['stored_continue'] or {}
            if not w: continue
            if sc.get('source') == 'manual' and sc.get('value') is not None:
                cont = f'ch {sc["value"]:g}, set by hand' + (f' (the rule alone: ch {w["value"]:g})' if float(sc['value']) != float(w['value']) else '')
            else:
                cont = f'ch {w["value"]:g} · {KIND[w["kind"]]}'
            body += f'<tr><th scope="row">{e(ep["episode"])}</th><td>{e(w["cell"]) or "Nothing"}</td><td>{e(cont)}</td><td>{e(w["note"]) or "None"}</td></tr>'
            if ep['rows'] and ep['end'] is not None:
                held = numbers([float(r['chapter']) for r in ep['rows'] if isinstance(r['chapter'], (int, float)) and not r['reshown'] and r['weight'] != 'glimpse' and r['extent'] != 'moved_scene' and float(r['chapter']) <= float(ep['end'])])
                if held != w['cell']:
                    offs.append(f'Episode {ep["episode"]}: the rows hold {held or "nothing"} as adapted; today\'s reading of the list gives {w["cell"] or "nothing"}.')
    t = '<div class="scroll"><table class="table reads"><thead><tr><th scope="col">Ep</th><th scope="col">Chapters</th><th scope="col">Continue point</th><th scope="col">Note</th></tr></thead><tbody>' + body + '</tbody></table></div>'
    return t + ''.join(f'<p class="off">{e(o)}</p>' for o in offs), len(offs)

by_key = {}
for d in data: by_key.setdefault(d['key'], []).append(d)
cases, off_total = [], 0
for n, c in enumerate(spec['cases'], 1):
    groups = [(d['title'], d['episodes']) for d in by_key[c['key']]]
    head = f'<div class="case-head"><h2 id="h-{n}">{n}. {e(c["name"])}</h2></div><p class="said">{e(c["what"])}</p><p class="where">{e(fill(c["count"]))}</p>'
    stored = ''.join(episode(t, ep) for t, eps in groups for ep in eps)
    table, offs = reads(groups); off_total += offs
    if c.get('off'): table += f'<p class="off">{e(c["off"])}</p>'
    parts = [part('Stored', stored), part('Reads today', table)]
    parts.append(part('Said nowhere today', '<ul class="points">' + ''.join(f'<li>{e(u)}</li>' for u in c['unsaid']) + '</ul>' if c['unsaid'] else '<p class="said">Nothing: the note says it.</p>' if c['key'] in ('skips', 'stepped') else '<p class="said">Nothing to say.</p>'))
    if c.get('sketch'): parts.append(part('Sketched 2026-12-16', f'<pre class="app">{e(c["sketch"])}</pre>'))
    cases.append(f'<section class="panel" id="case-{n}" aria-labelledby="h-{n}">' + head + ''.join(parts) + '</section>')

def table(head, rows, group_first=False):
    h = '<thead><tr>' + ''.join(f'<th scope="col">{e(x)}</th>' for x in head) + '</tr></thead><tbody>'
    for r in rows:
        r = [fill(x) for x in r]
        h += '<tr>' + f'<th scope="row">{e(r[0])}</th>' + ''.join(f'<td>{e(x)}</td>' for x in r[1:]) + '</tr>'
    return h + '</tbody>'

t = (HERE / 'template.html').read_text()
jump = ''.join(f'<a href="#case-{n}">{n}. {e(c["name"])}</a>' for n, c in enumerate(spec['cases'], 1))
for k, v in [('TITLE', e(spec['title'])), ('SUB', e(spec['sub'])), ('LINE', e(spec['line'])),
             ('BULLETS', ''.join(f'<li>{e(fill(b))}</li>' for b in spec['head_bullets'])),
             ('FACTS', table(spec['facts_head'], spec['facts'])), ('SKETCH', e(spec['sketch_note'])),
             ('NOTES', table(spec['notes_head'], spec['notes'])), ('AFTER', ''.join(f'<li>{e(fill(b))}</li>' for b in spec['notes_after'])),
             ('JUMP', jump), ('CASES', '\n'.join(cases))]:
    t = t.replace(f'<!--{k}-->', v)
t = t.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(t)
r = subprocess.run(['python3', '-I', str(pathlib.Path.home() / 'Projects/claude-kit/tooling/page-kit.py'), 'build', str(HERE / 'index.html')], capture_output=True, text=True)
print(r.stdout[-300:], r.stderr[-300:])
if r.returncode: sys.exit(1)
print('index.html', (HERE / 'index.html').stat().st_size, 'bytes;', len(cases), 'cases;', off_total, 'episodes where the rows and today\'s reading differ')
