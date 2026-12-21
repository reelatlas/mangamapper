#!/usr/bin/env python3
"""Builds the dry run's page for RM78 step 4 piece 6 (2026-12-20): every continue point and note the rule would write,
beside what is stored today. Reads the JSON in this folder (nothing from the database); writes index.html here.

Usage:  python3 -I build.py            (from anywhere)

Every word comes from spec.json; every number from before.json and after.json (the two dry runs), episodes.json (the
stored facts of the episodes whose continue chapter moves or is in question) and edges.json (every position's stored
START and END). A continue point sends the reader to its stored chapter, else to the plain next chapter, END + 1; a
step moves the reader only when that chapter differs between `stored` and `next`. This script works out nothing else.
"""
import html, json, math, pathlib, re, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
PUT_RIGHT_KEY = 'neighbors_share_whole'   # the rows a rule would put right (RULES.md line 22): lib/dry-continues.ts writes them under this key
AGAINST_KEY = 'annotation_against_row'   # where an annotation and a row disagree: the same file's key
FIRST_EQUAL = 25              # the equal-to-the-rule rows shown before the nested fold
EXAMPLES = 10                 # the examples a kind of note shows before the nested fold
MAX_BYTES = 6_000_000         # past this, the remainders become a line naming after.json
e = lambda v: html.escape(str(v), quote=True)
load = lambda n: json.loads((HERE / n).read_text())

spec, before, after = load('spec.json'), load('before.json'), load('after.json')
episodes, edges = load('episodes.json'), load('edges.json')
W = spec['words']
EP = {(x['series_id'], x['episode']): x for x in episodes}
TITLE = {**json.loads((HERE / 'titles.json').read_text()), **{x['series_id']: x['series'] for x in episodes}}   # every series' title (scripts/titles.ts), an episode's own first
g = lambda n: f'{float(n):g}'

def edge(sid, n):
    v = edges.get(f'{sid}#{n}')
    return (None, None) if v is None else (None if v[0] is None else float(v[0]), None if v[1] is None else float(v[1]))

def reader(c, end):
    """the chapter a reader is sent to: the stored point, else END + 1"""
    if c and c.get('continue_chapter') is not None:
        return float(c['continue_chapter'])
    return None if end is None else math.floor(end) + 1

def put(s, vals):
    for k, v in vals.items():
        s = s.replace('{' + k + '}', str(v))
    if re.search(r'\{[a-z_]+\}', s):
        sys.exit('a count the spec names is not worked out here: ' + s)
    return s

# ---- the healer's steps
H = after['healer']
for s in H:
    s['_end'] = edge(s['series_id'], s['episode'])[1]
    s['_a'], s['_b'] = reader(s['stored'], s['_end']), reader(s['next'], s['_end'])
    s['_sn'], s['_nn'] = (s['stored'] or {}).get('continue_note') or '', (s['next'] or {}).get('continue_note') or ''
moving = [s for s in H if s['_a'] != s['_b']]

def group(s):
    a, b, end = s['_a'], s['_b'], s['_end']
    if None in (a, b, end): return 'e'
    if a == end and b > end: return 'a'
    if a > end and b == end: return 'b'
    if a > end and b > end: return 'c' if b > a else 'd'
    return 'e'

order = lambda s: (TITLE.get(s['series_id'], s['series_id']).lower(), s['series_id'], s['episode'])
groups = {k['key']: sorted([s for s in moving if group(s) == k['key']], key=order) for k in spec['groups']}

EST = ' (best estimate)'
strip = lambda p: p.replace(EST, '')
def kind(p):
    p = strip(p)
    if p.startswith('Skips '): return 'skips'
    if 'partially adapted, begun in ep' in p: return 'part_begun'
    if p.endswith('partially adapted'): return 'part'
    if p.startswith('Scene'): return 'scene'
    if p.startswith('Glimpse'): return 'glimpse'
    if 're-shown' in p: return 're_shown'
    if p.endswith('shortened'): return 'shortened'
    if 'previously adapted in ep' in p: return 'stepped'
    return 'other'
def phrases(n):
    out = {}
    for p in (n.split(' · ') if n else []):
        out.setdefault(kind(p), set()).add(strip(p))
    return out

