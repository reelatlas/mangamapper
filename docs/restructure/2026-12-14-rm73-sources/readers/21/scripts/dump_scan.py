"""Scan the saved metadata102 dump: issues with schema:hasPart by year (2014+), and the three series' parts.
usage: python3 -I dump_scan.py dump/metadata102_json_<ver>.zip"""
import collections, json, sys, zipfile
z = zipfile.ZipFile(sys.argv[1])
g = json.loads(z.read(z.namelist()[0]))['@graph']
types = collections.Counter(x.get('@type') if isinstance(x.get('@type'), str) else str(x.get('@type')) for x in g)
print('records', len(g), types.most_common(6))
haspart = collections.Counter(); maxd = ''
keys = collections.Counter()
for x in g:
    for k in x:
        keys[k] += 1
    if 'schema:hasPart' in x:
        d = x.get('schema:datePublished', '')
        d = d if isinstance(d, str) else str(d)
        if d >= '2014':
            haspart[d[:4]] += 1
        maxd = max(maxd, d)
print('issues with hasPart by year 2014+', sorted(haspart.items()), 'max date', maxd)
print('has hasPart key total', keys['schema:hasPart'])
