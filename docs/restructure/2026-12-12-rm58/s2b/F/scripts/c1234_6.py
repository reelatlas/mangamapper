import json, re, sys, collections
rows=[json.loads(l) for l in open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl')]
print('rows',len(rows))
SPLIT=re.compile(r'[,;](?![^()]*\))|\s·\s')
bare=re.compile(r'^\d+(\.\d+)?$'); rng=re.compile(r'^\d+(\.\d+)?\s*[-–]\s*\d+(\.\d+)?$')
ne=[r for r in rows if r.get('chapters_adapted') is not None and str(r['chapters_adapted']).strip()!='']
ne_raw=[r for r in rows if r.get('chapters_adapted') not in (None,'')]
print('1: nonempty(trimmed)',len(ne),'series',len({r['series_id'] for r in ne}),'| nonempty(raw)',len(ne_raw))
segs=[]; lists_other=0; other=[]
for r in ne:
    s=[x.strip() for x in SPLIT.split(str(r['chapters_adapted']))]; s=[x for x in s if x]
    segs+=s
    o=[x for x in s if not bare.match(x) and not rng.match(x)]
    if o: lists_other+=1; other+=[(r['series_id'],r['episode'],x) for x in o]
nb=sum(1 for x in segs if bare.match(x)); nr=sum(1 for x in segs if rng.match(x))
print('2: entries',len(segs)); print('3: bare',nb,'range',nr,'other',len(segs)-nb-nr)
print('4: lists with other',lists_other)
print('6:',collections.Counter(r['source'] for r in rows).most_common())
print('6 (nonempty only):',collections.Counter(r['source'] for r in ne).most_common())
json.dump(other,open('other_entries.json','w'))
