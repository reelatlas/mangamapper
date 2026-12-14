import re,sys
def parse(p):
    t=open(p,errors='replace').read()
    h=re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S)
    rows=[]
    seen=set()
    for u,x in re.findall(r'<a[^>]*href="(/chapter/[^"]+)"[^>]*>(.*?)</a>',h,re.S):
        x=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',x)).strip()
        if u in seen or not x: continue
        seen.add(u); rows.append((u,x))
    tot=re.findall(r'([0-9,]+) chapters? ·',h)
    return rows,tot,re.findall(r'<title[^>]*>(.*?)</title>',t)[0],h
if __name__=='__main__':
    for p in sys.argv[1:]:
        r,tot,ti,h=parse(p)
        print(p.split('/')[-1],ti,'total',tot[:1],'links',len(r),r[:2],r[-2:])
