import re,sys
for f in sys.argv[1:]:
    t=open(f,encoding='utf8',errors='replace').read()
    i=t.find('chapter_list')
    if i<0: print(f,'no list'); continue
    lis=re.findall(r'<li>\s*<a href="(/manga/[a-z0-9_]+/(?:v[^/]+/)?c([0-9.]+)/)"(.*?)</li>',t[i:],flags=re.S)
    nums=[l[1] for l in lis]
    vals=sorted(set(float(n) for n in nums)); ints=set(int(v) for v in vals if v==int(v))
    gaps=[i for i in range(int(min(vals)),int(max(vals))+1) if i not in ints]
    spans=[re.findall(r'<span[^>]*>([^<]*)</span>',l[2]) for l in lis]
    print(f,'rows',len(lis),'distinct',len(vals),'first',min(vals),'last',max(vals),'gaps',gaps[:40],len(gaps),'dec',sum(1 for v in vals if v!=int(v)),'titled',sum(1 for s in spans if len([x for x in s if not x.startswith('Vol')])>1),'vol',sum(1 for l in lis if '/v' in l[0]),'dates',spans[0][-1],spans[-1][-1])
