# Summarize git log TSV (hash, author name, author date, subject) by author: count, first, last.
import sys, collections
for path in sys.argv[1:]:
    d = collections.defaultdict(list)
    for line in open(path, encoding="utf-8"):
        h, a, dt, *_ = line.rstrip("\n").split("\t")
        d[a].append(dt)
    print("file", path.rsplit("/",1)[-1])
    for a, ds in sorted(d.items(), key=lambda x: -len(x[1])):
        ds.sort()
        print(f"author={a}\tcommits={len(ds)}\tfirst={ds[0]}\tlast={ds[-1]}")
