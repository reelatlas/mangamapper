import json,glob,sys
I="/private/tmp/claude-501/s/222588466362/scratchpad/classify/input"
want={("boruto-naruto-next-generations",24),("soul-eater",36),("soul-eater",38),("dragon-ball-super",6),("ajin-demi-human",19),("ghost-in-the-shell-2026",8),("beelzebub",26)}
for f in glob.glob(I+"/notes-*.jsonl"):
    for l in open(f):
        r=json.loads(l)
        if (r["series"],int(float(r["n"]))) in want:
            print("#####",r["series"],r["n"])
            for a in r["annotations"]: print("ANN",a["kind"],"|",a.get("chapters"),"|",a["note"])
            if r["anchor"]: print("ANCHOR",json.dumps(r["anchor"],ensure_ascii=False))
