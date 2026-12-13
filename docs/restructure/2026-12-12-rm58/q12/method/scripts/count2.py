# From conts.txt: parity-kind continues whose note opens on or names C1; from added_dates.txt: dates by batch.
import sys, re, collections
L = [l for l in open(sys.argv[1]) if " | kind " in l]
par = [l for l in L if "| kind parity |" in l]
c1 = [l for l in par if re.search(r"\bC1\b", l.split("| kind parity |")[1])]
print(f"b19-24 continues: {len(L)}; kind parity: {len(par)}; parity whose note names C1: {len(c1)}")
d = collections.defaultdict(set)
for l in open(sys.argv[2]):
    f, *dt = l.split()
    d[f.split('/')[0]].add(dt[0] if dt else "none")
for b in sorted(d): print(b, sorted(d[b]))
