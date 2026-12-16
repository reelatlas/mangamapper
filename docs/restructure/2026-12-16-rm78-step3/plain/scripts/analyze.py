import json, collections, sys
BASE = '/private/tmp/claude-501/s/012739196640/scratchpad/calib/'
inst = json.load(open(BASE + 'instances.json'))
out = []
w = out.append

SHAPES = ['S1', 'S2', 'S3', 'S4a', 'S4b', 'S5']


def outcome(x):
    e, l = x['early'][0], x['late'][0]
    if l == 'not listed':
        return 'later lacks it (chart noise)'
    if e in ('not researched', 'no catalog row') or l in ('not researched', 'no catalog row'):
        return 'other: one side not researched'
    if 'part' in (e, l) and {e, l} <= {'part', 'scrap', 'whole'}:
        return 'split across both'
    if e == 'whole' and l in ('scrap', 're-shown'):
        return 'earlier whole, later scrap or re-shown'
    if l == 'whole' and e == 'scrap':
        return 'later whole, earlier scrap'
    if e == 'whole' and l == 'whole':
        return 'other: whole in both'
    if e in ('not listed', 'nowhere earlier') and l == 'whole':
        return 'other: earlier lacks it, later whole'
    if 'moved' in (e, l):
        return 'other: a moved scene'
    return 'other: rest'


CATS = ['split across both', 'earlier whole, later scrap or re-shown', 'later whole, earlier scrap',
        'later lacks it (chart noise)', 'other: whole in both', 'other: earlier lacks it, later whole',
        'other: a moved scene', 'other: one side not researched', 'other: rest']
for x in inst:
    x['outcome'] = outcome(x)
    x['qual'] = bool(x['early'][2] or x['late'][2])


def cell(n, d):
    return f'{n} ({100 * n / d:.0f}%)' if d else '-'


def table1(sel, title):
    w(f'\n**{title}** ({len(sel)} instances)\n')
    w('| earlier | later | n |')
    w('|---|---|---|')
    for (e, l), n in collections.Counter((x['early'][0], x['late'][0]) for x in sel).most_common():
        w(f'| {e} | {l} | {n} |')


w('## Table 1: what the researched record says, by shape\n')
for s in SHAPES:
    sel = [x for x in inst if x['shape'] == s]
    if s in ('S2', 'S3'):
        table1([x for x in sel if x['place'] == 0], f'{s}, the lowest shared chapter')
        table1([x for x in sel if x['place'] == max(y['place'] for y in sel if y['ep_late'] == x['ep_late'] and y['series'] == x['series'])], f'{s}, the highest shared chapter')
    else:
        table1(sel, s)


def table2(selector, title):
    w(f'\n**{title}**\n')
    w('| outcome | ' + ' | '.join(SHAPES) + ' |')
    w('|---|' + '---|' * len(SHAPES))
    per = {s: [x for x in inst if x['shape'] == s and selector(x)] for s in SHAPES}
    w('| instances | ' + ' | '.join(str(len(per[s])) for s in SHAPES) + ' |')
    w('| series | ' + ' | '.join(str(len({x['series'] for x in per[s]})) for s in SHAPES) + ' |')
    for c in CATS:
        w(f'| {c} | ' + ' | '.join(cell(sum(1 for x in per[s] if x['outcome'] == c), len(per[s])) for s in SHAPES) + ' |')
    both = {s: [x for x in per[s] if x['outcome'] != 'other: one side not researched'] for s in SHAPES}
    w('| (both sides researched) | ' + ' | '.join(str(len(both[s])) for s in SHAPES) + ' |')


w('\n## Table 2: shares by shape (every shared chapter counted; S2/S3 count each shared chapter)\n')
table2(lambda x: True, 'All instances')
table2(lambda x: x['qual'], 'Only instances where a researched side carries pages or a part, scrap, moved or re-shown word')
table2(lambda x: x['src_early'] in ('manual', 'wiki') and x['src_late'] in ('manual', 'wiki'), 'Only instances where both episodes are researched rows')

w('\n## Table 4: where the instances come from\n')
w('| series | ' + ' | '.join(SHAPES) + ' | total | qualified |')
w('|---|' + '---|' * (len(SHAPES) + 2))
bys = collections.Counter(x['series'] for x in inst)
for sid, n in bys.most_common():
    w(f'| {sid} | ' + ' | '.join(str(sum(1 for x in inst if x['series'] == sid and x['shape'] == s) or '') for s in SHAPES) + f' | {n} | {sum(1 for x in inst if x["series"] == sid and x["qual"])} |')

w('\n**Table 2 again, the largest series of each shape left out**\n')
w('| outcome | ' + ' | '.join(SHAPES) + ' |')
w('|---|' + '---|' * len(SHAPES))
per = {}
top = {}
for s in SHAPES:
    sel = [x for x in inst if x['shape'] == s]
    t = collections.Counter(x['series'] for x in sel).most_common(1)[0][0]
    top[s] = t
    per[s] = [x for x in sel if x['series'] != t]
w('| left out | ' + ' | '.join(f'{top[s]} ({sum(1 for x in inst if x["shape"] == s and x["series"] == top[s])})' for s in SHAPES) + ' |')
w('| instances left | ' + ' | '.join(str(len(per[s])) for s in SHAPES) + ' |')
for c in CATS:
    w(f'| {c} | ' + ' | '.join(cell(sum(1 for x in per[s] if x['outcome'] == c), len(per[s])) for s in SHAPES) + ' |')
per = {}
for s in SHAPES:
    sel = [x for x in inst if x['shape'] == s and x['qual']]
    if not sel: per[s] = []; top[s] = '-'; continue
    t = collections.Counter(x['series'] for x in sel).most_common(1)[0][0]; top[s] = t
    per[s] = [x for x in sel if x['series'] != t]
w('\n**The same, qualified instances only**\n')
w('| outcome | ' + ' | '.join(SHAPES) + ' |')
w('|---|' + '---|' * len(SHAPES))
w('| left out | ' + ' | '.join(f'{top[s]}' for s in SHAPES) + ' |')
w('| instances left | ' + ' | '.join(str(len(per[s])) for s in SHAPES) + ' |')
for c in CATS:
    w(f'| {c} | ' + ' | '.join(cell(sum(1 for x in per[s] if x['outcome'] == c), len(per[s])) for s in SHAPES) + ' |')

open(BASE + 'tables.md', 'w').write('\n'.join(out) + '\n')
json.dump(inst, open(BASE + 'instances.json', 'w'), indent=1)
print('\n'.join(out))
