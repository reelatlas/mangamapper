#!/usr/bin/env python3
"""Builds the nine-cases working page from spec.json (every word comes from it).
Usage: python3 -I build.py   (from anywhere); then the page kit fills the marker:
       python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html ; ... check index.html
"""
import html, json, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
spec = json.loads((HERE / 'spec.json').read_text())
e = lambda v: html.escape(str(v), quote=True)
TONE = {'Partially adapted': 'warn', 'Moved scene': 'miss', 'A few pages': 'accent', 'Shortened': 'info', 'Re-shown': 'info'}

def chip(r):
    tag = r.get('tag')
    h = f'<span class="chip rc"' + (f' data-tone="{TONE[tag]}"' if tag in TONE else '') + f'><b class="rt">{e(r["ch"])}</b>'
    if tag: h += f' <span class="rt">{e(tag)}</span>'
    if r.get('pages'): h += f' <span class="rt pg">{e(r["pages"])}</span>'
    return h + '</span>'

def part(label, body):
    return f'<div class="part"><div class="lab">{e(label)}</div><div class="body">{body}</div></div>'

cases = []
for c in spec['cases']:
    n = c['n']
    head = f'<div class="case-head"><h2>{n}. {e(c["name"])}</h2>' + ('<span class="chip" data-tone="accent">My call</span>' if c.get('call') else '') + '</div>'
    head += f'<p class="where">{e(c["where"])}</p>'
    notes = ''.join(f'<div class="nt"><span class="chip rc" data-tone="info">{e(x["kind"])}</span><b>ch {e(x["chapters"])}</b><span>“{e(x["words"])}”</span></div>' for x in c['stored']['notes'])
    stored = f'<p class="sent">{e(c["stored"]["sentence"])}</p>' + notes
    rows = '<div class="line">' + ''.join(f'<span class="plain">{e(r["ch"])}</span>' if r.get('plain') else chip(r) for r in c['rows']) + '</div>'
    why = '<ul class="points">' + ''.join(f'<li>{e(w)}</li>' for w in c['why']) + '</ul>'
    app = (f'<p class="note">Recommended</p>' if c.get('app_or') else '') + f'<pre class="app">{e(chr(10).join(c["app"]))}</pre>'
    if c.get('app_or'):
        app += f'<p class="note">Or</p><pre class="app">{e(chr(10).join(c["app_or"]))}</pre>'
    app += f'<p class="note">{e(c["then"])}</p>'
    parts = [part('Stored', stored), part('Rows', rows), part('Why', why), part('In the app', app)]
    if c.get('ask'):
        a = c['ask']
        parts.append(part('My call', f'<p class="q">{e(a["q"])}</p><p class="said">Recommended: {e(a["rec"])}</p><p class="said">Or: {e(a["or"])}</p>'))
    cases.append(f'<section class="panel" id="case-{n}" aria-labelledby="h-{n}">' + head.replace('<h2>', f'<h2 id="h-{n}">') + ''.join(parts) + '</section>')

jump = ''.join(f'<a href="#case-{c["n"]}">{c["n"]}' + (' call' if c.get('call') else '') + '</a>' for c in spec['cases'])
t = (HERE / 'template.html').read_text()
for k, v in [('TITLE', e(spec['title'])), ('SUB', e(spec['sub'])), ('LINE', e(spec['line'])),
             ('BULLETS', ''.join(f'<li>{e(b)}</li>' for b in spec['head_bullets'])),
             ('LEGEND', ''.join(f'<dt>{e(l[0])}</dt><dd>{e(l[1])}</dd>' for l in spec['legend'])),
             ('JUMP', jump), ('CASES', '\n'.join(cases))]:
    t = t.replace(f'<!--{k}-->', v)
t = t.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(t)
r = subprocess.run(['python3', '-I', str(pathlib.Path.home() / 'Projects/claude-kit/tooling/page-kit.py'), 'build', str(HERE / 'index.html')], capture_output=True, text=True)
print(r.stdout[-300:], r.stderr[-300:])
if r.returncode: sys.exit(1)
print('index.html', (HERE / 'index.html').stat().st_size, 'bytes')
