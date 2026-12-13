import sys,re
f,ids=sys.argv[1],sys.argv[2].split(',')
t=open(f).read()
for m in re.finditer(r"\n  \{\n    id: '([A-Z]\d+)',(.*?)\n  \},",t,re.S):
  if m.group(1) in ids:
    body=m.group(2)
    body=re.sub(r"\n    (aliases|family|ruledBy|ruledOn|origin|layer|witnesses|see):[^\n]*","",body)
    ln=t[:m.start()].count('\n')+2
    print(f"#### {m.group(1)} (line {ln})",body.strip()[:4000],sep='\n')
