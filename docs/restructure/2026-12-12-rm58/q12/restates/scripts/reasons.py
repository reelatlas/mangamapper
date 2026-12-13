# RM58 q12 restates: what the type rulings' reasons name (are rulings drawn from AFL/AFG disagreements?). Usage: python3 -I reasons.py <pad>
import re,sys
P=sys.argv[1]; src=open('/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/episode-types.ts').read()
body=src[src.index('export const ENTRIES'):src.index('export const EPISODE_TYPE_OVERRIDES')]
ents=re.findall(r"seriesId:\s*'([^']+)'.*?reason:\s*(.*?)ruledBy",body,re.S)
pat={'names_afl':r'\bAFL\b','names_afg':r'\bAFG\b','names_both':None,'disagree_word':r'disagree|split|differ|conflict','fandom_or_wiki':r'fandom|wiki','wikipedia':r'en-WP|ja-WP|Wikipedia|\bWP\b'}
c={k:0 for k in pat}
for sid,r in ents:
    a=bool(re.search(pat['names_afl'],r)); g=bool(re.search(pat['names_afg'],r))
    c['names_afl']+=a; c['names_afg']+=g; c['names_both']+=a and g
    for k in ('disagree_word','fandom_or_wiki','wikipedia'): c[k]+=bool(re.search(pat[k],r,re.I))
line='reasons entries=%d '%len(ents)+' '.join(f'{k}={v}' for k,v in c.items())
print(line); open(f'{P}/data/reasons.txt','w').write(line+'\n')
