import json,sys,glob
I="/private/tmp/claude-501/s/222588466362/scratchpad/classify/input"
want={}
for a in sys.argv[1:]:
    s,eps=a.split(":"); want[s]={float(x) for x in eps.split(",")}
for f in sorted(glob.glob(I+"/notes-*.jsonl")):
    for l in open(f):
        r=json.loads(l)
        if r["series"] in want and float(r["n"]) in want[r["series"]]:
            print("=====",r["series"],r["n"])
            for an in r["annotations"]:
                print("--",an["kind"],"|",an.get("basis"),"|",an.get("chapters"),"\n",an["note"])
            if r["anchor"]: print("-- ANCHOR",r["anchor"].get("chapters_adapted"),"\n",r["anchor"].get("note"))
