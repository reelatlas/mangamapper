# cross my shape rule (shapes.py) with the walk reader's touch per entry (entry-touch.jsonl)
import json, sys, collections
sys.path.insert(0, '/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/scripts')
from shapes import classify
c = collections.Counter(); ex = collections.defaultdict(list)
for l in open(sys.argv[1]):
    r = json.loads(l); k = (classify(r['seg']), r['touch']); c[k] += 1
    if len(ex[k]) < 3: ex[k].append(r['seg'])
for k, v in sorted(c.items()): print(v, k, ex[k])
