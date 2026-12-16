# a stratified sample of the wave's readings for blind checkers: each sampled list with its packet entry and its reading
import json,os,collections,hashlib
B='/private/tmp/claude-501/s/201709156859/scratchpad/step3/'
R=B+'wave-readings/'; P=B+'packets2/'; OUT=B+'wave-sample/'; os.makedirs(OUT,exist_ok=True)
pool=collections.defaultdict(list)
for f in sorted(os.listdir(R)):
    rd={l['episode']:l for l in json.load(open(R+f))['lists']}
    pk=json.load(open(P+f))
    for p in pk['lists']:
        l=rd.get(p['episode'])
        if not l: continue
        item={'file':f,'series_id':pk['series_id'],'packet':p,'reading':l}
        if l.get('outcome')=='needs_research': pool['needs_research'].append(item); continue
        kinds=set()
        for r in l['rows']:
            kinds.add(r['extent'])
            if r.get('reshown'): kinds.add('reshown')
            if r.get('work'): kinds.add('other_work')
            if r.get('chapter') is None: kinds.add('volume_row')
            if r.get('pages_from') is not None or r.get('pages_to') is not None: kinds.add('pages')
        if l.get('left_out'): kinds.add('left_out')
        if p['wait'] in('shared_chapter','outside_start_end','neighbor_uncountable','listed_twice'): kinds.add('plain_with_worded_partner')
        if kinds=={'whole'}: kinds={'whole_only'}
        for k in kinds: pool[k].append(item)
want={'needs_research':36,'whole_only':18,'shortened':18,'partially_adapted':24,'few_pages':18,'moved_scene':24,'reshown':15,'other_work':15,'volume_row':8,'pages':18,'left_out':15,'plain_with_worded_partner':24}
key=lambda it: hashlib.sha256((it['file']+str(it['packet']['episode'])).encode()).hexdigest()
picked={}; by=collections.Counter()
for k,n in want.items():
    for it in sorted(pool.get(k,[]),key=key)[:n]:
        kk=(it['file'],it['packet']['episode'])
        if kk not in picked: picked[kk]=dict(it,strata=[k]); by[k]+=1
        else: picked[kk]['strata'].append(k)
items=sorted(picked.values(),key=key)
print({k:len(v) for k,v in pool.items()}); print('sampled lists',len(items),dict(by))
G=4
for g in range(G):
    part=items[g::G]
    open(OUT+f'sample-{g+1}.json','w').write(json.dumps(part,ensure_ascii=False,indent=1))
    print(f'sample-{g+1}.json',len(part),'lists',os.path.getsize(OUT+f'sample-{g+1}.json')//1000,'KB')