quiet = [s for s in H if s['_a'] == s['_b'] and ('note' in s['moves'] or 'gains' in s['moves']) and s['_sn'] != s['_nn']]
appear = sorted([s for s in quiet if not s['_sn']], key=order)
gone = [s for s in quiet if s['_sn'] and not s['_nn']]
changed = sorted([s for s in quiet if s['_sn'] and s['_nn']], key=order)
only_est = [s for s in changed if strip(s['_sn']) == strip(s['_nn'])]
KINDS = [k['key'] for k in spec['note_kinds']]
touch = {k: {'gain': [], 'lose': [], 'reword': []} for k in KINDS}
other = []
for s in changed:
    if s in only_est: continue
    a, b, hit = phrases(s['_sn']), phrases(s['_nn']), False
    for k in KINDS:
        if k in b and k not in a: touch[k]['gain'].append(s); hit = True
        elif k in a and k not in b: touch[k]['lose'].append(s); hit = True
        elif k in a and a[k] != b[k]: touch[k]['reword'].append(s); hit = True
    if not hit: other.append(s)
appear_kind = {k: [s for s in appear if k in phrases(s['_nn'])] for k in KINDS}
appear_est = [s for s in appear if EST in s['_nn']]
cleared = sorted([s for s in H if s['action'] == 'clear'], key=order)

# ---- the hand-set points
R = after['release']
for r in R: r['_order'] = (TITLE.get(r['series_id'], r['series_id']).lower(), r['series_id'], r['episode'])
bucket = {k['key']: sorted([r for r in R if r['bucket'] == k['key']], key=lambda r: r['_order']) for k in spec['hand_groups']}
equal_note = [r for r in bucket['equal'] if r['note_changes']]

# ---- the counts
written = [s for s in H if s['_nn'] and s['_nn'] != s['_sn']]
def computed(plan):
    """the three counts this page adds, on either plan"""
    h = plan['healer']
    for s in h:
        end = edge(s['series_id'], s['episode'])[1]
        s.setdefault('_a', reader(s['stored'], end)); s.setdefault('_b', reader(s['next'], end))
    nn = lambda s: (s['next'] or {}).get('continue_note') or ''
    sn = lambda s: (s['stored'] or {}).get('continue_note') or ''
    wr = [s for s in h if nn(s) and nn(s) != sn(s)]
    return {'moves': sum(s['_a'] != s['_b'] for s in h), 'notes_appear_all': sum(bool(nn(s)) and not sn(s) for s in h),
            'best_estimate_share': put(spec['share'], {'a': f"{sum(EST in nn(s) for s in wr):,}", 'b': f'{len(wr):,}'})}
C = {k: f'{v:,}' for k, v in after['counts'].items() if isinstance(v, int)}
C.update({'moves': f'{len(moving):,}', 'notes_change': f"{sum(bool(s['_sn']) and bool(s['_nn']) and s['_sn'] != s['_nn'] for s in H):,}",
          'notes_appear': f"{sum(bool(s['_nn']) and not s['_sn'] for s in H):,}", 'best_estimate': f"{sum(EST in s['_nn'] for s in written):,}",
          'notes_written': f'{len(written):,}', 'before_hash': before['hash'], 'after_hash': after['hash']})
fill = lambda s: put(s, C)

# ---- the parts
EXTENT_TONE = {'Partially adapted': 'warn', 'Moved scene': 'miss', 'Shortened': 'info'}
def chip(r):
    tags = [t for t in [W['extent'].get(r['extent']) or None, W['reshown'] if r['reshown'] else None, W['glimpse'] if r['weight'] == 'glimpse' else None] if t]
    tone = {W['reshown']: 'info', W['glimpse']: 'accent'}.get(tags[-1]) or EXTENT_TONE.get(tags[-1]) if tags else None
    h = '<span class="chip rc"' + (f' data-tone="{tone}"' if tone else '') + f'><b class="rt">{e(g(r["chapter"]))}</b>'
    for t in tags: h += f' <span class="rt">{e(t)}</span>'
    if r['reshown'] and r['first_episode']: h += f' <span class="rt pg">{e(put(W["first_in"], {"n": r["first_episode"]}))}</span>'
    if r['pages_from'] is not None: h += f' <span class="rt pg">{e(put(W["pages"], {"from": r["pages_from"], "to": r["pages_to"] if r["pages_to"] is not None else r["pages_from"]}))}</span>'
    if r['placement']: h += f' <span class="rt pg">{e(r["placement"])}</span>'
    if r['certainty'] == 'worked_out': h += f' <span class="rt pg">{e(W["worked_out"])}</span>'
    return h + '</span>'

