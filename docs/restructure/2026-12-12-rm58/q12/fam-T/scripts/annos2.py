# lists behind annos.py: python3 -I annos2.py PAD
import json, sys, collections
P = sys.argv[1]
def rows(n):
    return [json.loads(l) for l in open(f'{P}/data/{n}.jsonl') if l.strip().startswith('{')]
an = rows('all-annotations'); eps = {(e['series_id'], e['number']): e['type'] for e in rows('all-episodes')}
for a in an:
    if a['kind'] == 'unverified': print('unverified', a['series_id'], a['episode'], eps.get((a['series_id'], a['episode'])))
print('adopted community by series', dict(collections.Counter(a['series_id'] for a in an if a['kind'] == 'adopted' and a['basis'] == 'community')))
orph = collections.Counter(a['series_id'] for a in an if (a['series_id'], a['episode']) not in eps)
print('orphan annotations by series', dict(orph))
by = collections.defaultdict(set)
for a in an: by[(a['series_id'], a['episode'])].add(a['kind'])
print('side_source canon/mixed without adopted', sorted(f'{k[0]} {k[1]} {eps[k]}' for k, v in by.items() if 'side_source' in v and eps.get(k) in ('canon','mixed') and 'adopted' not in v))
