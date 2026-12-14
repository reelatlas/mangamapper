import re,sys,datetime
t=open(sys.argv[1],encoding='utf-8').read()
ents=re.findall(r'<li data="([^"]*)" class="chapter">\s*<a href="([^"]*)">\s*([^<]*?)\s*</a>\s*<time[^>]*datetime="(\d+)"',t)
print('entries',len(ents))
nums=[]
for d,h,x,ts in ents:
    m=re.search(r'第\s*([0-9.]+)',x)
    nums.append(m.group(1) if m else None)
print('nonnum',[e[2] for e,n in zip(ents,nums) if n is None][:10])
nn=[n for n in nums if n]
ints=sorted(set(int(float(n)) for n in nn))
print('unique',len(set(nn)),'min',min(nn,key=float),'max',max(nn,key=float))
print('gaps',[i for i in range(ints[0],ints[-1]+1) if i not in ints][:80])
print('nonint',[n for n in nn if '.' in n][:10])
ds=[int(e[3]) for e in ents]
f=lambda s:datetime.datetime.utcfromtimestamp(s).date()
print('dates newest',f(max(ds)),'oldest',f(min(ds)))
print('titles?',set(e[2][:2] for e in ents))
