# Draw 4 verdict files from each of batch14..batch24 out/*.json (seed 12), print the list.
import glob, json, os, random, sys
R = "/Users/sean/Projects/mangamapper/scripts/ingest/research"
rng = random.Random(12)
pick = []
for b in range(14, 25):
    files = sorted(glob.glob(f"{R}/batch{b}/out/*.json"))
    pick += rng.sample(files, 4)
out = sys.argv[1]
with open(out, "w") as f:
    for p in pick:
        f.write(p + "\n")
for p in pick: print(p.split("research/")[1])
print("sampled", len(pick))
