import re,sys,html
t=open(sys.argv[1],encoding='utf-8').read()
its=re.findall(r'section_slot=(\d+)&amp;chapter_slot=(\d+)"[^>]*class="comics-chapters__item"[^>]*><div[^>]*><span[^>]*>([^<]*)</span>',t)
print(sys.argv[1].split('/')[-1],'items',len(its))
from collections import Counter
print(' sections',Counter(s for s,c,x in its))
def rng(l):
    out=[];s=p=None
    for x in l:
        if s is None: s=p=x
        elif x==p+1: p=x
        else: out.append(f"{s}-{p}" if s!=p else str(s)); s=p=x
    if s is not None: out.append(f"{s}-{p}" if s!=p else str(s))
    return ','.join(out)
kinds=Counter()
chap=[];vol=[]
for s,c,x in its:
    x=html.unescape(x).strip()
    m=re.match(r'第\s*([0-9.]+)\s*話',x); v=re.match(r'第\s*([0-9]+)\s*卷',x)
    if m: chap.append(m.group(1))
    elif v: vol.append(int(v.group(1)))
    else: kinds[re.sub(r'\d+','N',x)[:20]]+=1
print(' chapters(話)',len(chap),'vols(卷)',len(vol),'other',kinds.most_common(6))
if chap:
    ints=sorted(set(int(float(n)) for n in chap)); 
    print(' chap min/max',min(chap,key=float),max(chap,key=float),'missing',rng([k for k in range(ints[0],ints[-1]+1) if k not in ints])[:200],'nonint',[n for n in chap if '.' in n][:6],'dups',len(chap)-len(set(chap)))
if vol: print(' vol',min(vol),max(vol),'missing',rng([k for k in range(min(vol),max(vol)+1) if k not in set(vol)]))
print(' first3',[html.unescape(x) for s,c,x in its[:3]],'last3',[html.unescape(x) for s,c,x in its[-3:]])
print(' status',re.findall(r'og:novel:status" content="([^"]*)',t),'updated',re.findall(r'og:novel:update_time" content="([^"]*)',t))
