# Reads the saved rows and prints what the page could show. Usage: python3 -I look.py <data dir>
import json, sys, re, collections
D = sys.argv[1]
def load(n): return [json.loads(l) for l in open(f'{D}/{n}') if l.strip().startswith('{')]
series = {s['id']: s for s in load('series.jsonl')}
anc = collections.defaultdict(dict)
for a in load('anchors.jsonl'): anc[a['series_id']][a['episode']] = a
afg = {r['slug']: r['raw'] for r in load('afg.jsonl')}
eps = collections.defaultdict(dict)
for e in load('episodes.jsonl'): eps[e['series_id']][e['number']] = e
for sid, s in series.items():
    print('==', sid, {k: s[k] for k in ('status', 'manga_status', 'total_episodes', 'permanence', 'asterisk_review')})
    src = collections.Counter(a['source'] for a in anc[sid].values())
    print('  anchors', dict(src))
    pre = collections.Counter(re.sub(r'\d+', 'N', (a['note'] or 'NO NOTE')[:34]) for a in anc[sid].values() if a['source'] == 'manual')
    print('  manual note heads', pre.most_common(6))
    hosts = collections.Counter()
    for a in anc[sid].values():
        for u in re.findall(r'https?://([^/\s>;]+)', a['note'] or ''): hosts[u] += 1
    print('  cited hosts', hosts.most_common(8))
    conf = collections.Counter(m for a in anc[sid].values() for m in re.findall(r'\[(high|medium|low)[^\]]*\]', a['note'] or ''))
    print('  confidence tags', dict(conf))
    g = afg.get(sid)
    if g:
        print('  afg keys', list(g.keys())[:12], 'episodes', len(g.get('episodes') or []))
        if g.get('episodes'): print('  afg ep sample', json.dumps(g['episodes'][0])[:300])
        dif = []
        for e in g.get('episodes') or []:
            ch = e.get('chapters') or []
            h = anc[sid].get(e['number'])
            if not ch or not h or h['source'] not in ('manual', 'wiki'): continue
            d = float(h['chapter']) - max(ch)
            if d: dif.append((e['number'], max(ch), float(h['chapter'])))
        print('  chart vs research differ', len(dif), dif[:12])
    types = collections.Counter(e['type'] for e in eps[sid].values())
    print('  episode types', dict(types), 'minted_by', dict(collections.Counter(e['minted_by'] for e in eps[sid].values())))
for f in load('flags.jsonl'): print('flag', f['series_key'], f['source'], f['kind'], f['status'], f['created_at'][:10], json.dumps(f['detail'])[:160])