def epcell(sid, n):
    x = EP.get((sid, n))
    ty = f' <span class="ty">{e(x["type"])}</span>' if x and x['type'] else ''
    return f'<th scope="row">{e(TITLE.get(sid, sid))} {e(put(W["ep"], {"n": n}))}{ty}</th>'

unit = lambda u: W['unit'].get(u or 'ch', W['unit']['ch'])
def point(v, stored, u='ch'):
    return f'{unit(u)} {g(v)}' + ('' if stored else f' {W["next_chapter"]}')
kindw = lambda k: W['kinds'].get(k or 'none', k)

def backend(sid, n, start=None, end=None, extra=()):
    x = EP.get((sid, n))
    if start is None and end is None:
        start, end = edge(sid, n)
    lines = [put(W['position'], {'start': g(start) if start is not None else '?', 'end': g(end)}) if end is not None else W['no_position']]
    lines += [l for l in extra if l]
    if x and x['rows'] and end is not None:
        told = [float(r['chapter']) for r in x['rows'] if r['chapter'] is not None and not r['reshown'] and r['weight'] != 'glimpse' and r['extent'] != 'moved_scene' and not r['work']]
        lo = float(start) if start is not None else float(end)
        if lo > float(end): lines.append(W['edge_inverted'])
        elif any(c < lo or c > float(end) for c in told): lines.append(W['edge_question'])
    h = ''.join(f'<p>{e(l)}</p>' for l in lines)
    if x and x['rows']: h += '<div class="line">' + ''.join(chip(r) for r in x['rows']) + '</div>'
    if x and x['next_start'] is not None and x['end'] is not None and float(x['next_start']) == float(x['end']):
        h += f'<p>{e(put(W["next_starts"], {"n": x["next_episode"], "x": g(x["next_start"])}))}</p>'
    return f'<td class="be">{h}</td>'

def two(a, b):
    return f'<p class="from">{e(a or W["none"])}</p><p class="to">→ {e(b or W["none"])}</p>'

def row5(sid, n, chapters, cont, note, be, moved=False):
    return f'<tr data-row>{epcell(sid, n)}<td>{e(chapters or W["none"])}</td><td' + (' class="moved"' if moved else '') + f'>{cont}</td><td>{note}</td>{be}</tr>'

def head(cols):
    return '<thead><tr>' + ''.join(f'<th scope="col">{e(c)}</th>' for c in cols) + '</tr></thead>'
def table(cols, rows, narrow=False):
    return f'<div class="scroll"><table class="table reads{" narrow" if narrow else ""}">' + head(cols) + '<tbody>' + ''.join(rows) + '</tbody></table></div>'

def fold(title, n, body, sec=None, open_=False):
    a = f' data-sec="{e(sec)}"' if sec else ''
    return f'<details class="rows-fold"{a}{" open" if open_ else ""}><summary>{e(title)} (<span class="n">{n:,}</span>)</summary><div class="fold-body">{body}</div></details>'

def panel(pid, title, note, body):
    return f'<section class="panel" id="{pid}" aria-labelledby="h-{pid}"><h2 id="h-{pid}">{e(title)}</h2>' + (f'<p class="note">{e(note)}</p>' if note else '') + body + '</section>'

def heal_row(s, moved_mark=False):
    sid, n = s['series_id'], s['episode']
    x = EP.get((sid, n)) or {}
    st, nx = s['stored'] or {}, s['next'] or {}
    cont = f'{e(point(s["_a"], st.get("continue_chapter") is not None))} → {e(point(s["_b"], nx.get("continue_chapter") is not None))}' if s['_a'] is not None else e(W['none'])
    ks = st.get('continue_kind'), nx.get('continue_kind')
    extra = [put(W['kind'], {'from': kindw(ks[0]), 'to': kindw(ks[1])})] if ks[0] != ks[1] else []
    return row5(sid, n, x.get('sentence'), cont, two(s['_sn'], s['_nn']), backend(sid, n, extra=extra), moved_mark)

