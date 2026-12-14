import re,sys
def rng(l):
    out=[];s=p=None
    for x in l:
        if s is None: s=p=x
        elif x==p+1: p=x
        else: out.append(f"{s}-{p}" if s!=p else str(s)); s=p=x
    if s is not None: out.append(f"{s}-{p}" if s!=p else str(s))
    return ','.join(out)
t=open(sys.argv[1],encoding='utf-8').read()
i=t.find('id="chapterList"'); seg=t[i:]
hs=re.findall(r'href="[^"]*/di-?([0-9.\-]+)hua"',seg)
n=set(hs); 
nums=[float(h.replace('-','.')) for h in hs]
mx=int(max(nums)); full=set(float(h.replace("-",".")) for h in hs)
miss=[k for k in range(1,mx+1) if float(k) not in full]
print(sys.argv[1],'entries',len(hs),'max',mx,'missing-integers count',len(miss),rng(miss)[:300])
