import sys,re,html,urllib.parse as u
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
pat=sys.argv[2]
seen=set()
for m in re.finditer(r'<a\b[^>]*href="([^"]*)"[^>]*>(.*?)</a>',t,re.S):
    h,x=m.group(1),re.sub(r'<[^>]+>','',m.group(2)); x=' '.join(html.unescape(x).split())
    if re.search(pat,u.unquote(h)) and (h) not in seen:
        seen.add(h); print(u.unquote(h)[:110],'|',x[:60])
