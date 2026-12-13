import json,sys,re
claims={}
for l in open(sys.argv[1]):
    c=json.loads(l); claims[c["g"]]=c
out=[]
for line in open(sys.argv[2]):
    m=re.match(r"=+ (g\d+) ",line)
    if m:
        c=claims[m.group(1)]
        out.append("\n#### CLAIM adopted="+c["adopted"]+"\n")
        for p in c["parts"]:
            out.append("  - "+p["what"]+" | "+"/".join(p[k] for k in ("from","here","role","story","how"))+"\n")
    out.append(line)
open(sys.argv[3],"w").write("".join(out))
