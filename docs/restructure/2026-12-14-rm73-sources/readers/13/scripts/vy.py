import re,sys,glob,html
for f in sorted(glob.glob('series_mangavyvy_*.html')):
    t=open(f,errors='replace').read()
    ti=re.search(r'<title>([^<]*)',t).group(1)
    items=re.findall(r'id="chapter-([^"]+)"\s*>\s*<span>(.*?)</span>\s*<p[^>]*>\s*(.*?)\s*</p>',t,re.S)
    nums=[]
    for n,lab,d in items:
        try: nums.append(float(n))
        except: pass
    s=sorted(set(nums))
    ints=[x for x in s if x==int(x)]
    gaps=[i for i in range(int(min(ints)) if ints else 0,int(max(ints))+1) if i not in ints] if ints else []
    vol=sum('Vol' in l for _,l,_ in items)
    print(f,ti,'n',len(items),'uniq',len(s),'min',s[:1],'max',s[-1:],'gaps',gaps[:40],len(gaps),'vol',vol,'sample',[(n,html.unescape(l),d) for n,l,d in items[:2]],items[-1][2] if items else '')
