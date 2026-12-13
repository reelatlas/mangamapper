# Sampled anchors whose URL sources sit on one host: count by file and host.
import json, sys, collections
from urllib.parse import urlparse
c = collections.Counter()
for p in [l.strip() for l in open(sys.argv[1]) if l.strip()]:
    v = json.load(open(p))
    for a in v.get("anchors") or []:
        s = [x for x in a.get("sources") or [] if isinstance(x, str) and x.startswith("http")]
        hosts = {urlparse(u).hostname for u in s}
        if len(hosts) < 2: c[(p.split("research/")[1], ",".join(sorted(h or "" for h in hosts)) or "no-url")] += 1
for (f, h), n in c.most_common(): print(f"{n} | {f} | {h}")
print("one-host anchors:", sum(c.values()))
