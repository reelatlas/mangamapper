import re,sys
t=open(sys.argv[1],encoding='utf-8').read()
i=t.find('id="chapterList"'); seg=t[i:] if i>=0 else t
ents=re.findall(r'<a[^>]*href="([^"]*/di-?([0-9.\-]+)hua)"[^>]*>\s*<li.*?<span class="text-ellipsis">([^<]*)</span>(.*?)</li>',seg,re.S)
print('entries',len(ents))
nums=[]
for h,n,x,rest in ents:
    m=re.search(r'第\s*([0-9.]+)',x); nums.append(m.group(1) if m else None)
print('nonnum',[(e[2],e[0][-30:]) for e,n in zip(ents,nums) if n is None][:8])
nn=[n for n in nums if n]; ints=sorted(set(int(float(n)) for n in nn))
print('unique',len(set(nn)),'min',min(nn,key=float),'max',max(nn,key=float))
print('gaps',[k for k in range(ints[0],ints[-1]+1) if k not in ints][:80])
print('nonint',[n for n in nn if '.' in n][:10])
print('first',ents[0][2],'last',ents[-1][2]); print('sample rest',re.sub(r'<[^>]+>','|',ents[0][3])[:120])
print('dates?',re.findall(r'\d{4}[-/]\d\d[-/]\d\d',seg)[:3])
