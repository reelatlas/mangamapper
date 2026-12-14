import json, re, collections
A=[json.loads(l) for l in open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl')]
D=[json.loads(l) for l in open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/data/chapter_anchors.jsonl')]
print('B rows',len(A),'series all',len({r['series_id'] for r in A}))
print('D rows',len(D),'series all',len({r['series_id'] for r in D}), 'keys',sorted(D[0].keys()))
ne=[r for r in D if (r.get('chapters_adapted') or '').strip()]
print('D nonempty',len(ne),'series',len({r['series_id'] for r in ne}))
# series with none
s_all={r['series_id'] for r in A}; s_ne={r['series_id'] for r in A if (r.get('chapters_adapted') or '').strip()}
print('series with no list:',len(s_all-s_ne), sorted(s_all-s_ne)[:15])
# differences B vs D
kb={(r['series_id'],r['episode']):r for r in A}; kd={(r['series_id'],r['episode']):r for r in D}
diff=[k for k in kb if k in kd and (kb[k].get('chapters_adapted'),kb[k]['chapter'],kb[k]['source'])!=(kd[k].get('chapters_adapted'),kd[k]['chapter'],kd[k]['source'])]
print('B/D differing rows',len(diff),'onlyB',len(set(kb)-set(kd)),'onlyD',len(set(kd)-set(kb)))
