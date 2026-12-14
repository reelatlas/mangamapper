import re,sys
f=sys.argv[1]
t=open(f,errors='ignore').read()
items=re.findall(r'<a data-chapter-group[^>]*data-chapter-name="([^"]*)" href="([^"]*)"><strong>([^<]*)</strong><span>([^<]*)',t)
print(len(items))
nums=[]
for n,h,s,d in items:
    m=re.search(r'(\d+(?:\.\d+)?)',s); nums.append(float(m.group(1)) if m else None)
print('titles sample',[i[2] for i in items[:3]],[i[2] for i in items[-3:]])
print('dates sample',[i[3] for i in items[:2]])
ns=sorted(set(x for x in nums if x is not None))
print('unique',len(ns),'min',ns[0] if ns else None,'max',ns[-1] if ns else None)
ints=[int(x) for x in ns if x==int(x)]
if ints:
    miss=[i for i in range(min(ints),max(ints)+1) if i not in set(ints)]
    print('gaps',len(miss),miss[:40]); print('nonint',[x for x in ns if x!=int(x)][:10])
