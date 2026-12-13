# URLs cut off inside a stored text: host with no path whose last label is not a real TLD; fold to a site by unique host prefix
import json,sys,collections,re
P=sys.argv[1]
TLD={'com','org','net','jp','io','tv','wiki','co','info','me','fr','de','es','it','moe','kr','cn','tw','uk','ru','us','gg','xyz','club','blog','news','mu','biz','site','app','to','fm','be','ca','au','br','eu','nl','pl','se','id','in','vn','cc','ws','la'}
cits=[json.loads(l) for l in open(f'{P}/data/citations.jsonl')]
hosts={c['host'] for c in cits if c['host'] and c['host'].split('.')[-1] in TLD and c['how']=='url' and '/' in c['url'].split('//',1)[-1]}
texts={}
for t in ['chapter_anchors','episode_annotations','watch_order_entries']:
  for l in open(f'{P}/data/{t}.jsonl'):
    if l.startswith('{'):
      r=json.loads(l); texts[f"{t}:{r['series_id']}:{r.get('episode',r.get('position'))}"]=r.get('note') or ''
out=[];atend=0;lens=collections.Counter()
for c in cits:
  if c['how']!='url' or not c['host']: continue
  h=c['host']; rest=c['url'].split('//',1)[-1][len(h):]
  if h.split('.')[-1] in TLD and not h.endswith('.fandom') : continue
  m=[x for x in hosts if x.startswith(h)]
  sites={x for x in m}
  fold=None
  if m:
    regs={'.'.join(x.split('.')[-2:]) if not x.endswith('.jp') else '.'.join(x.split('.')[-3:]) for x in m}
    fold=regs.pop() if len(regs)==1 else None
  note=texts.get(c['ref'],'')
  end=note.rstrip().endswith(c['url']) or note.rstrip()[-1:] in '…'
  i=note.find(c['url']); after=note[i+len(c['url']):i+len(c['url'])+3] if i>=0 else None
  out.append(dict(ref=c['ref'],url=c['url'],store=c['store'],fold=fold,after=after,note_len=len(note)))
json.dump(out,open(f'{P}/data/truncated.json','w'),ensure_ascii=False,indent=0)
print('truncated',len(out),collections.Counter(o['store'] for o in out))
print('fold',collections.Counter(o['fold'] for o in out))
print('after',collections.Counter(o['after'] for o in out).most_common(5))
print('note_len',sorted(collections.Counter(o['note_len'] for o in out).most_common(6)))
