import json,os,shutil,collections,sys
B='/private/tmp/claude-501/s/201709156859/scratchpad/step3/'
R=B+'wave-readings/'; os.makedirs(R,exist_ok=True)
P=B+'packets2/'
miss=[];n=0
for d in sorted(os.listdir(B+'wave')):
    pk=os.listdir(B+f'wave/{d}/packets')
    for f in pk:
        src=B+f'wave/{d}/readings/{f}'
        if os.path.exists(src): shutil.copy(src,R+f); n+=1
        else: miss.append(f'{d}/{f}')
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
            if r.get('pages_from') is not None or r.get('pages_to') is not None: ext['(with pages)']+=1
        if l.get('left_out'): c['lists with left_out']+=1
print('lists',lists,dict(c)); print('rows',rows,dict(ext))
