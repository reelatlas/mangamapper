import json, collections, re
BASE = '/private/tmp/claude-501/s/012739196640/scratchpad/calib/'
inst = json.load(open(BASE + 'instances.json'))
tables = open(BASE + 'tables.md').read()
examples = open(BASE + 'examples.md').read()
SH = ['S1', 'S2', 'S3', 'S4a', 'S4b', 'S5']


def block(title):
    m = re.search(r'\*\*' + re.escape(title) + r'\*\*\n\n((?:\|.*\n)+)', tables)
    return m.group(1).rstrip('\n')


L = []
w = L.append
w('# Chart overlaps against the researched record (calibration, 2026-12-15)\n')
w('Read-only measure on the dumps in `scratchpad/plain/` and the readings in `scratchpad/second/all/`. Scripts: `match.py`, `measure.py`, `analyze.py`, `examples.py` in this folder; full tables in `tables.md`, every instance in `instances.json`.\n')
w('An instance is one shared (or stray) chapter of one chart pair where at least one of the two catalog rows is `manual` or `wiki` with a sentence. S2 and S3 count each shared chapter, so S2 46 = 23 pairs.\n')
w('## Table 2: what happened, by shape\n')
w('All instances:\n')
w(block('All instances'))
w('\nOnly instances where a researched side carries pages or a part, scrap, moved, re-shown or shortened word (cannot be the chart copied; this filter removes "whole in both" and "chart noise" by construction):\n')
w(block('Only instances where a researched side carries pages or a part, scrap, moved or re-shown word'))
w('\nOnly instances where both episodes are researched rows:\n')
w(block('Only instances where both episodes are researched rows'))
w('\nThe largest series of each shape left out (all instances, then qualified only):\n')
w(block('Table 2 again, the largest series of each shape left out'))
w('')
w(block('The same, qualified instances only'))
w('\nCategories: "split" = a part on one side and a part, scrap or whole on the other. "Chart noise" = the later researched row does not list the chapter. For S4b the earlier side is the latest earlier catalog episode whose record lists the chapter; "earlier lacks it" there means no earlier episode lists it at all.\n')

w('## Table 1: the (earlier, later) class pairs, most common first\n')
w('Top pairs per shape; every pair is in `tables.md`. "not researched" = an `afg` row; "empty sentence" = a `manual` row with no `chapters_adapted`; "unsettled" = the reading is `needs_research`.\n')
w('| shape | n | pairs (earlier / later: count) |')
w('|---|---|---|')


def pairs(sel, k=8):
    c = collections.Counter((x['early'][0], x['late'][0]) for x in sel).most_common()
    s = '; '.join(f'{e} / {l}: {n}' for (e, l), n in c[:k])
    rest = sum(n for _, n in c[k:])
    return s + (f'; {len(c) - k} other pairs: {rest}' if rest else '')


for s in SH:
    sel = [x for x in inst if x['shape'] == s]
    if s in ('S2', 'S3'):
        top = {}
        for x in sel:
            key = (x['series'], x['ep_late'])
            top[key] = max(top.get(key, 0), x['place'])
        lo = [x for x in sel if x['place'] == 0]
        hi = [x for x in sel if x['place'] == top[(x['series'], x['ep_late'])]]
        w(f'| {s} lower | {len(lo)} | {pairs(lo, 6)} |')
        w(f'| {s} higher | {len(hi)} | {pairs(hi, 6)} |')
    else:
        w(f'| {s} | {len(sel)} | {pairs(sel)} |')

w('\n## Table 3: real examples\n')
w('Chosen by script (`examples.py`): the three commonest outcomes first (4, 3, 2), then one of each rarer outcome, spread across series. Sentences cut at 150 characters; `instances.json` has them whole.\n')
for line in examples.strip().split('\n'):
    w(line)

w('\n## Table 4: where the instances come from\n')
w('| series | S1 | S2 | S3 | S4a | S4b | S5 | total | qualified |')
w('|---|---|---|---|---|---|---|---|---|')
bys = collections.Counter(x['series'] for x in inst)
rows = bys.most_common()
for sid, n in rows[:14]:
    w(f'| {sid} | ' + ' | '.join(str(sum(1 for x in inst if x['series'] == sid and x['shape'] == s) or '') for s in SH) + f' | {n} | {sum(1 for x in inst if x["series"] == sid and x["qual"])} |')
rest = [sid for sid, _ in rows[14:]]
w(f'| {len(rest)} more series | ' + ' | '.join(str(sum(1 for x in inst if x['series'] in rest and x['shape'] == s) or '') for s in SH) + f' | {sum(bys[s] for s in rest)} | {sum(1 for x in inst if x["series"] in rest and x["qual"])} |')
open(BASE + 'report_tables.md', 'w').write('\n'.join(L) + '\n')
print(len(L), sum(l.count('\n') + 1 for l in L))
