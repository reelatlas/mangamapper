import re,sys
for f in sys.argv[1:]:
    t=open(f,encoding='utf8',errors='replace').read()
    i=t.find('detail-chlist')
    if i<0: print(f,'no list'); continue
    lis=re.findall(r'<li>\s*<a href="(/manga/[a-z0-9_]+/(?:v[^/]+/)?c([0-9.]+))/?"(.*?)</li>',t[i:],flags=re.S)
    nums=[l[1] for l in lis]
    vals=sorted(set(float(n) for n in nums)); ints=set(int(v) for v in vals if v==int(v))
    gaps=[i for i in range(int(min(vals)),int(max(vals))+1) if i not in ints]
    vs=[re.search(r'<span class="vol">([^<]*)</span>',l[2]) for l in lis]
    tm=[re.search(r'<span class="time">([^<]*)</span>',l[2]) for l in lis]
    print(f,'rows',len(lis),'distinct',len(vals),'first',min(vals),'last',max(vals),'gaps',gaps[:40],len(gaps),'dec',sum(1 for v in vals if v!=int(v)),'volspan',sum(1 for v in vs if v and v.group(1).strip()),'volprefixed',sum(1 for l in lis if '/v' in l[0]),'dates',tm[0].group(1) if tm[0] else None,tm[-1].group(1) if tm[-1] else None, 'ex',vs[0].group(1) if vs[0] else None, vs[-1].group(1) if vs[-1] else None)
