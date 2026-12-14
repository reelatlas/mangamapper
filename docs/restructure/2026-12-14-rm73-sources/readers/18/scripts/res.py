import sys,re,html,urllib.parse as u
for f in sys.argv[1:]:
    t=open(f,encoding='utf-8',errors='replace').read()
    print('==',f.split('/')[-1],len(t))
    out=[]
    for m in re.finditer(r'<img[^>]*title="([^"]*)"[^>]*>',t):
        out.append(html.unescape(m.group(1)))
    for m in re.finditer(r'href="https://[^"/]+/manga(?:-raw|-lazy)?/([^"/]+)/?"',t):
        out.append('SLUG '+u.unquote(m.group(1)))
    seen=[]
    for o in out:
        if o not in seen: seen.append(o)
    print(' | '.join(seen)[:900])