sections = []
# 1. my calls
calls = ''.join(f'<li><p class="call">{e(fill(c["call"]))}</p><p>{e(spec["calls_recommended"])} {e(fill(c["recommended"]))}</p><p class="where">{e(spec["calls_otherwise"])} {e(fill(c["otherwise"]))}</p></li>' for c in spec['calls'])
sections.append(panel('calls', spec['calls_title'], '', f'<ol class="calls">{calls}</ol>'))

# 2. counts
bc, ac = computed(before), computed(after)
crow = lambda label, b, a, k: f'<tr data-count="{e(k)}"><th scope="row">{e(label)}</th><td class="num">{e(b)}</td><td class="num">{e(a)}</td></tr>'
rows = []
for k, v in after['counts'].items():
    if k not in before['counts']: continue
    if k not in spec['count_labels']: sys.exit(f'spec.json has no label for the count {k}')
    rows.append(crow(spec['count_labels'][k], f"{before['counts'][k]:,}", f'{v:,}', k))
for k, label in spec['counts_computed']:
    f = lambda x: f'{x:,}' if isinstance(x, int) else x
    rows.append(crow(label, f(bc[k]), f(ac[k]), k))
sections.append(panel('counts', spec['counts_title'], spec['counts_note'], table(spec['counts_head'], rows, narrow=True)))

# 3. continue points that would move
body = ''
first = True
for gk in spec['groups']:
    rows_ = groups[gk['key']]
    if not rows_ and gk['key'] == 'e': continue
    body += fold(gk['title'], len(rows_), table(spec['head5'], [heal_row(s) for s in rows_]) if rows_ else f'<p class="said">{e(W["none"])}</p>', 'move-' + gk['key'], first)
    first = False
sections.append(panel('moves', spec['moves_title'], spec['moves_note'], body))

# 4. hand-set points
def ruling_words(r):
    if r['curated_entry']: return spec['ruling_words']['curated_entry']
    return spec['ruling_words'].get(r['ruling'] or '', r['ruling'])
def hand_row(r, against):
    sid, n, u = r['series_id'], r['episode'], r.get('unit')
    st = r['stored'] or {}
    end = float(r['chapter']) if r['chapter'] is not None else None
    a = reader(st, end)
    if against == 'walk':
        w = r['walk'] or {}
        b, bnote, bstored, bkind = (float(w['value']) if w.get('value') is not None else None), w.get('note'), w.get('stored', True), w.get('kind')
    elif against == 'release':
        ar = r['after_release'] or {}
        b, bnote, bstored, bkind = reader(ar, end), ar.get('continue_note'), ar.get('continue_chapter') is not None, ar.get('continue_kind')
    else:
        b = None
    extra = []
    if against == 'ruling': extra.append(put(W['ruling'], {'what': ruling_words(r)}))
    if r['bucket'] == 'not_walked': extra.append(put(W['why'], {'what': spec['why_words'].get(r['why'] or 'unknown', r['why'])}))
    if b is None:
        w = r['walk'] or {}
        if against == 'ruling' and w.get('value') is not None:
            b, bnote, bstored, bkind = float(w['value']), w.get('note'), w.get('stored', True), w.get('kind')
    if b is not None:
        cont = f'{e(point(a, True, u))} → {e(point(b, bstored, u))}'
        note = two(st.get('continue_note'), bnote)
        if st.get('continue_kind') != bkind: extra.append(put(W['kind'], {'from': kindw(st.get('continue_kind')), 'to': kindw(bkind)}))
    else:
        cont, note = e(point(a, True, u)), f'<p>{e(st.get("continue_note") or W["none"])}</p>'
    return row5(sid, n, r['chapters_adapted'], cont, note, backend(sid, n, r['start_chapter'], end, extra), b is not None and b != a)

body = ''
for hg in spec['hand_groups']:
    k, rs = hg['key'], bucket[hg['key']]
    against = {'differs': 'walk', 'stands_by_ruling': 'ruling', 'not_walked': None, 'equal': 'release'}[k]
    mk = lambda xs: table(spec['head5'], [hand_row(r, against) for r in xs])
    inner = f'<p class="said">{e(hg["note"])}</p>'
    if k == 'equal':
        mini = [f'<tr><th scope="row">{e(label)}</th><td class="num" data-count="{e(ck)}">{e(C[ck])}</td></tr>' for ck, label in spec['equal_counts']]
        inner += table(spec['equal_counts_head'], mini, narrow=True)
        firsts = equal_note[:FIRST_EQUAL]
        others = [r for r in rs if r not in firsts]
        inner += f'<p class="said">{e(put(spec["equal_first"], {"n": len(firsts)}))}</p>' + mk(firsts)
        inner += fold(spec['equal_more'], len(others), mk(others))
    else:
        inner += mk(rs)
    body += fold(hg['title'], len(rs), inner, 'hand-' + k)
