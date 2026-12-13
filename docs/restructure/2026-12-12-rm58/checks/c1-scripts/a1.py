import json,collections,sys
D='/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c1/data/'
L=lambda n:[json.loads(l) for l in open(D+n+'.jsonl')]
S=L('series'); ids={s['id'] for s in S}
print('series',len(S),'perm',collections.Counter(s['permanence'] for s in S))
print('ids manga/anilist present:', 'manga' in ids, 'anilist' in ids)
F=L('flags_open'); keys={f['series_key'] for f in F}
print('open flags',len(F),'keys',len(keys),'not series',len([k for k in keys if k not in ids]))
# both finished per g-25
SK_NONE={'visual_novel','video_game','original','other'}
def instr(st): return st is not None and st not in SK_NONE
bf=[s for s in S if s['status']=='finished' and s['source_type'] and s['source_type']!='other' and ((not instr(s['source_type'])) or s['manga_status']=='finished')]
print('both_finished',len(bf),collections.Counter(s['source_type'] for s in bf))
bfi={s['id'] for s in bf}
fb=[f for f in F if f['series_key'] in bfi]
print('open flags on bf',len(fb),collections.Counter(f['kind'] for f in fb))
ln=[s for s in S if s['source_type']=='light_novel']
print('LN',len(ln),collections.Counter(f"{s['status']}/{s['manga_status']}" for s in ln))
W='sket-dance, bobobo-bo-bo-bobo, rurouni-kenshin, hellsing, noragami, rosario-vampire, d-gray-man, arms-alchemy, blade-of-the-immortal-ona, space-adventure-cobra, emma-a-victorian-romance, detective-school-q, fist-of-the-blue-sky, x, tokyo-mew-mew'.split(', ')
by={s['id']:s for s in S}
for w in W:
  s=by.get(w); print(' W',w, s and (s['status'],s['manga_status'],s['source_type'],s['permanence']))
R=L('runs')
print('runs status',collections.Counter(r['status'] for r in R), 'id range',min(r['id'] for r in R),max(r['id'] for r in R))
for r in R:
  if r['status']!='ok': print(' FAIL',r['id'],r['source'],r['started_at'][:16],r['status'],(r['note'] or '')[:90])
for r in R:
  if r['id'] in (4083,1781): print(' RUN',r)
