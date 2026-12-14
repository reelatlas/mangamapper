import re,sys
# usage: chap.py file regex(with one group = number)
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
nums=re.findall(sys.argv[2],t)
seen=[];s=set()
for n in nums:
    if n not in s: s.add(n);seen.append(n)
v=sorted(float(n) for n in seen)
if not v: print("none");sys.exit()
ints=set(int(x) for x in v if x==int(x))
lo,hi=int(min(ints)),int(max(ints))
gaps=[i for i in range(lo,hi+1) if i not in ints]
frac=[x for x in v if x!=int(x)]
print(sys.argv[1],"count",len(seen),"dups",len(nums)-len(seen),"first",v[0],"last",v[-1],"nfrac",len(frac),"ngaps",len(gaps),"gaps",gaps[:40])
