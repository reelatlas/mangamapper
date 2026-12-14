import re,sys
# usage: chs.py file regex_for_chapter_href_number
f,rx=sys.argv[1],sys.argv[2]
t=open(f,errors='ignore').read()
raw=re.findall(rx,t)
seen=[];s=set()
for r in raw:
    if r not in s: s.add(r);seen.append(r)
def num(x):
    x=x.replace('-','.').replace('_','.')
    try: return float(x)
    except: return None
vals=[num(x) for x in seen]
bad=[x for x,v in zip(seen,vals) if v is None]
ns=sorted(set(v for v in vals if v is not None))
print('hrefs',len(raw),'unique',len(seen),'unparsed',bad[:10])
if ns:
    print('min',ns[0],'max',ns[-1])
    ints=set(int(x) for x in ns if x==int(x))
    miss=[i for i in range(int(min(ns)) if min(ns)>=1 else 1,int(max(ns))+1) if i not in ints]
    print('int gaps',len(miss),miss[:60]); print('nonint',[x for x in ns if x!=int(x)][:15])
