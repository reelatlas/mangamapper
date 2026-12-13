import sys, re, html
# usage: find.py file width phrase [phrase...]
p=sys.argv[1]; w=int(sys.argv[2])
t=open(p,encoding='utf-8',errors='replace').read()
t=re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>',' ',t) if not p.endswith('.txt') else t
t=html.unescape(re.sub(r'<[^>]+>',' ',t)); t=re.sub(r'\s+',' ',t)
for ph in sys.argv[3:]:
    ms=[m.start() for m in re.finditer(re.escape(ph),t,re.I)]
    print(f'--- [{ph}] hits={len(ms)}')
    for s in ms[:2]: print('   ', t[max(0,s-w):s+len(ph)+w])
