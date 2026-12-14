import re,collections,glob
for f in sorted(glob.glob('series_swarm_*.html')):
    t=open(f,errors='replace').read().replace('\\"','"')
    ch=re.findall(r'"id":"[^"]*","is_official":(?:true|false),"lang":"([^"]*)","manga_id":"[^"]*","number":"([^"]*)","published_date":"([^"]*)","scan_group":"([^"]*)","source":"([^"]*)","title":"([^"]*)"',t)
    print(f,len(ch),collections.Counter(c[0] for c in ch).most_common(6))
    for lang in ['en']:
        e=[c for c in ch if c[0]==lang]
        nums=set()
        for c in e:
            try:nums.add(float(c[1]))
            except:pass
        s=sorted(nums)
        if not s: print('  no en');continue
        ints={int(x) for x in s if x==int(x)}
        gaps=[i for i in range(int(min(ints)),int(max(ints))+1) if i not in ints]
        print('  en entries',len(e),'uniq',len(s),'min',s[0],'max',s[-1],'gaps',len(gaps),gaps[:30],'titles',collections.Counter(c[5] for c in e).most_common(2),'dates',e[0][2],e[-1][2],'sources',collections.Counter(c[4] for c in e).most_common(4))
