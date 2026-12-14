import json,glob,sys
for f in sorted(glob.glob(sys.argv[1]+'/atsu_ch_*.json')):
    d=json.load(open(f))['chapters']
    nums=[c['number'] for c in d]
    s=sorted(set(nums))
    ints=set(int(x) for x in s if x==int(x))
    mn,mx=min(s),max(s)
    miss=[i for i in range(int(mn) if mn>=1 else 1,int(mx)+1) if i not in ints]
    dup=len(nums)-len(s)
    print(f.split('/')[-1],'rows',len(d),'distinct',len(s),'first',mn,'last',mx,'nonint',sum(1 for x in s if x!=int(x)),'dupnums',dup,'missing_int',miss[:40],len(miss))
    print('  keys',sorted(d[0].keys()),'sample',d[0]['title'],d[0]['createdAt'], 'titles_nonGeneric',sum(1 for c in d if c['title'] and not c['title'].lower().startswith('chapter')))
    print('  scanlationMangaIds',len(set(c['scanlationMangaId'] for c in d)))
