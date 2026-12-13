import re,sys
f,ids=sys.argv[1],sys.argv[2].split(',')
s=open(f).read()
pos=[m.start() for m in re.finditer(r"\bid: '([A-Z]+\d+)'",s)]
for i,p in enumerate(pos):
  rid=re.match(r"id: '([A-Z]+\d+)'",s[p:]).group(1)
  if rid in ids:
    end=pos[i+1] if i+1<len(pos) else len(s)
    print('#####',rid, 'line',s[:p].count('\n')+1); print(s[p:end])
