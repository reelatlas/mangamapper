import sys, re, html
p = sys.argv[1]
t = open(p, encoding='utf-8', errors='replace').read()
t = re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>', ' ', t)
t = re.sub(r'(?s)<[^>]+>', ' ', t)
t = html.unescape(t)
t = re.sub(r'[ \t\r\f\v]+', ' ', t)
t = re.sub(r'\n\s*\n+', '\n', t)
pat = sys.argv[2] if len(sys.argv) > 2 else None
if pat:
    for m in re.finditer(pat, t, re.I):
        s = max(0, m.start()-300); print('...', t[s:m.end()+500].replace('\n',' '), '\n---')
else:
    print(t)
