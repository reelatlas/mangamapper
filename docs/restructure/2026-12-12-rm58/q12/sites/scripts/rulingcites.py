# what a ruling's cite array points at: a URL, a verdict or verify file, a doc, or something else
import re,glob,sys,collections,os
P=sys.argv[1]; R='/Users/sean/Projects/mangamapper'
c=collections.Counter(); entries=0; withurl=0
for f in sorted(glob.glob(f'{R}/scripts/ingest/lib/rulings/*.ts')):
  if f.endswith('.test.ts'): continue
  s=open(f).read()
  for m in re.finditer(r'\bcite:\s*\[',s):
    i=m.end(); d=1
    while d and i<len(s): d+={'[':1,']':-1}.get(s[i],0); i+=1
    items=re.findall(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"",s[m.end():i-1])
    entries+=1; u=False
    for a,b in items:
      x=a or b
      k='url' if x.startswith('http') else 'verdict/verify file' if 'research/batch' in x else 'doc' if x.startswith('docs/') else 'other'
      c[k]+=1; u|=k=='url'
    withurl+=u
L=f"ruling cite arrays {entries}; with a URL {withurl}; items "+', '.join(f'{k} {v}' for k,v in c.most_common())
open(f'{P}/data/rulingcites.txt','w').write(L+'\n'); print(L)