sections.append(panel('hand', spec['hand_title'], fill(spec['hand_note']), body))

# 5. notes
H3 = spec['notes_head3']
note_row = lambda s: f'<tr data-row>{epcell(s["series_id"], s["episode"])}<td>{e(s["_sn"] or W["none"])}</td><td>{e(s["_nn"] or W["none"])}</td></tr>'
def examples(title, rs, sec):
    t = lambda xs: table(H3, [note_row(s) for s in xs])
    h = f'<p class="said">{e(put(spec["notes_first"], {"n": min(len(rs), EXAMPLES)}))}</p>' + t(rs[:EXAMPLES])
    if len(rs) > EXAMPLES:
        h += fold(spec['notes_more'], len(rs) - EXAMPLES, t(rs[EXAMPLES:]))
    return fold(title, len(rs), h, sec)
num = lambda x: f'<td class="num">{x:,}</td>'
trow = []
trow.append(f'<tr data-kind="only_estimate"><th scope="row">{e(spec["notes_only_estimate"])}</th>{num(len(only_est))}<td>—</td><td>—</td></tr>')
for nk in spec['note_kinds']:
    t = touch[nk['key']]
    if nk['key'] == 'other' and not any(t.values()): continue
    trow.append(f'<tr data-kind="{nk["key"]}"><th scope="row">{e(nk["title"])}</th>{num(len(t["gain"]))}{num(len(t["lose"]))}{num(len(t["reword"]))}</tr>')
if other: trow.append(f'<tr data-kind="changed_other"><th scope="row">{e(spec["notes_other"])}</th>{num(len(other))}<td>—</td><td>—</td></tr>')
if gone: trow.append(f'<tr data-kind="gone"><th scope="row">{e(spec["notes_gone"])}</th><td>—</td>{num(len(gone))}<td>—</td></tr>')
body = table(spec['notes_head'], trow, narrow=True)
body += examples(spec['notes_only_estimate'], only_est, 'note-only_estimate')
for nk in spec['note_kinds']:
    t = touch[nk['key']]
    rs = sorted({id(s): s for s in t['gain'] + t['lose'] + t['reword']}.values(), key=order)
    if rs: body += examples(nk['title'], rs, 'note-' + nk['key'])
if other: body += examples(spec['notes_other'], other, 'note-changed_other')
if gone: body += examples(spec['notes_gone'], gone, 'note-gone')
sections.append(panel('notes', spec['notes_title'], spec['notes_note'], body))

arow = [f'<tr data-kind="estimate"><th scope="row">{e(spec["appear_estimate"])}</th>{num(len(appear_est))}</tr>']
arow += [f'<tr data-kind="{nk["key"]}"><th scope="row">{e(nk["title"])}</th>{num(len(appear_kind[nk["key"]]))}</tr>' for nk in spec['note_kinds'] if appear_kind[nk['key']]]
body = f'<p class="said">{e(spec["appear_note"])}</p>' + table(spec['appear_head'], arow, narrow=True)
for nk in spec['note_kinds']:
    if appear_kind[nk['key']]: body += examples(nk['title'], appear_kind[nk['key']], 'appear-' + nk['key'])
sections.append(panel('appear', spec['appear_title'], '', body))

# 6. cleared
def clear_row(s):
    sid, n = s['series_id'], s['episode']
    x = EP.get((sid, n)) or {}
    st = s['stored'] or {}
    moved = s['_a'] != s['_b']
    cont = f'{e(point(s["_a"], True))} → {e(W["plain_next"])}' + (f' ({e(point(s["_b"], True))})' if s['_b'] is not None else '')
    if moved: cont += f'<p class="to">{e(W["moves_reader"])}</p>'
    extra = [put(W['kind'], {'from': kindw(st.get('continue_kind')), 'to': kindw(None)})]
    return row5(sid, n, x.get('sentence'), cont, two(s['_sn'], ''), backend(sid, n, extra=extra), moved)
