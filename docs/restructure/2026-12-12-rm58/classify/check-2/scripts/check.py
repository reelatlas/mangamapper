import json,glob,sys
I="/private/tmp/claude-501/s/222588466362/scratchpad/classify/input"
W=dict(verdict={"holds","corrected","silent"},
 **{"from":{"source","chain","other_work","author_unpublished","outline","anime","earlier","unknown"}},
 here={"here","elsewhere","unknown"},role={"carries","scene","moment","unknown"},
 story={"turning","part","beside","unknown"},
 how={"as_written","changed","outcome_changed","loose","reshown","retold","unknown"},
 adopted={"accepted","refused","none","unknown"})
claims=[json.loads(l) for l in open(sys.argv[1])]
cases={}
for f in glob.glob(I+"/cases-*.jsonl"):
    for l in open(f): c=json.loads(l); cases[c["case"]]=c
notes={}
for f in glob.glob(I+"/notes-*.jsonl"):
    for l in open(f):
        r=json.loads(l); notes.setdefault((r["series"],float(r["n"])),[]).append(r)
def corpus(c):
    t=[cases[c["case"]]["reason"]]
    for n in c["episodes"]:
        for r in notes.get((c["series"],float(n)),[]):
            for a in r["annotations"]: t+= [a.get("note") or "", a.get("chapters") or ""]
            if r["anchor"]: t+=[r["anchor"].get("note") or "", r["anchor"].get("chapters_adapted") or ""]
    return "\n".join(t)
def found(q,text):
    pos=0
    for part in q.split("..."):
        part=part.strip()
        i=text.find(part,pos)
        if i<0: return part
        pos=i+len(part)
    return None
bad=0; seen={}
vs=[json.loads(l) for l in open(sys.argv[2])]
for v in vs: seen[v["g"]]=seen.get(v["g"],0)+1
for c in claims:
    if seen.get(c["g"])!=1: print("COUNT",c["g"],seen.get(c["g"])); bad+=1
extra=set(seen)-{c["g"] for c in claims}
if extra: print("EXTRA",extra); bad+=1
cm={c["g"]:c for c in claims}
n=0
for v in vs:
    c=cm[v["g"]]; text=corpus(c)
    if v["verdict"] not in W["verdict"]: print("WORD verdict",v["g"]); bad+=1
    if v["adopted"] not in W["adopted"]: print("WORD adopted",v["g"]); bad+=1
    if v["verdict"]!="holds" and not v["changed"]: print("NOCHANGE",v["g"]); bad+=1
    if v["verdict"]=="holds" and v["changed"]: print("HOLDS+CHANGE",v["g"]); bad+=1
    if v["adopted_quote"]:
        m=found(v["adopted_quote"],text)
        if m: print("QUOTE adopted",v["g"],repr(m[:80])); bad+=1
    for p in v["parts"]:
        for k in ("from","here","role","story","how"):
            if p[k] not in W[k]: print("WORD",k,p[k],v["g"]); bad+=1
        m=found(p["quote"],text); n+=1
        if m: print("QUOTE",v["g"],repr(m[:80])); bad+=1
print(f"checked {len(vs)} verdict lines against {len(claims)} claim groups, {n} part quotes against reason+notes:", "ok" if not bad else f"{bad} problems")
