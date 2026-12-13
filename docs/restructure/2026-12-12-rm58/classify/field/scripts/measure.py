# Counts the episode-type marks on the Bleach Wiki "Episodes" page and lists the column heads of the
# Wikipedia season 20 table. Usage: python3 -I measure.py <PAD>
import json,re,html,sys,os
P=sys.argv[1]; D=os.path.join(P,'downloads')
w=json.load(open(os.path.join(D,'fandom-bleach-Filler.json')))['parse']['wikitext']['*']
marks=re.findall(r"background(?:-color)?:([a-z]+);\"\|\{\{color\|[A-Za-z]+\|'''([^']+)'''",w)
rows=marks  # the legend writes colors with a space after the colon, so it does not match
from collections import Counter
c=Counter(m[1] for m in rows)
out=["Bleach Wiki Episodes page (fandom-bleach-Filler.json): episode-type marks in the episode tables (the legend is not matched)"]
for k in ['Normal','Expansion','Filler','Omake','Recap']: out.append(f"{k}: {c.get(k,0)}")
s=open(os.path.join(D,'wikipedia-shippuden-s20.html'),encoding='utf-8').read()
cols=[html.unescape(re.sub(r'<[^>]+>','',x)).strip() for x in re.findall(r'<th scope="col"[^>]*>(.*?)</th>',s,re.S)]
out.append("Wikipedia Naruto: Shippuden season 20, table column heads: "+" | ".join(cols[:8])+" (the first 8; the rest are home-video tables and a navbox)")
n=len(re.findall(r'(?i)anime[- ]original|filler|non-canon',s))
out.append(f"Wikipedia Naruto: Shippuden season 20, mentions of anime original, filler or non-canon in the whole page: {n}")
open(os.path.join(P,'measure-out.txt'),'w').write("\n".join(out)+"\n"); print("\n".join(out))
