# usage: python3 -I claim.py <csv>  < lines "claim || url || exact words || level"
import csv,sys,os
p=sys.argv[1]; new=not os.path.exists(p)
with open(p,'a',newline='') as f:
    w=csv.writer(f)
    if new: w.writerow(['claim','url','exact_words','date_read','evidence_level'])
    n=0
    for line in sys.stdin:
        line=line.rstrip('\n')
        if not line.strip(): continue
        a=[x.strip() for x in line.split(' || ')]
        assert len(a)==4, line
        w.writerow([a[0],a[1],a[2],'2026-12-14',a[3]]); n+=1
print('rows added',n)
