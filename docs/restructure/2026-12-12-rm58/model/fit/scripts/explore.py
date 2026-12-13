import json,collections,sys
d='data/'
L=lambda f:[json.loads(l) for l in open(d+f) if l.startswith('{')]
eps=L('episodes.jsonl');ann=L('annotations.jsonl');anc=L('anchors.jsonl');cor=L('correspondence.jsonl');ser={s['id']:s for s in L('series.jsonl')}
print(len(eps),len(ann),len(anc),len(cor),len(ser))
A=collections.defaultdict(list)
for a in ann:A[(a['series_id'],a['episode'])].append(a)
K=collections.defaultdict(set)
for a in anc:K[(a['series_id'],a['episode'])].add(a['source'])
C=collections.defaultdict(set)
for c in cor:C[(c['series_id'],c['episode'])].add(c['alignment'])
print('corr series',collections.Counter(c['series_id'] for c in cor))
print('relation',collections.Counter(s['source_relation'] for s in ser.values()))
kt=collections.Counter()
for e in eps:
  for a in A.get((e['series_id'],e['number']),[]): kt[(a['kind'],e['type'])]+=1
for k,v in sorted(kt.items()):print(k,v)
print('multi-anchor eps',sum(1 for k,v in K.items() if len(v)>1), collections.Counter(tuple(sorted(v)) for v in K.values()))
print('dup episode keys',len(eps)-len({(e['series_id'],e['number']) for e in eps}))
print('kinds per ep',collections.Counter(len(v) for v in A.values()))
