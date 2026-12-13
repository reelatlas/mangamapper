import json, glob, re, collections, sys
P, F = sys.argv[1], sys.argv[2]
c = collections.Counter(); conf = collections.Counter(); top = collections.Counter(); nonempty = collections.Counter(); n = 0
ann21 = annw = 0; tc = tcc = 0; c1924 = par1924 = parC1 = 0
for b in range(14, 25):
    for f in glob.glob(f'{F}/scripts/ingest/research/batch{b}/out/*.json'):
        v = json.load(open(f))
        if not isinstance(v, dict): continue
        n += 1
        for k, x in v.items():
            top[k] += 1
            if x: nonempty[k] += 1
        for cp in v.get('continue_points') or v.get('continues') or []:
            if not isinstance(cp, dict): continue
            c[(cp.get('kind'), b)] += 1
            if 19 <= b <= 24:
                c1924 += 1
                if cp.get('kind') == 'parity':
                    par1924 += 1
                    if re.search(r'\bC1\b', json.dumps(cp.get('note') or cp.get('why') or '')): parC1 += 1
        for a in v.get('anchors') or []:
            if isinstance(a, dict): conf[a.get('confidence')] += 1
        if b >= 21:
            for a in v.get('annotations') or []:
                ann21 += 1
                if re.search(r'weight:\s*(significant|sliver)', json.dumps(a), re.I): annw += 1
        for t in v.get('type_corrections') or []:
            tc += 1
            if re.match(r'\s*CONFIRMED AS STORED', str(t.get('why', '')) if isinstance(t, dict) else ''): tcc += 1
print('verdict files', n)
print('continue kinds by batch', sorted(((k or 'None'), b, x) for (k, b), x in c.items()))
print('b19-24 continues', c1924, 'parity', par1924, 'parity note names C1', parC1)
print('anchor confidence', dict(conf))
print('annotations b21+', ann21, 'with weight', annw)
print('type_corrections', tc, 'CONFIRMED AS STORED', tcc)
for k in ('zone_level_only', 'anchor_hostile', 'flags_for_sean'): print(k, top[k], 'nonempty', nonempty[k])
# o-33 variant
J = lambda nm: [json.loads(l) for l in open(f'{P}/data/{nm}.jsonl')]
S = J('series'); bym = collections.Counter(s['manga_anilist_id'] for s in S if s['manga_anilist_id'])
ends = [(m['manga_anilist_id'], (m['raw'].get('anime') or {}).get('end')) for m in J('mu')]
sk = lambda e: len(re.findall(r'\bChap\b', e)) != 1
print('o-33 skipped: held by one series', sum(1 for i, e in ends if e and sk(e) and bym[i] == 1), '| zero-token', sum(1 for i, e in ends if e and len(re.findall(r'\bChap\b', e)) == 0), '| 2+', sum(1 for i, e in ends if e and len(re.findall(r'\bChap\b', e)) > 1))
