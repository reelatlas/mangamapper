import re,sys
for f in sys.argv[1:]:
    t=open(f,encoding='utf8',errors='replace').read()
    t=re.sub(r'<!-- -->','',t)
    items=re.findall(r'id="chapter-(\d+)"[^>]*href="([^"]+)"><span class="text-sm text-white">(?:<span class="mr-1.5 text-blue-400">Vol\.([^<]*)</span>)?Chapter ([0-9.]+)(?:<span class="ml-2 text-gray-400">- ([^<]*)</span>)?</span><span class="text-gray-500 text-xs">([^<]*)</span>',t)
    ids=len(re.findall(r'id="chapter-\d+"',t))
    nums=[i[3] for i in items]
    vals=sorted(set(float(n) for n in nums)); ints=set(int(v) for v in vals if v==int(v))
    gaps=[i for i in range(int(min(vals)),int(max(vals))+1) if i not in ints]
    print(f,'ids',ids,'parsed',len(items),'distinct',len(vals),'first',min(vals),'last',max(vals),'gaps',gaps[:50],len(gaps),'dec',sum(1 for v in vals if v!=int(v)),'titled',sum(1 for i in items if i[4]),'vol',sum(1 for i in items if i[2]),'dates',sorted(set(i[5] for i in items))[:6])
