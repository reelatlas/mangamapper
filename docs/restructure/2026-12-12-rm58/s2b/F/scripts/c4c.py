import json, re, collections
A=[json.loads(l) for l in open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl')]
k=collections.Counter((r['series_id'],r['episode']) for r in A); print('dup keys',[x for x,c in k.items() if c>1][:5], 'unique',len(k))
SPLIT=re.compile(r'[,;](?![^()]*\))|\s·\s'); bare=re.compile(r'^\d+(\.\d+)?$',re.A); rng=re.compile(r'^\d+(\.\d+)?\s*[-–]\s*\d+(\.\d+)?$',re.A)
L=set(); Ls=set()
for r in A:
    ca=(r.get('chapters_adapted') or '')
    if not ca.strip(): continue
    s=[x.strip() for x in SPLIT.split(ca) if x.strip()]
    if any(not bare.match(x) and not rng.match(x) for x in s): L.add((r['series_id'],r['episode'])); Ls.add(ca)
print('lists by key',len(L),'distinct list strings',len(Ls))
# variants: hyphen-like chars other than - and – ; entries that only fail because of a different dash
alt=[(r['series_id'],r['episode'],x) for r in A for x in [y.strip() for y in SPLIT.split(r.get('chapters_adapted') or '')] if x and re.fullmatch(r'\d+(\.\d+)?\s*[‐-―−~]\s*\d+(\.\d+)?',x)]
print('ranges with other dashes/tilde',len(alt),alt[:5])
