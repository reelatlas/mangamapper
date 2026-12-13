# RM58 q12 restates: shared mistakes, pair by pair, from saved query output and the two rulings files (read as text).
# Usage: python3 -I pairs.py <pad>   -> writes <pad>/data/pairs.txt, one line per figure
import json,sys,re,collections
P=sys.argv[1]; R='/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/'
L=lambda n:[json.loads(l) for l in open(f'{P}/data/{n}') if l.startswith('{')]
out=open(f'{P}/data/pairs.txt','w')
def say(s): print(s); print(s,file=out)
# --- settled types: EPISODE_TYPE_OVERRIDES entries, parsed as text (literal N: 'type' and range(a, b, 'type'))
src=open(R+'episode-types.ts').read()
body=src[src.index('export const ENTRIES'):src.index('export const EPISODE_TYPE_OVERRIDES')]
ruled=collections.defaultdict(dict); unparsed=[]
for m in re.finditer(r"seriesId:\s*'([^']+)'.*?value:(.*?)\n\s*reason:",body,re.S):
    sid,v=m.group(1),m.group(2); n=0
    for a,b,t in re.findall(r"range\((\d+),\s*(\d+),\s*[\"']([^\"']+)[\"']\)",v):
        for e in range(int(a),int(b)+1): ruled[sid][e]=t; n+=1
    for e,t in re.findall(r"[\"']?\b(\d+)[\"']?:\s*[\"']([a-z-]+)[\"']",v):
        ruled[sid][int(e)]=t; n+=1
    if n==0: unparsed.append(sid)
say(f'info type_rulings entries={len(re.findall(r"seriesId:",body))} series={len(ruled)} episodes={sum(len(d) for d in ruled.values())} unparsed={unparsed}')
shifted=set(re.findall(r"seriesId:\s*'([^']+)'",open(R+'numbering-shifts.ts').read()))
# parse check: stored type at a ruled episode (stored has canon/filler/mixed; anime-only-canon stored as canon, T27)
eps={(e['series_id'],e['number']):e for e in L('episodes.jsonl')}
st=lambda t:'canon' if t=='anime-only-canon' else t
chk=agree=0
for sid,d in ruled.items():
    for n,t in d.items():
        r=eps.get((sid,n))
        if r: chk+=1; agree+= r['type']==st(t)
say(f'info parse_check ruled_episodes_with_stored_row={chk} stored_equals_ruling={agree}')
ext=collections.defaultdict(lambda: collections.defaultdict(list))
for e in L('extids.jsonl'): ext[e['series_id']][e['source']].append(e['external_id'])
afl={r['slug']:r['raw'] for r in L('afl.jsonl')}; afg={r['slug']:r['raw'] for r in L('afg.jsonl')}
def one(sid,s,stage):
    ids=ext[sid].get(s,[]); return ids[0] if len(ids)==1 and ids[0] in stage else None
series=[s['id'] for s in L('series.jsonl')]
say(f'info numbering_shift_series_excluded={len(shifted)} afl_types={dict(collections.Counter(e["type"] for r in afl.values() for e in r.get("episodes") or []))} afg_types={dict(collections.Counter(e["type"] for r in afg.values() for e in r.get("episodes") or []))}')
def typepair(norm,label):
    c=agr=shared=bothdiff=oa=ob=okall=0; ser=set(); ex=[]
    for sid in series:
        if sid in shifted or sid not in ruled: continue
        a,g=one(sid,'afl',afl),one(sid,'afg',afg)
        if not a or not g: continue
        at={e['number']:e['type'] for e in afl[a]['episodes']}
        gt={e['number']:e['type'] for e in afg[g].get('episodes') or []}
        for n,t in ruled[sid].items():
            if n not in at or n not in gt: continue
            x,y,s=norm(at[n]),norm(gt[n]),norm(t); c+=1; ser.add(sid)
            if x==y: agr+=1
            if x!=s and y!=s: bothdiff+=1
            if x==y and x!=s: shared+=1; ex.append(f'{sid}:{n}:{at[n]}/{gt[n]}->{t}')
            if x!=s and y==s: oa+=1
            if y!=s and x==s: ob+=1
            if x==s and y==s: okall+=1
    say(f'pair type afl~afg {label} compared={c} series={len(ser)} agree={agr} both_differ_from_settled={bothdiff} shared_mistakes={shared} only_afl_wrong={oa} only_afg_wrong={ob} both_right={okall} examples={";".join(ex[:6])}')
