import json,os,shutil,collections,sys
S='/private/tmp/claude-501/s/012739196640/scratchpad/second/'
R=S+'all/'
miss=[];n=0
for d in sorted(os.listdir(S)):
    if not d.startswith('batch-'): continue
    for f in os.listdir(S+d+'/packets'):
        src=S+d+'/readings/'+f
        if os.path.exists(src): shutil.copy(src,R+f); n+=1
        else: miss.append(d+'/'+f)
print('reading files',n,'missing',len(miss),miss[:12])
c=collections.Counter(); ext=collections.Counter(); lists=0; rows=0
for f in os.listdir(R):
    try: d=json.load(open(R+f))
    except Exception as e: print('UNPARSEABLE',f,str(e)[:60]); continue
    for l in d.get('lists',[]):
        lists+=1; c[l.get('outcome')]+=1
        for r in l.get('rows') or []:
            rows+=1; ext[r.get('extent')]+=1
            if r.get('reshown'): ext['(reshown)']+=1
            if r.get('work'): ext['(other work)']+=1
            if r.get('chapter') is None: ext['(volume row)']+=1
        if l.get('left_out'): c['lists with left_out']+=1
        if any(x.get('chapter') is None for x in (l.get('left_out') or [])): c['lists with a titled left_out']+=1
        if (l.get('remark') or '').lower().startswith('note:'): c['lists whose remark starts note:']+=1
print('lists',lists,dict(c)); print('rows',rows,dict(ext))
