# Every line parses as JSON and carries every field of the brief (a field with nothing to hold is null).
import json, sys
F = ['source', 'table', 'column', 'rows', 'compared_with', 'same', 'differ', 'rule', 'examples']
bad = 0; n = 0
for i, l in enumerate(open(sys.argv[1]), 1):
    n += 1
    try: r = json.loads(l)
    except Exception as e: print('line', i, 'not JSON:', e); bad += 1; continue
    miss = [f for f in F if f not in r]
    if miss: print('line', i, 'missing', miss); bad += 1
    if r.get('part') == 'comparison' and (r['same'] is None or r['differ'] is None or r['rows'] != r['same'] + r['differ']): print('line', i, 'same + differ != rows'); bad += 1
print(f'checked {n} lines against {len(F)} fields: {bad} failing')
sys.exit(1 if bad else 0)
