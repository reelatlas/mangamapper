import re,sys
t=open(sys.argv[1],encoding='utf-8').read()
ents=re.findall(r'class="entry-chapter[^>]*>\s*<a[^>]*href="([^"]*)"[^>]*>\s*([^<]*?)\s*</a>\s*<div class="date[^>]*>([^<]*)<',t)
print('entries',len(ents))
nums=[]
for h,x,d in ents:
    m=re.search(r'第\s*([0-9.]+)',x); 
    if m: nums.append(m.group(1))
    else: print('nonnum',x,h[-40:])
ints=sorted(set(int(float(n)) for n in nums))
print('parsed',len(nums),'unique',len(set(nums)),'min',min(nums,key=float),'max',max(nums,key=float))
print('gaps',[i for i in range(ints[0],ints[-1]+1) if i not in ints][:60])
print('nonint',[n for n in nums if '.' in n][:10])
print('dates',ents[0][2],ents[-1][2])
print('show-all/pagination:',re.findall(r'(load more|もっと見る|すべて|show all|page/\d+)',t,re.I)[:5])
