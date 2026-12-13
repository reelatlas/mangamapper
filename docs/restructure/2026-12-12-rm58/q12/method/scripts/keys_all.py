# Over every verdict in batch14..24 out/*.json and over the sample: files carrying rules_applied (R30),
# a protocol pin key (R31), or a weight: word (T28 sliver clause).
import glob, re, sys
R = "/Users/sean/Projects/mangamapper/scripts/ingest/research"
allf = sorted(f for b in range(14, 25) for f in glob.glob(R + "/batch%d/out/*.json" % b))
samp = [l.strip() for l in open(sys.argv[1]) if l.strip()]
TESTS = [("rules_applied", re.compile(r"rules_applied")),
         ("protocol pin key", re.compile(r'"(protocol|protocol_pin|protocol_hash|pin|protocol_version)"\s*:')),
         ("weight: word", re.compile(r"weight:\s*(significant|sliver)", re.I))]
for name, fs in (("all", allf), ("sample", samp)):
    for label, rx in TESTS:
        n = sum(1 for f in fs if rx.search(open(f).read()))
        print("%s: %s in %d of %d" % (name, label, n, len(fs)))
