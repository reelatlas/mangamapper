import re,sys
for s in ['bleach','historys-strongest-disciple-kenichi','sket-dance','inuyasha']:
    t=open(f'series_mangastash_{s}.html',errors='replace').read()
    nums=sorted(set(float(x) for x in re.findall(r'class="chapter-row" data-num="([^"]+)"',t)))
    ints=[int(x) for x in nums if x==int(x)]
    gaps=[i for i in range(min(ints),max(ints)+1) if i not in ints]
    meta=re.findall(r'<span class="chapter-meta">\s*(.*?)\s*</span>',t,re.S)
    print(s,len(nums),nums[0],nums[-1],'gaps',gaps,'nonblank meta',sum(1 for m in meta if m.strip()), 'dates', len(re.findall(r'datetime=|ago\b',t)))
