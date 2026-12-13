# T26 / T28 checks over all annotations: python3 -I annos.py PAD
import json, sys, collections
P = sys.argv[1]
def rows(n):
    return [json.loads(l) for l in open(f'{P}/data/{n}.jsonl') if l.strip().startswith('{')]
an = rows('all-annotations'); eps = {(e['series_id'], e['number']): e['type'] for e in rows('all-episodes')}
print('kinds', dict(collections.Counter(a['kind'] for a in an)))
print('adopted by basis', dict(collections.Counter(a['basis'] for a in an if a['kind'] == 'adopted')))
print('basis on non-adopted', sum(1 for a in an if a['kind'] != 'adopted' and a['basis']))
by = collections.defaultdict(set)
for a in an: by[(a['series_id'], a['episode'])].add(a['kind'])
print('adopted rows by type', dict(collections.Counter(eps.get(k) for k, v in by.items() if 'adopted' in v)))
print('side_source rows by type', dict(collections.Counter(eps.get(k) for k, v in by.items() if 'side_source' in v)))
print('retconned rows by type', dict(collections.Counter(eps.get(k) for k, v in by.items() if 'retconned' in v)))
print('unverified rows by type', dict(collections.Counter(eps.get(k) for k, v in by.items() if 'unverified' in v)))
print('annotation on no stored episode', sum(1 for k in by if k not in eps))
