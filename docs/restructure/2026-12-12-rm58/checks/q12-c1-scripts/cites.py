import json, re, glob, collections, sys
P, F = sys.argv[1], sys.argv[2]
J = lambda n: [json.loads(l) for l in open(f'{P}/data/{n}.jsonl')]
D = ['wikipedia.org', 'kanzenshuu.com', 'programming-cafe.com', 'mangadex.org', 'detectiveconanworld.com', 'archive.org']
URL = re.compile(r'https?://([^/\s\'"<>\])]+)', re.I)
def hosts(text):
    return [h.lower().split(':')[0] for h in URL.findall(text or '')]
def bare(text, d):
    return len(re.findall(re.escape(d), text or '', re.I))
res = {d: collections.Counter() for d in D}; bareres = {d: collections.Counter() for d in D}
def add(bucket, text):
    for h in hosts(text):
        for d in D:
            if h == d or h.endswith('.' + d): res[d][bucket] += 1
    for d in D: bareres[d][bucket] += bare(text, d)
for a in J('anchornotes'): add('anchors', ' '.join(str(a.get(k) or '') for k in ('note', 'continue_note', 'source', 'continue_source')))
for v in J('vb'): add('boundaries', ' '.join(str(v.get(k) or '') for k in ('source', 'source_page')))
for v in J('ann'): add('annotations', ' '.join(str(v.get(k) or '') for k in ('note', 'basis', 'origin')))
for f in glob.glob(f'{F}/scripts/ingest/lib/rulings/*.ts'): add('rulings', open(f).read())
for f in glob.glob(f'{F}/scripts/ingest/research/batch*/out*/*.json'): add('verdicts', open(f).read())
for d in D: print(d, 'url-hosts', dict(res[d]), sum(res[d].values()), '| bare', dict(bareres[d]), sum(bareres[d].values()))
# archive.org inner
inner = collections.Counter()
AR = re.compile(r'web\.archive\.org/web/[^/\s]+/(?:https?://)?([^/\s\'"<>\])]+)', re.I)
txt = []
for a in J('anchornotes'): txt.append(' '.join(str(a.get(k) or '') for k in ('note', 'continue_note', 'source', 'continue_source')))
for f in glob.glob(f'{F}/scripts/ingest/research/batch*/out*/*.json'): txt.append(open(f).read())
for f in glob.glob(f'{F}/scripts/ingest/lib/rulings/*.ts'): txt.append(open(f).read())
for v in J('vb'): txt.append(str(v.get('source_page') or ''))
for t in txt:
    for h in AR.findall(t): inner[re.sub(r'^www\.', '', h.lower())] += 1
print('archive inner', inner.most_common(6))
# MU skipped variants
mu = J('mu'); ends = [(m['raw'].get('anime') or {}).get('end') for m in mu]
ends = [e for e in ends if e]
for name, rx in [('\\bChap\\b', r'\bChap\b'), ('Chap\\s*\\d', r'Chap\s*\d'), ('Chap', r'Chap'), ('Chap\\.?\\s', r'\bChap\.?\s')]:
    print('MU skipped', name, sum(1 for e in ends if len(re.findall(rx, e)) != 1), 'of', len(ends))
S = {s['id']: s for s in J('series')}; ids = {s['manga_anilist_id'] for s in S.values()}
print('MU skipped (manga held by a series)', sum(1 for m in mu if (m['raw'].get('anime') or {}).get('end') and len(re.findall(r'\bChap\b', m['raw']['anime']['end'])) != 1 and m['manga_anilist_id'] in ids))
