import json, collections, sys, os, itertools
D = sys.argv[1]
ser = [json.loads(l) for l in open(os.path.join(D, 'data', 'series.jsonl')) if l.startswith('{')]
W = ['source_type', 'source_relation', 'mapping_mode', 'manga_status', 'visibility']
out = open(os.path.join(D, 'data', 'series_words.txt'), 'w')
def p(*a):
    s = ' '.join(str(x) for x in a); print(s); out.write(s + '\n')
p('series rows', len(ser))
for w in W + ['permanence']:
    p('word', w, sorted(collections.Counter(s[w] for s in ser).items(), key=str))
# value-level equivalence: a=v holds on exactly the rows where b=u
equiv = []
for a, b in itertools.combinations(W, 2):
    for v in {s[a] for s in ser}:
        ra = {s['id'] for s in ser if s[a] == v}
        for u in {s[b] for s in ser}:
            rb = {s['id'] for s in ser if s[b] == u}
            if ra == rb:
                equiv.append((a, v, b, u, len(ra)))
                p('equiv', f'{a}={v}', '<=>', f'{b}={u}', 'rows', len(ra))
# one-way implication on values
for a, b in itertools.permutations(W, 2):
    for v in sorted({s[a] for s in ser}, key=str):
        bs = {s[b] for s in ser if s[a] == v}
        n = sum(1 for s in ser if s[a] == v)
        if len(bs) == 1 and n > 1 and not any(e[0] in (a, b) and e[2] in (a, b) and (e[1] == v or e[3] == v) for e in equiv):
            p('implies', f'{a}={v}', '=>', f'{b}={next(iter(bs))}', 'rows', n)
combos = collections.defaultdict(list)
for s in ser:
    combos[tuple(s[w] for w in W)].append(s['id'])
rows_out = []
for k, ids in sorted(combos.items(), key=lambda kv: -len(kv[1])):
    d = dict(zip(W, k))
    twice = [f'{a}={v} and {b}={u}' for (a, v, b, u, n) in equiv if d[a] == v and d[b] == u]
    p('combo', json.dumps(d), 'count', len(ids), 'examples', ids[:2])
    rows_out.append({**d, 'count': len(ids), 'examples': ids[:2], 'says_twice': twice or None})
json.dump(rows_out, open(os.path.join(D, 'data', 'series_combos.json'), 'w'))
p('combos', len(combos), 'sum', sum(len(v) for v in combos.values()))
