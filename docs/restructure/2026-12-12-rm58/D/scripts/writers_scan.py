# For each top-level script in scripts/ingest: count direct write calls, dry-run mentions, and calls of the shared lib writers.
import re, sys, os
root = sys.argv[1]
w = re.compile(r"\.(insert|update|upsert|delete|rpc)\(")
d = re.compile(r"dry-run|dryRun|DRY")
h = re.compile(r"syncMintedRows|applyContinua|syncAnchors|applyMuFrontier|resolveSeries|upsertAnnotation|setContinue|writeContinue|registerIds|seedSeries|adopt")
for f in sorted(os.listdir(root)):
    if not f.endswith('.ts'): continue
    t = open(os.path.join(root, f)).read().splitlines()
    n = sum(1 for l in t if w.search(l)); dr = sum(1 for l in t if d.search(l)); lw = sum(1 for l in t if h.search(l))
    if n or lw: print(f"{f} writes={n} dryflag={dr} libwriters={lw}")
