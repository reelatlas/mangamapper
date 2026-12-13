# counts for the T family: python3 -I count.py PAD
import json, sys, collections
P = sys.argv[1]
def rows(n):
    out = []
    for l in open(f'{P}/data/{n}.jsonl'):
        l = l.strip()
        if l.startswith('{'): out.append(json.loads(l))
    return out
eps = rows('all-episodes'); ser = rows('series-kinds'); wep = rows('witness-episodes'); wan = rows('witness-annotations')
print('episodes.type', dict(collections.Counter(e['type'] for e in eps)))
print('episodes.format', dict(collections.Counter(e['format'] for e in eps)))
print('series.manga_status', dict(collections.Counter(s['manga_status'] for s in ser)))
print('series.source_type', dict(collections.Counter(s['source_type'] for s in ser)))
print('series.asterisk_review', dict(collections.Counter(s['asterisk_review'] for s in ser)))
print('titles with "* Filler"', sum(1 for e in eps if e['title'] and '* Filler' in e['title']))
print('recap format by type', dict(collections.Counter(e['type'] for e in eps if e['format']=='recap')))
want = {'x': range(21,25), 'detective-school-q': range(44,46), 'claymore': range(24,27), 'gto-great-teacher-onizuka': range(42,44),
        'ajin': range(14,27), 'neon-genesis-evangelion': range(25,27), 'fist-of-the-north-star': [57,130], 'zatch-bell': [119], 'detective-conan': [128,1000,1001]}
an = collections.defaultdict(list)
for a in wan: an[(a['series_id'], a['episode'])].append(a['kind'] + ('{'+a['basis']+'}' if a['basis'] else ''))
for e in wep:
    if e['number'] in want.get(e['series_id'], []):
        print('witness', e['series_id'], e['number'], e['type'], e['format'], 'annotations=' + ','.join(sorted(an.get((e['series_id'], e['number']), []))) )