typepair(lambda t:t,'exact')
typepair(lambda t:'canon' if t=='anime-only-canon' else t,'coarse(anime-only-canon=canon)')
# AFL alone and AFG alone against rulings, every series where that one is staged (rate of each, for context)
for s,stage in (('afl',afl),('afg',afg)):
    c=w=0
    for sid in series:
        if sid in shifted or sid not in ruled: continue
        k=one(sid,s,stage)
        if not k: continue
        tt={e['number']:e['type'] for e in stage[k].get('episodes') or []}
        for n,t in ruled[sid].items():
            if n in tt: c+=1; w+= st(tt[n])!=st(t)
    say(f'single type {s}~ruling(coarse) compared={c} wrong={w}')
# --- chapter an episode ends on: settled = research anchors (source manual or wiki); AFG chart staged max(chapters); MU and continua stored anchors
anc=L('anchors.jsonl'); settled={}; mu={}; cont={}
for a in anc:
    k=(a['series_id'],a['episode'])
    if a['source'] in ('manual','wiki'): settled[k]=float(a['chapter'])
    elif a['source']=='mu': mu[k]=float(a['chapter'])
    elif a['source']=='afg-continua': cont[k]=float(a['chapter'])
chart={}
for sid in series:
    if sid in shifted: continue
    for g in ext[sid].get('afg',[]):
        if len(ext[sid]['afg'])!=1 or g not in afg: continue
        for e in afg[g].get('episodes') or []:
            if e.get('chapters'): chart[(sid,e['number'])]=float(max(e['chapters']))
srcs={'afg_chart':chart,'mu_pin':mu,'afg_continua':cont}
for a,b in (('afg_chart','mu_pin'),('afg_chart','afg_continua'),('mu_pin','afg_continua')):
    A,B=srcs[a],srcs[b]; ks=[k for k in A if k in B and k in settled]
    agr=sum(A[k]==B[k] for k in ks); sh=sum(A[k]==B[k]!=settled[k] for k in ks)
    bd=sum(A[k]!=settled[k] and B[k]!=settled[k] for k in ks)
    oa=sum(A[k]!=settled[k] and B[k]==settled[k] for k in ks); ob=sum(B[k]!=settled[k] and A[k]==settled[k] for k in ks)
    both=[k for k in A if k in B]
    say(f'pair chapter {a}~{b} compared={len(ks)} agree={agr} both_differ_from_settled={bd} shared_mistakes={sh} only_a_wrong={oa} only_b_wrong={ob} (both present without a settled anchor={len(both)-len(ks)})')
for s,D in srcs.items():
    ks=[k for k in D if k in settled]; say(f'single chapter {s}~research compared={len(ks)} wrong={sum(D[k]!=settled[k] for k in ks)}')
# --- what research notes name as their sources (settled anchors are not independent of the sites they cite)
pat={'fandom':r'fandom|wiki\b|\bwikia','wikipedia':r'wikipedia|en-wp|\bwp\b|ja-wp','afg':r'\bafg\b|animefillerguide|filler guide','afl':r'\bafl\b|animefillerlist|filler list','mu':r'mangaupdates|\bmu\b','listfist':r'listfist','mal':r'myanimelist|\bmal\b'}
notes=[(a['series_id'],a['episode'],(a['note'] or '').lower()) for a in anc if a['source']=='manual']
cnt=collections.Counter(); nonempty=sum(1 for n in notes if n[2].strip())
for _,_,n in notes:
    for k,p in pat.items():
        if re.search(p,n): cnt[k]+=1
