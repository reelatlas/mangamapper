# Field presence across the sampled verdicts: top-level keys, and the keys of each list's items.
import json, sys, collections
files = [l.strip() for l in open(sys.argv[1]) if l.strip()]
top = collections.Counter(); sub = collections.defaultdict(collections.Counter); nonempty = collections.Counter()
types = collections.defaultdict(collections.Counter)
for p in files:
    v = json.load(open(p))
    if isinstance(v, list): types["__root__"]["list"] += 1; continue
    for k, x in v.items():
        top[k] += 1
        types[k][type(x).__name__] += 1
        if x not in (None, [], {}, ""): nonempty[k] += 1
        if isinstance(x, list):
            seen = set()
            for it in x:
                if isinstance(it, dict): seen |= set(it)
            for s in seen: sub[k][s] += 1
        if isinstance(x, dict):
            for s in x: sub[k][s] += 1
m = len(files)
for k, c in top.most_common():
    print(f"TOP {k}: {c} of {m} (nonempty {nonempty[k]} of {m}) types={dict(types[k])}")
for k in sub:
    print(f"SUB {k}: " + ", ".join(f"{s}={c}" for s, c in sub[k].most_common()))
if "__root__" in types: print("ROOT lists", types["__root__"])