sections.append(panel('cleared', spec['cleared_title'], spec['cleared_note'], fold(spec['cleared_title'], len(cleared), table(spec['head5'], [clear_row(s) for s in cleared]), 'cleared', False)))

# 7. rows a rule would put right, when the key is there
PR = after.get(PUT_RIGHT_KEY)
if isinstance(PR, list):
    def pr_row(r):
        sid, n = r.get('series_id'), r.get('episode')
        other = put(W['neighbor'], {'n': r.get('other_episode'), 'says': W['other_says'].get(r.get('other_says') or '', r.get('other_says'))})
        ext = W['extent_said'].get(r.get('extent') or '', r.get('extent'))
        return f'<tr data-row>{epcell(sid, n)}<td>{e(unit(r.get("unit")))} {e(g(r["chapter"]))}</td><td>{e(ext)}</td><td>{e(W["side"].get(r.get("side") or "", r.get("side")))}</td><td>{e(other)}</td></tr>'
    prs = sorted(PR, key=lambda r: (TITLE.get(r.get('series_id'), r.get('series_id') or '').lower(), r.get('series_id') or '', r.get('episode') or 0))
    sections.append(panel('put-right', spec['put_right_title'], fill(spec['put_right_note']), fold(spec['put_right_title'], len(prs), table(spec['put_right_head'], [pr_row(r) for r in prs]), 'put-right', False)))

# 8. where an annotation and a row disagree, when the key is there: the ones at an END first, then the rest
AG = after.get(AGAINST_KEY)
if isinstance(AG, list):
    def ag_row(r):
        sid, n = r.get('series_id'), r.get('episode')
        return f'<tr data-row>{epcell(sid, n)}<td>{e(unit(r.get("unit")))} {e(g(r["chapter"]))}</td><td>{e(W["annotation_says"].get(r.get("annotation") or "", r.get("annotation")))}</td><td>{e(W["extent_said"].get(r.get("extent") or "", r.get("extent")))}</td><td>{e(r.get("where") or W["none"])}</td></tr>'
    ags = sorted(AG, key=lambda r: (TITLE.get(r.get('series_id'), r.get('series_id') or '').lower(), r.get('series_id') or '', r.get('episode') or 0, float(r.get('chapter') or 0)))
    at_end = [r for r in ags if 'END' in (r.get('where') or '')]
    rest = [r for r in ags if 'END' not in (r.get('where') or '')]
    body = fold(spec['against_end'], len(at_end), table(spec['against_head'], [ag_row(r) for r in at_end]), 'against-end', False) + fold(spec['against_rest'], len(rest), table(spec['against_head'], [ag_row(r) for r in rest]), 'against-rest', False)
    sections.append(panel('against', spec['against_title'], fill(spec['against_note']), body))

# ---- the page
t = (HERE / 'template.html').read_text()
for k, v in [('TITLE', e(spec['title'])), ('SUB', e(spec['sub'])), ('LINE', e(spec['line'])),
             ('BULLETS', ''.join(f'<li>{e(fill(b))}</li>' for b in spec['head_bullets'])),
             ('SECTIONS', '\n'.join(sections)), ('FOOT', e(fill(spec['foot'])))]:
    t = t.replace(f'<!--{k}-->', v)
t = t.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(t)
r = subprocess.run(['python3', '-I', str(pathlib.Path.home() / 'Projects/claude-kit/tooling/page-kit.py'), 'build', str(HERE / 'index.html')], capture_output=True, text=True)
print(r.stdout[-300:], r.stderr[-300:])
if r.returncode: sys.exit(1)
size = (HERE / 'index.html').stat().st_size
print('index.html', f'{size:,}', 'bytes;', len(moving), 'points move the reader:', ', '.join(f'{k} {len(v)}' for k, v in groups.items()),
      '; hand-set', ', '.join(f'{k} {len(v)}' for k, v in bucket.items()), '; notes changed', len(changed), 'appear', len(appear), 'cleared', len(cleared))
if size > MAX_BYTES:
    sys.exit(f'index.html is {size:,} bytes, past {MAX_BYTES:,}: move the remainders to a line naming after.json')
