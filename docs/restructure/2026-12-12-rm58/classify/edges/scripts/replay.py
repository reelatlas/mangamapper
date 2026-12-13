"""RM58 q12 `edges`: replay the typing precedence on the saved pulls and list the rows where the stored type is not what it gives.
Chain (T4 t.ts:80, resolve.ts:166-196, side-source.ts:63-73): a T6 pin; else AFL's label (anime-only-canon by source kind,
source-kinds.ts:50-61), then the side_source standing; else AFG's staged type; else the canon default (G59).
Run: python3 -I replay.py  (writes PAD/replay_mismatch.jsonl and PAD/replay_out.txt)"""
import collections, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
BASE = '/private/tmp/claude-501/s/222588466362/scratchpad/classify'
IN, PAD = BASE + '/input', BASE + '/edges'
L = lambda p: [json.loads(l) for l in open(p, encoding='utf-8') if l.startswith('{')]
import importlib.util
# reuse the joins and the shift translation of edges.py without re-running its writes: copy the few lines needed
eps = L(IN + '/episodes.jsonl'); ann = L(IN + '/annotations.jsonl'); anc = L(IN + '/anchors.jsonl')
ser = {s['id']: s for s in L(IN + '/series.jsonl')}; ents = L(IN + '/entries.jsonl'); cor = L(PAD + '/correspondence.jsonl')
afl_pages = {r['slug']: r['raw'] for r in L(PAD + '/afl_shows.jsonl')}; afg_pages = {r['slug']: r['raw'] for r in L(PAD + '/afg_pages.jsonl')}
afg_links = L(PAD + '/afg_links.jsonl'); slugs = {s['id']: s.get('afl_slug') for s in L(PAD + '/series_slugs.jsonl')}
spec = importlib.util.spec_from_file_location('shifts', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shifts.py'))
sh = importlib.util.module_from_spec(spec); spec.loader.exec_module(sh); tr = sh.tr
CANON_KINDS = {'video_game', 'original'}  # source-kinds.ts:59-60; every other kind maps AFL anime-canon to filler
WEIGHT = {'chain_source', 'side_story', 'unverified'}  # side-source.ts:32
PARALLEL = {s for s, v in ser.items() if v['source_relation'] == 'parallel'}

E = {(e['series_id'], e['number']): e for e in eps}
PIN = {(en['series'], n): t for en in ents for n, t in en['episodes']}
K = collections.defaultdict(set); [K[(a['series_id'], a['episode'])].add(a['kind']) for a in ann]
ANC = {(a['series_id'], a['episode']) for a in anc}
COR = {(c['series_id'], c['episode']) for c in cor if c['episode'] is not None}
AFL = {}
for sid, slug in slugs.items():
    for ep in (afl_pages.get(slug or '') or {}).get('episodes', []):
        n = tr(sid, ep['number'], 'afl')
        if n is not None and (sid, n) not in AFL: AFL[(sid, n)] = ep['type']
AFG = {}
for l in afg_links:
    if l['series_id'] == 'ranma-1-2': continue
    for ep in (afg_pages.get(l['external_id']) or {}).get('episodes', []):
        n = tr(l['series_id'], ep['number'], 'afg')
        if n is not None and (l['series_id'], n) not in AFG: AFG[(l['series_id'], n)] = ep['type']


def side(t, k):
    if t not in ('canon', 'mixed'): return t
    ks = K.get(k, set())
    if 'side_source' not in ks or 'adopted' in ks: return t
    if k in ANC or ks & WEIGHT or (k[0] in PARALLEL and k in COR): return t
    return 'filler'


out = collections.Counter(); mism = []
for k, e in sorted(E.items()):
    if k in PIN: lane, t = 'pin', PIN[k]
    elif k in AFL:
        a = AFL[k]
        a = ('canon' if ser[k[0]]['source_type'] in CANON_KINDS else 'filler') if a == 'anime-only-canon' else a
        lane, t = 'afl', side(a, k)
    elif k in AFG: lane, t = 'afg', side(AFG[k], k)
    else: lane, t = 'default', side('canon', k)
    same = t == e['type']
    out[(lane, same)] += 1
    if not same: mism.append({'series': k[0], 'episode': k[1], 'stored': e['type'], 'replay': t, 'lane': lane, 'afl': AFL.get(k), 'afg': AFG.get(k), 'kinds': sorted(K.get(k, [])), 'minted_by': e['minted_by']})
lines = [f'replay: {lane} lane, stored type {"equal" if s else "differs"}: {n}' for (lane, s), n in sorted(out.items())]
lines.append(f'replay: {len(mism)} rows where the stored type is not what the chain gives, on {len({m["series"] for m in mism})} series')
by = collections.Counter((m['lane'], m['afl'], m['afg'], m['stored'], m['replay']) for m in mism)
for (lane, a, g, s, r), n in by.most_common(): lines.append(f'replay differs: lane {lane} | afl {a} | afg {g} | stored {s} | replay {r}: {n}')
with open(PAD + '/replay_mismatch.jsonl', 'w', encoding='utf-8') as f:
    for m in mism: f.write(json.dumps(m) + '\n')
open(PAD + '/replay_out.txt', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
