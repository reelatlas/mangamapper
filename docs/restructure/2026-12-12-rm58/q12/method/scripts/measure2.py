# Sampled anchors: fandom/wikipedia sources through api.php (R6); anchors whose sources sit on 2+ distinct hosts (R3 proxy);
# type corrections whose why/note opens CONFIRMED AS STORED (agent line 311).
import json, sys, re
from urllib.parse import urlparse
files = [l.strip() for l in open(sys.argv[1]) if l.strip()]
def site(u):
    h = urlparse(u).hostname or ""
    parts = h.split(".")
    if h.endswith("fandom.com"): return "fandom.com:" + parts[0]
    return ".".join(parts[-2:]) if len(parts) >= 2 else h
wiki_src = api = 0; anchors = multi = multi_site = 0; tc = confirmed = 0
for p in files:
    v = json.load(open(p))
    for a in v.get("anchors") or []:
        s = [x for x in a.get("sources") or [] if isinstance(x, str)]
        anchors += 1
        for u in s:
            if "fandom.com" in u or "wikipedia.org" in u:
                wiki_src += 1
                if "api.php" in u: api += 1
        hosts = {urlparse(u).hostname for u in s if u.startswith("http")}
        if len(hosts) >= 2: multi += 1
        if len({site(u) for u in s if u.startswith("http")}) >= 2: multi_site += 1
    for t in v.get("type_corrections") or []:
        tc += 1
        if re.match(r"\s*CONFIRMED AS STORED", str(t.get("why") or t.get("note") or ""), re.I): confirmed += 1
print(f"wiki sources (fandom or wikipedia): {wiki_src}; through api.php: {api}")
print(f"anchors: {anchors}; with sources on 2+ distinct hosts: {multi}; on 2+ distinct sites (a fandom wiki = its subdomain): {multi_site}")
print(f"type_corrections: {tc}; opening CONFIRMED AS STORED: {confirmed}")
