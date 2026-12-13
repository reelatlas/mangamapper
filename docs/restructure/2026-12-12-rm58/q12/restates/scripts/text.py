# RM58 q12 restates: a saved page's text (tags dropped), optionally only paragraphs matching a pattern. Usage: python3 -I text.py <file> [pattern]
import re,sys,html,json
s=open(sys.argv[1],errors='replace').read()
if sys.argv[1].endswith('.json'):
    d=json.loads(s); s=(d.get('parse',{}).get('wikitext',{}) or {}).get('*') or json.dumps(d)[:2000]
s=re.sub(r'(?is)<(script|style)\b.*?</\1>',' ',s); s=re.sub(r'<[^>]+>','\n',s); s=html.unescape(s)
paras=[re.sub(r'\s+',' ',p).strip() for p in s.split('\n')]; paras=[p for p in paras if len(p)>30]
pat=sys.argv[2] if len(sys.argv)>2 else None
for p in paras:
    if not pat or re.search(pat,p,re.I): print('-',p[:700])