say(f'notes research_anchors={len(notes)} with_note={nonempty} naming '+';'.join(f'{k}:{v}' for k,v in cnt.most_common()))
# research anchors where the AFG chart has a value: does the note name AFG, and agreement split by that
ag=collections.Counter()
for sid,ep,n in notes:
    k=(sid,ep)
    if k not in chart: continue
    cites='afg' if re.search(pat['afg'],n) else 'no-afg'
    ag[(cites,'agree' if chart[k]==settled[k] else 'differ')]+=1
say('notes afg_chart_vs_research by_note_naming_afg '+';'.join(f'{a}/{b}:{v}' for (a,b),v in sorted(ag.items())))
out.close()
# --- variant: AFG counted only where it makes a type claim (non-canon, or canon with chapters listed), as RM58 C's compare.py does; coarse labels; per-series shared mistakes
out=open(f'{P}/data/pairs.txt','a')
norm=lambda t:'canon' if t=='anime-only-canon' else t
c=agr=shared=bothdiff=oa=ob=okall=0; per=collections.Counter(); perc=collections.Counter(); kinds=collections.Counter()
for sid in series:
    if sid in shifted or sid not in ruled: continue
    a,g=one(sid,'afl',afl),one(sid,'afg',afg)
    if not a or not g: continue
    at={e['number']:e['type'] for e in afl[a]['episodes']}
    gt={e['number']:e['type'] for e in afg[g].get('episodes') or [] if e['type']!='canon' or e.get('chapters')}
    for n,t in ruled[sid].items():
        if n not in at or n not in gt: continue
        x,y,s=norm(at[n]),norm(gt[n]),norm(t); c+=1; perc[sid]+=1
        agr+= x==y; bothdiff+= x!=s and y!=s; oa+= x!=s and y==s; ob+= y!=s and x==s; okall+= x==s==y
        if x==y!=s: shared+=1; per[sid]+=1; kinds[f'{x}->{s}']+=1
say(f'pair type afl~afg coarse,afg_claims_only compared={c} series={len(perc)} agree={agr} both_differ_from_settled={bothdiff} shared_mistakes={shared} only_afl_wrong={oa} only_afg_wrong={ob} both_right={okall} shared_by_series={";".join(f"{k}:{v}" for k,v in per.most_common())} shared_kinds={";".join(f"{k}:{v}" for k,v in kinds.most_common())}')
say('compared_by_series '+';'.join(f'{k}:{v}' for k,v in perc.most_common()))
out.close()
# --- the same claims-only variant, Boruto (193 of the rows) apart and alone
out=open(f'{P}/data/pairs.txt','a')
for label,keep in (('without_boruto',lambda s:s!='boruto-naruto-next-generations'),('boruto_only',lambda s:s=='boruto-naruto-next-generations')):
    c=agr=shared=bothdiff=oa=ob=okall=0
    for sid in series:
        if sid in shifted or sid not in ruled or not keep(sid): continue
        a,g=one(sid,'afl',afl),one(sid,'afg',afg)
        if not a or not g: continue
        at={e['number']:e['type'] for e in afl[a]['episodes']}
        gt={e['number']:e['type'] for e in afg[g].get('episodes') or [] if e['type']!='canon' or e.get('chapters')}
        for n,t in ruled[sid].items():
            if n not in at or n not in gt: continue
            x,y,s=norm(at[n]),norm(gt[n]),norm(t); c+=1
            agr+= x==y; bothdiff+= x!=s and y!=s; oa+= x!=s and y==s; ob+= y!=s and x==s; okall+= x==s==y; shared+= x==y!=s
    say(f'pair type afl~afg coarse,afg_claims_only,{label} compared={c} agree={agr} both_differ_from_settled={bothdiff} shared_mistakes={shared} only_afl_wrong={oa} only_afg_wrong={ob} both_right={okall}')
out.close()
