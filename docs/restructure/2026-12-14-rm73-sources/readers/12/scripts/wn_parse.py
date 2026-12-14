import re,sys,json
def parse(path):
    t=open(path,errors='replace').read()
    h=re.sub(r'<script.*?</script>','',t,flags=re.S)
    parts=h.split('<li class="ch-row"')[1:]
    out=[]
    for p in parts:
        m=re.search(r'href="(/read/[^"]+)"><span class="ch-num">.*?Chapter </span>([^<]*)</span>(?:<span class="ch-title">([^<]*)</span>)?',p,re.S)
        if not m: continue
        d=re.search(r'dateTime="([^"]+)"',p)
        out.append((m.group(1),m.group(2),m.group(3),d.group(1)[:10] if d else None))
    pages=re.findall(r'aria-label="Page (\d+)"',h)
    return out,(pages[-1] if pages else '1'),re.findall(r'<title>(.*?)</title>',h)[0]
if __name__=='__main__':
    for path in sys.argv[1:]:
        o,pg,ti=parse(path)
        n=[x[1] for x in o]
        print(path.split('/')[-1],ti,'rows',len(o),'distinct',len(set(n)),'lastpage',pg,'first',n[:1],'last',n[-1:],'titles',sum(1 for x in o if x[2]),'dates',sum(1 for x in o if x[3]),o[0][3] if o else '')
