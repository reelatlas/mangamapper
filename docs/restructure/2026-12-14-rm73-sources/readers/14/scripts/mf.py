import re,sys,json
sys.path.insert(0,'/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/14/scripts')
for f in sys.argv[1:]:
    t=open(f,encoding='utf8',errors='replace').read()
    rows=re.findall(r'<td><a class="chapter-link" href="(/Read1_[^"]+)">([^<]*)</a></td>\s*<td>([^<]*)</td>',t)
    nums=[]
    for h,ti,d in rows:
        m=re.match(r'Chapter\s+([0-9.]+)',ti)
        nums.append(m.group(1) if m else None)
    bad=[r[1] for r,n in zip(rows,nums) if n is None]
    nn=[n for n in nums if n]
    vals=sorted(set(float(n) for n in nn)); ints=set(int(v) for v in vals if v==int(v))
    gaps=[i for i in range(int(min(vals)),int(max(vals))+1) if i not in ints]
    dates=[r[2] for r in rows]
    print(f,'rows',len(rows),'distinct',len(vals),'first',min(vals),'last',max(vals),'gaps',gaps[:40],len(gaps),'dec',sum(1 for v in vals if v!=int(v)),'nonchap',bad[:3],'titled',sum(1 for r in rows if ' - ' in r[1]),'dates',min(dates),max(dates))
