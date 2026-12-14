"""Build a per-series CSV from saved MADB query results.

usage: python3 -I analyze.py <series> <parts.json> <issues.json> <out.csv>
series: naruto | kenichi | cobra
Reads only saved files; no network.
"""
import csv, json, re, sys
from datetime import date

series, parts_f, issues_f, out_f = sys.argv[1:5]
g = lambda b, k: b.get(k, {}).get('value', '')
short = lambda u: u.rsplit('/', 1)[-1]

parts = json.load(open(parts_f))['results']['bindings']
parts = [b for b in parts if g(b, 'genre') == 'マンガ作品']
def ikey(label, d):
    m = re.match(r'.* (\d{4})\.0 (\d+)', label)
    return (int(m.group(1)), int(m.group(2)), d) if m else (int(d[:4]), 999, d)
# issue order is the issue's own label (year, number); the cover date is kept but not trusted for order


issues = json.load(open(issues_f))['results']['bindings']
issues = [b for b in issues if g(b, 'date')]
def vkey(b):
    # the issue's volume (巻, counted from the magazine's start) and its displayed number are the
    # order; the label's year and the cover date are both wrong in places (see flags)
    try:
        return (int(g(b, 'vol')), int(re.match(r'\d+', g(b, 'disp')).group()), g(b, 'date'))
    except (ValueError, AttributeError):
        y, n, d = ikey(g(b, 'label'), g(b, 'date'))
        return (y - 9999, n, d)
issues.sort(key=vkey)
okey = {g(b, 'issue'): vkey(b) for b in issues}
parts.sort(key=lambda b: (okey.get(g(b, 'issue'), (0, 0, g(b, 'date'))), float(g(b, 'ps') or 0)))
iss_index = {g(b, 'issue'): i for i, b in enumerate(issues)}

def lab(b):
    m = re.match(r'.* (\d{4})\.0 (\S+)$', g(b, 'label'))
    return (int(m.group(1)), m.group(2)) if m else (None, g(b, 'label'))

def num_from(h):
    if series == 'naruto':
        if re.search(r'700\+\d+', h) or '満ちた月' in h:
            return None, 'side'
        m = re.match(r'^(\d+)[:：\s]', h)
        return (int(m.group(1)) if m else None), ''
    if series == 'kenichi':
        if h.startswith('LAST BATTLE'):
            return None, 'last'
        m = re.match(r'^BATTLE\s*\.?\s*(\d+)', h)
        return (int(m.group(1)) if m else None), ''
    return None, ''

rows = []
ordinal = 0
prev_issue_pos = None
prev_counted_pos = None
for b in parts:
    h = g(b, 'head')
    emb, kind = num_from(h)
    flags = []
    try:
        span_pp = float(g(b, 'pe')) - float(g(b, 'ps')) + 1
    except ValueError:
        span_pp = None
    if kind == '' and emb is None and re.search(r'外伝|MOVIE|読切|特別編|番外', h):
        kind = 'side'
        flags.append('special or side chapter (title says so, no number), left out of the count')
    if kind == '' and emb is None and span_pp is not None and span_pp <= 4:
        kind = 'side'
        flags.append('short extra (%d pp), left out of the count' % span_pp)
    if kind == 'side' and not flags:
        flags.append('side story (outside main numbering)')
    if not h:
        flags.append('no chapter title in record')
    if g(b, 'name') not in {'NARUTO-ナルト-', '史上最強の弟子ケンイチ', 'SPACE ADVENTURE コブラ'}:
        flags.append('title variant: ' + g(b, 'name'))
    pos = iss_index.get(g(b, 'issue'))
    # gap analysis between this entry's issue and the previous entry's issue
    if prev_issue_pos is not None and pos is not None:
        between = issues[prev_issue_pos + 1:pos]
        rest = [x for x in between if int(g(x, 'nparts') or 0) > 0]
        empty = [x for x in between if int(g(x, 'nparts') or 0) == 0]
        if rest:
            flags.append('week off: %d issue(s) with contents, no entry (%s)' % (
                len(rest), ', '.join('%s#%s' % lab(x) for x in rest[:4])))
        if empty:
            flags.append('issue in MADB with no contents: ' + ', '.join('%s#%s' % lab(x) for x in empty))
        # number skips / long date gaps along the magazine's issue run
        seq = issues[prev_issue_pos:pos + 1]
        for a, c in zip(seq, seq[1:]):
            (ya, na), (yc, nc) = lab(a), lab(c)
            da = date.fromisoformat(g(a, 'date')); dc = date.fromisoformat(g(c, 'date'))
            gap = (dc - da).days
            if gap < 0:
                flags.append('cover date runs backward %s#%s %s -> %s#%s %s' % (ya, na, da, yc, nc, dc))
            try:
                skip = (int(nc) - int(na) - 1) if ya == yc else None
            except ValueError:
                skip = None
            if skip and skip > 0:
                word = 'combined issue?' if gap <= 8 else 'missing issue?'
                flags.append('%s %s#%s->#%s (%d days)' % (word, ya, na, nc, gap))
            elif gap > 9 and skip is not None:
                flags.append('date gap %d days %s#%s->#%s' % (gap, ya, na, nc))
    if prev_issue_pos is not None and pos == prev_issue_pos and kind != 'side' and prev_counted_pos == pos:
        flags.append('two chapters in one issue')
    if kind != 'side':
        ordinal += 1
        prev_counted_pos = pos
    rows.append(dict(issue_id=short(g(b, 'issue')), magazine_issue=g(b, 'ilabel'),
                     cover_date=g(b, 'date'), work_name=g(b, 'name'), chapter_title=h,
                     page_start=g(b, 'ps').replace('.0', ''), page_end=g(b, 'pe').replace('.0', ''),
                     part_id=g(b, 'id'), ordinal=('' if kind == 'side' else ordinal),
                     printed_number=('' if emb is None else emb), printed_in_record=('' if emb is None else emb), flags=flags))
    prev_issue_pos = pos

