import sys, re, html, os
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s): super().__init__(); s.out=[]; s.skip=0
    def handle_starttag(s,t,a):
        if t in ('script','style','noscript'): s.skip+=1
        if t in ('p','div','li','h1','h2','h3','h4','h5','br','tr','pre','dt','dd','section','table'): s.out.append('\n')
        if t in ('h1','h2','h3','h4','h5'): s.out.append('## ')
    def handle_endtag(s,t):
        if t in ('script','style','noscript'): s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.out.append(d)
src, dst = sys.argv[1], sys.argv[2]
for f in sorted(os.listdir(src)):
    p=P(); p.feed(open(os.path.join(src,f),encoding='utf-8',errors='replace').read())
    t=''.join(p.out); t=re.sub(r'[ \t\xa0]+',' ',t); t=re.sub(r'\n\s*\n+','\n',t)
    open(os.path.join(dst,f+'.txt'),'w').write(t)
    print(f, len(t))
