import re,json,sys
for p in sys.argv[1:]:
    t=open(p,errors='replace').read()
    pp=json.loads(re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>',t,re.S).group(1))['props']['pageProps']
    m=pp['initialManga']; ch=m['chapters']
    nums=[]
    for c in ch:
        x=re.search(r'Chapter ([0-9.]+)',c['name']); nums.append(x.group(1) if x else None)
    print(p.split('/')[-1],m['name'],'total',m['stats']['chaptersCount'],'inline',len(ch),'first',nums[:1],'last-inline',nums[-1:],'newest date',ch[0]['updatedAt'][:10],'oldest-inline date',ch[-1]['updatedAt'][:10],'adult',m['isAdult'],'vols',len(m['volumes']),'fc',m['firstChapter']['name'] if m.get('firstChapter') else None)
    print('  ',[c['name'] for c in ch[:2]])
