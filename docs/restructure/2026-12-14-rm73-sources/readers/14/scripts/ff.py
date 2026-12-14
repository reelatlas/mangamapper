import re,sys,json
def analyze(nums):
    vals=sorted(set(float(n) for n in nums))
    ints=sorted(set(int(v) for v in vals if v==int(v)))
    gaps=[i for i in range(ints[0],ints[-1]+1) if i not in set(ints)] if ints else []
    dec=[n for n in set(nums) if float(n)!=int(float(n))]
    return dict(entries=len(nums),distinct=len(vals),first=min(vals),last=max(vals),int_gaps=gaps[:60],ngaps=len(gaps),n_decimal=len(dec))
for a in sys.argv[1:]:
    f,slug=a.split('=')
    t=open(f,encoding='utf8',errors='replace').read()
    items=re.findall(r'<a href="(/manga/'+slug+r'/(?:v([^/]+)/)?c([0-9.]+)/1\.html)"\s+title="([^"]*)"',t)
    dates=re.findall(r'<p class="title2">([^<]*)</p>',t)
    nums=[i[2] for i in items]
    print(f,len(items),len(dates),'vols',len(set(i[1] for i in items if i[1])),'titles_with_dash',sum(1 for i in items if ' - ' in i[3]))
    if nums: print(analyze(nums)); print(items[0][0],items[-1][0],dates[:1],dates[-1:])