# a printed number that disagrees with both counted neighbours, when they are exactly two apart,
# is read as a typo in the record and replaced by the number between them (flagged)
cnt = [r for r in rows if r['ordinal'] != '']
for k in range(1, len(cnt) - 1):
    a, r, c = cnt[k - 1], cnt[k], cnt[k + 1]
    if '' in (a['printed_number'], r['printed_number'], c['printed_number']):
        continue
    pa, pr, pc = int(a['printed_number']), int(r['printed_number']), int(c['printed_number'])
    if pc - pa == 2 and pr != pa + 1:
        r['flags'].append('printed %d in the record, both neighbours say %d (record typo)' % (pr, pa + 1))
        r['printed_number'] = pa + 1
# derived number: the printed number where the record carries one; otherwise counted
# forward in issue order from the last printed number (or from 1 at the start).
# A span whose forward count disagrees with the next printed number is flagged, every row in it.
last_anchor = None  # (row index, number)
for i, r in enumerate(rows):
    if r['ordinal'] == '':
        r['derived'] = ''
        continue
    if r['printed_number'] != '':
        r['derived'] = r['printed_number']
        # check the span since last anchor
        start_i, start_n = last_anchor if last_anchor else (-1, 0)
        span = [x for x in rows[start_i + 1:i] if x['ordinal'] != '']
        expect = start_n + len(span) + 1
        if expect != r['printed_number']:
            for x in span:
                x['flags'].append('order count off: span ends at printed %d, count gives %d (diff %+d)' % (
                    r['printed_number'], expect, r['printed_number'] - expect))
            r['flags'].append('printed %d but count from previous printed gives %d' % (r['printed_number'], expect))
        last_anchor = (i, r['printed_number'])
    else:
        n = (last_anchor[1] if last_anchor else 0) + 1 + sum(
            1 for x in rows[(last_anchor[0] + 1 if last_anchor else 0):i] if x['ordinal'] != '')
        r['derived'] = n

cols = ['issue_id', 'magazine_issue', 'cover_date', 'work_name', 'chapter_title', 'page_start', 'page_end',
        'part_id', 'ordinal', 'printed_in_record', 'printed_number', 'derived', 'flag', 'flags']
with open(out_f, 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=cols, extrasaction='ignore')
    w.writeheader()
    BREAK_KEYS = ('order count off', 'printed', 'side', 'special or side', 'short extra', 'no chapter', 'missing issue',
                  'title variant', 'two chapters', 'issue in MADB with no contents')
    for r in rows:
        r['flag'] = 'BREAK' if any(k.startswith(BREAK_KEYS) for k in r['flags']) else ''
        r['flags'] = ' | '.join(r['flags'])
        w.writerow(r)

print(series, 'entries', len(rows), 'titled', sum(1 for r in rows if r['chapter_title']),
      'printed numbers', sum(1 for r in rows if r['printed_number'] != ''),
      'first', rows[0]['cover_date'], rows[0]['magazine_issue'], 'last', rows[-1]['cover_date'], rows[-1]['magazine_issue'])
import collections
c = collections.Counter()
for r in rows:
    for k in r['flags'].split(' | '):
        if k:
            c[re.split(r'[:0-9]', k)[0].strip()] += 1
print(c.most_common())
