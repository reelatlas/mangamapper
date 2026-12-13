# Counts the dumped ruling entries by map and by who ruled. Usage: python3 -I rulings_count.py <PAD>
import json,sys,collections
P=sys.argv[1]; c=collections.Counter(); ep=collections.Counter()
for l in open(f'{P}/data/rulings.jsonl'):
    r=json.loads(l); c[(r['map'],r['ruledBy'])]+=1
    if r['map']=='episode-types': ep['episodes']+=len(r['value'])
with open(f'{P}/data/rulings-count.txt','w') as f:
    for (m,b),v in sorted(c.items()): print(f'map {m} ruledBy {b} entries={v}',file=f)
    print(f'map episode-types episode keys over all entries={ep["episodes"]}',file=f)
print(open(f'{P}/data/rulings-count.txt').read())
