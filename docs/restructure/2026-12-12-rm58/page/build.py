#!/usr/bin/env python3
"""Builds the page for my eye on RM58's calls 4 and 6 from rows saved off the live database.

Usage:  python3 -I build.py <data dir>
        then: python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

<data dir> holds what scripts/pull.sh saved (series, episodes, anchors, afg, rulings: JSON lines, read-only pulls).
It writes index.html: template.html with the data put in.
Nothing here writes to the database. Every value on the page is a stored row or a typed ruling as read;
the proposed words (source, standing) are worked out here from those rows, by the rules in classify().
"""
import collections
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
D = pathlib.Path(sys.argv[1])
SERIES = ['naruto-shippuden', 'beelzebub', 'dr-stone']
# RM58 worker E's trace (E/findings.md): the 29 rows the re-derive of 2026-09-11 09:20 UTC left out.
REMOVED = {'naruto-shippuden': [*range(1, 8), *range(9, 28), *range(29, 32)]}
REMOVED_AT = '2026-09-11'
# A stored note that already says the value was settled by reading the episode against the chapter.
OWN_READING = {('naruto-shippuden', 383)}
FAMILY = [
    (r'fandom\.com$', 'Fandom wiki'),
    (r'\.fand[a-z]*$', 'Fandom wiki'),   # a link the stored note cuts short
    (r'animefillerguide\.com$', 'Anime Filler Guide'),
    (r'animefillerlist\.com$', 'Anime Filler List'),
    (r'wikipedia\.org$', 'Wikipedia'),
    (r'listfist\.com$', 'listfist'),
]


def load(name):
    return [json.loads(line) for line in open(D / name) if line.strip().startswith('{')]


def family(host):
    for pattern, name in FAMILY:
        if re.search(pattern, host):
            return name
    return host


def classify(anchor):
    """The proposed source and standing of a stored anchor, from its stored source alone."""
    return {
        'afg': ('AFG chart', 'derived'),
        'afg-continua': ('AFG continua', 'derived'),
        'mu': ('MangaUpdates', 'derived'),
        'wiki': ('Wikipedia', 'derived'),
        'manual': ('research', 'researched'),
    }[anchor['source']]


series = {s['id']: s for s in load('series.jsonl')}
episodes = collections.defaultdict(dict)
for e in load('episodes.jsonl'):
    episodes[e['series_id']][e['number']] = e
anchors = collections.defaultdict(dict)
for a in load('anchors.jsonl'):
    anchors[a['series_id']][a['episode']] = a
afg = {r['slug']: r['raw'] for r in load('afg.jsonl')}
type_rulings = collections.defaultdict(dict)
suppressed = collections.defaultdict(dict)
for r in load('rulings.jsonl'):
    entry = {'by': r['ruledBy'], 'on': r['ruledOn'], 'rule': r['ruleId'], 'reason': r['reason'], 'cite': r.get('cite') or []}
    if r['map'] == 'episode-types':
        for ep, kind in r['value'].items():   # a later entry replaces an earlier one, as the map's reduce does
            type_rulings[r['seriesId']][int(ep)] = {**entry, 'to': kind}
    elif r['map'] == 'anchor-suppressed':
        for ep in r['value']:
            suppressed[r['seriesId']][ep] = entry

out = []
for sid in SERIES:
    s = series[sid]
    chart = {e['number']: e for e in (afg.get(sid) or {}).get('episodes') or []}
    removed = set(REMOVED.get(sid, []))
    rows = []
    for n in sorted(episodes[sid]):
        ep = episodes[sid][n]
        a = anchors[sid].get(n)
        c = chart.get(n) or {}
        chapters = c.get('chapters') or []
        rule = type_rulings[sid].get(n)
        gone = n in removed and not a
        if gone and not chapters:
            raise SystemExit(f'{sid} ep {n}: named as removed, and the staged chart holds no chapter for it')
        if not (a or gone or rule or n in suppressed[sid]):
            continue
        row = {'n': n, 'title': ep['title'], 'type': ep['type'], 'chartType': c.get('type'),
               'chart': max(chapters) if chapters else None}
        if rule:
            row['typeRule'] = {**rule, 'reason': rule['reason'][:420]}
        if n in suppressed[sid]:
            row['held'] = {**suppressed[sid][n], 'reason': suppressed[sid][n]['reason'][:420]}
        if a:
            note = a['note'] or ''
            urls = [u.rstrip('.,);>') for u in re.findall(r'https?://[^\s>;\]]+', note)]
            source, standing = classify(a)
            if (sid, n) in OWN_READING:
                source = 'our reading'
            row['a'] = {
                'ch': float(a['chapter']), 'vol': a['volume'], 'stored': a['source'], 'at': a['created_at'][:10],
                'note': note[:520], 'noteLen': len(note), 'urls': urls,
                'fams': sorted({family(re.sub(r'^www\.', '', re.match(r'https?://([^/]+)', u).group(1))) for u in urls}),
                'conf': (re.search(r'\[(high|medium|low)', note) or [None, None])[1],
                'batch': (re.search(r'batch \d+(?: wave \d+)?', note) or [None])[0],
                'source': source, 'standing': standing,
                'cont': float(a['continue_chapter']) if a['continue_chapter'] is not None else None,
            }
        if gone:
            row['gone'] = {'at': REMOVED_AT, 'ch': max(chapters)}
        rows.append(row)
    out.append({'id': sid, 'title': s['title'], 'episodes': s['total_episodes'], 'status': s['status'],
                'mangaStatus': s['manga_status'], 'permanence': s['permanence'], 'rows': rows})
    kinds = collections.Counter((r['a']['stored'] if 'a' in r else 'gone' if 'gone' in r else 'type only') for r in rows)
    print(sid, len(rows), 'rows', dict(kinds), 'type rulings', len(type_rulings[sid]))

data = {'read': '2026-12-12', 'series': out}
text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
if '</' in text:
    text = text.replace('</', '<\\/')
template = (HERE / 'template.html').read_text()
if template.count('/*DATA*/null') != 1:
    raise SystemExit('template.html: the data marker /*DATA*/null must stand exactly once')
# the template holds a comment where the page kit's marker goes, so the template itself is no unbuilt page
if template.count('<!--PAGE-KIT-->') != 1:
    raise SystemExit('template.html: the marker <!--PAGE-KIT--> must stand exactly once')
template = template.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(template.replace('/*DATA*/null', text))
print('index.html', len(template) + len(text), 'bytes; data', len(text))
