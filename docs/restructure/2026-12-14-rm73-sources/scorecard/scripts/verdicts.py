# Verdict files: scripts/ingest/research/batch*/out*/*.json (read as data). Builds:
#  - the list rows for the citations (domains of anchors[].sources, repairs[].sources, type_corrections[].sources)
#  - data/verdict_anchors.json: (series_id, episode) -> the LATEST verdict's END/START/chapters_adapted (batch number, then file name)
import json, glob, re, sys, collections, urllib.parse
D = sys.argv[1]; R = '/Users/sean/Projects/mangamapper/scripts/ingest/research'
files = sorted(glob.glob(f'{R}/batch*/out*/*.json'), key=lambda f: (int(re.search(r'batch(\d+)', f).group(1)), f))
dom = collections.Counter(); domex = collections.defaultdict(list); nonurl = collections.Counter()
anchors = {}; types = {}
nfiles = collections.Counter()
for f in files:
    d = json.load(open(f)); sid = d['series_id']; rel = f.split('/research/')[1]
    nfiles[rel.split('/')[0]] += 1
    def cite(srcs, where):
        for s in srcs or []:
            if not isinstance(s, str): continue
            m = re.match(r'https?://([^/]+)', s.strip())
            if m:
                h = m.group(1).lower(); h = h[4:] if h.startswith('www.') else h
                dom[h] += 1
                if len(domex[h]) < 3: domex[h].append(f'{rel} {where}')
            else: nonurl[s[:40]] += 1
    for a in d.get('anchors') or []:
        cite(a.get('sources'), f"anchor ep {a.get('episode')}")
        if isinstance(a.get('episode'), (int, float)) and a.get('end_chapter') is not None:
            anchors[(sid, a['episode'])] = {'end': a['end_chapter'], 'start': a.get('start_chapter'), 'ca': a.get('chapters_adapted'), 'file': rel, 'how': 'anchors[]'}
    for r in d.get('repairs') or []:
        cite(r.get('sources'), f"repair ep {r.get('episode')}")
        k = (sid, r.get('episode'))
        if r.get('field') in ('end_chapter', 'chapter') and isinstance(r.get('episode'), (int, float)) and isinstance(r.get('new'), (int, float)):
            cur = dict(anchors.get(k) or {'start': None, 'ca': None}); cur.update({'end': r['new'], 'file': rel, 'how': f"repairs[] {r['field']}", 'old': r.get('old')}); anchors[k] = cur
    for t in d.get('type_corrections') or []:
        cite(t.get('sources'), 'type_correction')
        eps = t.get('episodes') or ([t['episode']] if 'episode' in t else [])
        for e in eps:
            if isinstance(e, (int, float)) and t.get('type'): types[(sid, e)] = {'type': t['type'], 'file': rel}
json.dump({f'{k[0]}#{k[1]}': v for k, v in anchors.items()}, open(f'{D}/data/verdict_anchors.json', 'w'))
json.dump({f'{k[0]}#{k[1]}': v for k, v in types.items()}, open(f'{D}/data/verdict_types.json', 'w'))
print('files', len(files), dict(nfiles)); print('verdict anchor keys', len(anchors), 'type keys', len(types))
print('domains', len(dom), dom.most_common(30)); print('non-url', sum(nonurl.values()), nonurl.most_common(5))
out = open(f'{D}/rows.jsonl', 'a')
for h, n in dom.most_common(40):
    out.write(json.dumps({'part': 'list', 'source': h, 'table': 'verdict files (scripts/ingest/research/batch*/out*/*.json)', 'column': 'anchors[].sources, repairs[].sources, type_corrections[].sources (host of each URL)', 'rows': n, 'compared_with': None, 'same': None, 'differ': None, 'rule': f'count of cited URLs whose host is this one (www. dropped), over {len(files)} verdict files; {len(dom)} hosts in all, the top 40 listed', 'examples': domex[h]}) + '\n')
out.write(json.dumps({'part': 'list', 'source': '(not a URL)', 'table': 'verdict files', 'column': 'anchors[].sources, repairs[].sources, type_corrections[].sources', 'rows': sum(nonurl.values()), 'compared_with': None, 'same': None, 'differ': None, 'rule': 'count of citation strings that do not start with http(s)://', 'examples': [k for k, _ in nonurl.most_common(3)]}) + '\n')
