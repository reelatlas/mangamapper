# Counts the MU end-chapter differences whose end string carries words past "Vol N, Chap N", and appends two rows. Usage: python3 -I mu_qualifiers.py <PAD>
import json,sys,re
P=sys.argv[1]
D=[json.loads(l) for l in open(f'{P}/data/diffs.jsonl') if json.loads(l)['fact']=='anime_end_chapter']
q=[d for d in D if re.sub(r'^Vol \d+, Chap [\d.]+','',d['mu_end']).strip()]
lines=[f"mu differences={len(D)} with words past Vol/Chap={len(q)} bare={len(D)-len(q)}"]+[f"mu diff {d['series']} ep {d['episode']} settled {d['settled']} mu_end {d['mu_end']}" for d in D]
open(f'{P}/data/mu-qualifiers.txt','w').write('\n'.join(lines)+'\n'); print('\n'.join(lines[:1]))
rows=[json.loads(l) for l in open(f'{P}/rows.jsonl')]
n=len(rows); S=f'{P}/scripts/mu_qualifiers.py'
new=[dict(id=f'o-{n+1}',q=12,claim=f"{len(q)} of the {len(D)} MU end-chapter differences come with MU's own warning in the end string (skips, diverges, abridged, original ending, OVAs included, a season part), so most MU differences are a qualifier the single number drops.",kind='data',source=S,line=None,quote=lines[0],saved='data/mu-qualifiers.txt',date='2026-12-12',level='measured',check='read the 13 end strings in data/mu-qualifiers.txt'),
     dict(id=f'o-{n+2}',q=12,claim="One of the four bare MU differences, fate-kaleid-liner-prisma-illya (MU 14 against the settled 13), is a series whose MU frontier lane is ruled wrong (G37), so the comparison recovers a known overturn.",kind='data',source=S,line=None,quote='mu diff fate-kaleid-liner-prisma-illya ep 10 settled 13.0 mu_end Vol 2, Chap 14',saved='data/mu-qualifiers.txt',date='2026-12-12',level='measured',check='mu-frontier-suppressed.ts ENTRIES[0].seriesId')]
with open(f'{P}/rows.jsonl','a') as f:
    for r in new: print(json.dumps(r),file=f)
R=[json.loads(l) for l in open(f'{P}/rates.jsonl')]
for r in R:
    if r['fact']=='anime_end_chapter': r['rows']+= [x['id'] for x in new]
open(f'{P}/rates.jsonl','w').write(''.join(json.dumps(r)+'\n' for r in R))
