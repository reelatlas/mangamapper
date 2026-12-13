import json,glob,sys
PAD="/private/tmp/claude-501/s/222588466362/scratchpad/classify/check-1"
I="/private/tmp/claude-501/s/222588466362/scratchpad/classify/input"
W=dict(verdict={"holds","corrected","silent"},
 **{"from":{"source","chain","other_work","author_unpublished","outline","anime","earlier","unknown"}},
 here={"here","elsewhere","unknown"},role={"carries","scene","moment","unknown"},
 story={"turning","part","beside","unknown"},how={"as_written","changed","outcome_changed","loose","reshown","retold","unknown"},
 adopted={"accepted","refused","none","unknown"})
claims=[json.loads(l) for l in open(PAD+"/claims.jsonl")]
cases={};notes={}
for f in glob.glob(I+"/cases-*.jsonl"):
    for l in open(f): c=json.loads(l); cases[c["case"]]=c
for f in glob.glob(I+"/notes-*.jsonl"):
    for l in open(f): r=json.loads(l); notes[(r["series"],float(r["n"]))]=r
def corpus(c):
    k=cases[c["case"]]; t=[k["reason"]]
    for n in c["episodes"]:
        r=notes.get((c["series"],float(n)))
        if not r: continue
        for a in r["annotations"]: t+= [a.get("note") or "", a.get("chapters") or ""]
        if r["anchor"]: t+=[r["anchor"].get("note") or "", r["anchor"].get("chapters_adapted") or ""]
    return "\n".join(t)
bad=0; seen={}
for i,l in enumerate(open(PAD+"/verdicts.jsonl")):
    v=json.loads(l); seen[v["g"]]=seen.get(v["g"],0)+1
    c=next(x for x in claims if x["g"]==v["g"]); body=corpus(c)
    if v["verdict"] not in W["verdict"] or v["adopted"] not in W["adopted"]: print("word",v["g"]); bad+=1
    if v["verdict"]!="holds" and not v["changed"]: print("no changed",v["g"]); bad+=1
    qs=[p["quote"] for p in v["parts"]]+([v["adopted_quote"]] if v["adopted_quote"] else [])
    for p in v["parts"]:
        for k in ("from","here","role","story","how"):
            if p[k] not in W[k]: print("word",v["g"],k,p[k]); bad+=1
    for q in qs:
        pos=0
        for part in [s.strip() for s in q.split("...")]:
            j=body.find(part,pos)
            if j<0: print("QUOTE",v["g"],repr(part[:90])); bad+=1; break
            pos=j+len(part)
ids=[c["g"] for c in claims]
miss=[g for g in ids if seen.get(g)!=1]; extra=[g for g in seen if g not in ids]
from collections import Counter
cnt=Counter(json.loads(l)["verdict"] for l in open(PAD+"/verdicts.jsonl"))
print("groups",len(ids),"lines",sum(seen.values()),"missing/dup",miss,"extra",extra,"counts",dict(cnt))
print("ok" if not bad and not miss and not extra else "FAIL %d"%bad)
