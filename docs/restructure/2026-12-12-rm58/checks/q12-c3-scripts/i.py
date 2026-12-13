import json,collections
L=lambda f:[json.loads(l) for l in open('data/'+f)]
C=L('components.jsonl'); W=L('woe.jsonl'); R=L('relations.jsonl'); S={s['id']:s for s in L('series.jsonl')}; T={t['anilist_id']:t['title'] for t in L('al_titles.jsonl')}
print('component kinds',collections.Counter(c['kind'] for c in C))
ns=[c for c in C if c['kind']!='season' and c['episode_start'] is None]
print('null-span non-season',len(ns),'series',len({c['series_id'] for c in ns}),collections.Counter(c['kind'] for c in ns))
print('monogatari',[(c['label'],c['kind'],c['episode_start']) for c in ns if c['series_id']=='monogatari-series'])
print('woe rows',len(W),'display_label set',sum(1 for w in W if w['display_label'] is not None),'origins',collections.Counter(w['origin'] for w in W))
print('made-in-abyss',sorted([(w['position'],w['title'],w['kind'],w['standing'],w['origin'],w['display_label']) for w in W if w['series_id']=='made-in-abyss']))
by=collections.defaultdict(set)
for w in W:
    if w['anilist_id'] is not None: by[w['anilist_id']].add(w['series_id'])
multi={k:v for k,v in by.items() if len(v)>1}
print('anilist ids in >1 series ledger',len(multi),[sorted(v) for v in list(multi.values())[:4]])
rw=L('rwids.jsonl'); print('rwids cols',list(rw[0].keys()),'rows',len(rw))
pairs=collections.defaultdict(set)
for r in R: pairs[(r['from_series'],r['to_series'])].add(r['kind'])
both={tuple(sorted(k)) for k in pairs if (k[1],k[0]) in pairs}
print('relations',len(R),collections.Counter(r['kind'] for r in R),'pairs both dirs',len(both))
pre=[r for r in R if r['kind']=='prequel']; print('prequel rows',len(pre),'mirrored by sequel',sum(1 for r in pre if 'sequel' in pairs.get((r['to_series'],r['from_series']),set())))
print('clannad',[(k,v) for k,v in pairs.items() if 'clannad' in k[0] or 'clannad' in k[1]])
neither=[]
for s in S.values():
    t=T.get(s['anilist_id']) or {}
    if s['title'] not in (t.get('english'),t.get('romaji')): neither.append((s['id'],s['title'],t.get('english'),t.get('romaji')))
print('titles',len(S),'neither',len(neither),neither[:5])
