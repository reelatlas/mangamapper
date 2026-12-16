import json, collections
BASE = '/private/tmp/claude-501/s/012739196640/scratchpad/calib/'
inst = json.load(open(BASE + 'instances.json'))
out = []


def short(s, n=150):
    if s is None: return '(none)'
    s = str(s).replace('|', '/').replace('\n', ' ')
    return s if len(s) <= n else s[:n] + '...'


def lst(l):
    return ','.join(str(int(c) if float(c).is_integer() else c) for c in l) if l else '-'


for group, shapes in (('S1', ['S1']), ('S2', ['S2']), ('S4', ['S4a', 'S4b'])):
    sel = [x for x in inst if x['shape'] in shapes]
    freq = collections.Counter(x['outcome'] for x in sel)
    order = [o for o, _ in freq.most_common()]
    common, rare = order[:3], order[3:]
    picked, seen_ser, seen_key = [], collections.Counter(), set()

    def take(pool, k):
        pool = sorted(pool, key=lambda x: (seen_ser[x['series']], x['series'], x['ep_late']))
        got = 0
        while got < k and pool:
            pool.sort(key=lambda x: (seen_ser[x['series']], x['series'], x['ep_late']))
            x = pool.pop(0)
            key = (x['series'], x['ep_late'])
            if key in seen_key: continue
            seen_key.add(key); seen_ser[x['series']] += 1; picked.append(x); got += 1

    quota = {common[0]: 4, common[1]: 3, common[2]: 2} if len(common) == 3 else {}
    for o in common: take([x for x in sel if x['outcome'] == o], quota.get(o, 2))
    for o in rare:
        if len(picked) >= 12: break
        take([x for x in sel if x['outcome'] == o], 1)
    while len(picked) < 12:
        before = len(picked); take([x for x in sel if (x['series'], x['ep_late']) not in seen_key], 1)
        if len(picked) == before: break
    out.append(f'\n**{group} examples** ({len(picked)}, {len(seen_ser)} series; outcomes by frequency: ' + ', '.join(f'{o} {freq[o]}' for o in order) + ')\n')
    out.append('| series | shape | ch | earlier ep: chart / researched | later ep: chart / researched | classes | outcome |')
    out.append('|---|---|---|---|---|---|---|')
    for x in picked:
        c = int(x['chapter']) if float(x['chapter']).is_integer() else x['chapter']
        out.append(f"| {x['series']} | {x['shape']} | {c} | ep {x['ep_early']}: `{lst(x['chart_early'])}` / {x['src_early'] or '-'}: {short(x['sent_early'])} | ep {x['ep_late']}: `{lst(x['chart_late'])}` / {x['src_late'] or '-'}: {short(x['sent_late'])} | {x['early'][0]} {x['early'][1]} / {x['late'][0]} {x['late'][1]} | {x['outcome']} |")
open(BASE + 'examples.md', 'w').write('\n'.join(out) + '\n')
print('\n'.join(out))
