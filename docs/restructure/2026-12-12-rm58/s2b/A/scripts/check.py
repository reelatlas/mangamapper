import json, sys
R = '/Users/sean/Projects/mangamapper/'
W = 'docs/restructure/2026-12-12-rm58/wave4b.md'
F = ['id','file','line','stored_words','code_says','ruling','rows_today','verdict','edit']
V = {'holds','differs','no_rows','missing','not_ruled'}
bad = 0
def lines(f): return open(R + f, encoding='utf-8').read().split('\n')
def at(f, n, q):
    L = lines(f)
    return 1 <= n <= len(L) and q in L[n-1]
for i, l in enumerate(open(sys.argv[1]), 1):
    try: r = json.loads(l)
    except Exception as e: print(i, 'not JSON', e); bad += 1; continue
    miss = [k for k in F if k not in r]
    if miss: print(i, 'missing fields', miss); bad += 1
    if r.get('verdict') not in V: print(i, 'bad verdict', r.get('verdict')); bad += 1
    if r.get('file') and not at(r['file'], r['line'], r['stored_words']): print(i, 'stored_words not at', r['file'], r['line']); bad += 1
    for k in ('code_says', 'ruling'):
        q = r.get(k) or {}
        if not q.get('quote'): continue
        f = q.get('file') or W
        if not at(f, q['line'], q['quote']): print(i, k, 'quote not at', f, q['line']); bad += 1
print('checked', i, 'rows;', bad, 'failures')
sys.exit(1 if bad else 0)
