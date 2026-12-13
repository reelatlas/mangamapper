# RM58 q12 restates: the staged AFG pages' text (tags dropped) to data/afg_html_text.txt, and AFL/AFG type counts for those series. Usage: python3 -I afg_text.py <pad>
import json,re,html,sys,collections
P=sys.argv[1]; out=open(f'{P}/data/afg_html_text.txt','w')
for l in open(f'{P}/data/afg_html.jsonl'):
    if not l.startswith('{'): continue
    r=json.loads(l); s=re.sub(r'(?is)<(script|style)\b.*?</\1>',' ',r['raw_html'] or '')
    t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))); i=t.find('Published by')
    print(f"page {r['slug']}: {t[i:i+330]}",file=out)
L=lambda n:[json.loads(l) for l in open(f'{P}/data/{n}') if l.startswith('{')]
afl={r['slug']:r['raw'] for r in L('afl.jsonl')}; afg={r['slug']:r['raw'] for r in L('afg.jsonl')}
for a,g in (('naruto-shippuden','naruto-shippuden'),('one-piece','one-piece'),('boruto-naruto-next-generations','boruto')):
    ca=collections.Counter(e['type'] for e in afl.get(a,{}).get('episodes') or []); cg=collections.Counter(e['type'] for e in afg.get(g,{}).get('episodes') or [])
    print(f'counts {a} afl={dict(ca)} afg={dict(cg)}',file=out)
out.close(); print(open(f'{P}/data/afg_html_text.txt').read())
