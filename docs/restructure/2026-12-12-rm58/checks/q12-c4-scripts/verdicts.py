import json,sys,glob,collections as C,os
root=sys.argv[1]
c=C.Counter(); by=C.Counter(); n=0; bad=0; files=[]
for f in glob.glob(root+'/scripts/ingest/research/**/*.json',recursive=True):
  try: v=json.load(open(f))
  except Exception: bad+=1; continue
  if not isinstance(v,dict) or 'type_corrections' not in v: continue
  n+=1
  for tc in v.get('type_corrections') or []:
    if isinstance(tc,dict):
      c[tc.get('type')]+=1
      if tc.get('type')=='anime-only-canon':
        b=f.split('/research/')[1].split('/')[0]; by[b]+=1; files.append(f.split('/research/')[1])
print('verdict files with type_corrections key',n,'unparsed json',bad)
print('type_correction types',dict(c))
print('anime-only-canon by batch',dict(by))
print('\n'.join(sorted(files)))
