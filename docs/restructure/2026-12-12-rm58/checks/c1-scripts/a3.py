import json
D='/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c1/data/'
L=lambda n:[json.loads(l) for l in open(D+n+'.jsonl')]
S=L('series'); A=L('anchors_src')
res={a['series_id'] for a in A if a['source'] not in ('afg','mu','afg-continua')}
NONE={'visual_novel','video_game','original','other'}
known={'manga','manhwa','manhua','webtoon','doujinshi','light_novel','web_novel','novel','visual_novel','video_game','original','other'}
def instr(st): return st in known and st not in NONE
n=0
for s in S:
  if s['status']!='finished': continue
  if not s['source_type'] or s['source_type']=='other': continue
  if instr(s['source_type']):
    if s['manga_status']!='finished': continue
    if s['id'] not in res: continue
  n+=1
print('columns-only pass',n)
