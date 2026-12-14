import json, re, collections
A=[json.loads(l) for l in open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl')]
SPLIT=re.compile(r'[,;](?![^()]*\))|\s·\s')
bareA=re.compile(r'^\d+(\.\d+)?$',re.A); rngA=re.compile(r'^\d+(\.\d+)?\s*[-–]\s*\d+(\.\d+)?$',re.A)
ne=[r for r in A if (r.get('chapters_adapted') or '').strip()]
cnt=0; single=collections.Counter()
for r in ne:
    s=[x.strip() for x in SPLIT.split(r['chapters_adapted'])]; s=[x for x in s if x]
    o=[x for x in s if not bareA.match(x) and not rngA.match(x)]
    if o: cnt+=1
    for x in o:
        if re.search(r'[^\x20-\x7e]',x) and not re.search(r'[a-zA-Z(]',x): single[x]+=1
print('ASCII regex lists-with-other',cnt)
print('non-ascii, letterless other entries:',single.most_common(20))
# entries that are only odd punctuation/whitespace
odd=[(r['series_id'],r['episode'],x) for r in ne for x in [y.strip() for y in SPLIT.split(r['chapters_adapted'])] if x and not re.search(r'[A-Za-z]',x) and not bareA.match(x) and not rngA.match(x)]
print('letterless other entries',len(odd)); print(odd[:40])
