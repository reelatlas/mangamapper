"""The other out-of-order shapes, counted (RM58, the continue point): episodes that start below where an earlier
one ended, episodes with no position by type, skips a related work lists, tails and fragments in the stored lists.

Rough counts from the pulled rows, not the pipeline's own walk.
Run: python3 -I other-shapes.py <folder of the pulled .jsonl files>
"""
import json,collections,re,sys
if len(sys.argv) != 2:
    sys.exit('usage: other-shapes.py <data folder>')
D=sys.argv[1].rstrip('/')
L=lambda n:[json.loads(l) for l in open(f'{D}/{n}.jsonl')]
rows=L('anchors-full'); eps=L('episodes'); works=L('works-full'); ser={s['id']:s for s in L('series-full')}
by=collections.defaultdict(list)
for r in rows: by[r['series_id']].append(r)
for s in by: by[s].sort(key=lambda r:r['episode'])
# 1 out of order: an episode that starts below the furthest chapter an earlier episode ended on
back=collections.Counter(); n=collections.Counter()
for s,rs in by.items():
    top=None
    for r in rs:
        n[s]+=1
        st=r['start_chapter'] if r['start_chapter'] is not None else r['chapter']
        if top is not None and float(st)<top: back[s]+=1
        top=max(top or 0,float(r['chapter']))
tot=sum(back.values())
print('1. episodes that start below where an earlier one ended:',tot,'on',len(back),'series of',len(by))
heavy=[(back[s],n[s],s,ser[s]['mapping_mode']) for s in back if back[s]>=10 or back[s]/n[s]>=0.2]
heavy.sort(reverse=True)
print('   series with 10 or more, or a fifth of their episodes:',len(heavy))
for h in heavy[:14]: print('   ',h)
print('   mapping_mode of those:',collections.Counter(h[3] for h in heavy))
# 2 episodes with no position, by type
pos={(r['series_id'],r['episode']) for r in rows}
ec=collections.Counter(); 
for e in eps:
    if e['series_id'] in by: ec[(e['type'], (e['series_id'],e['number']) in pos)]+=1
print('2. episodes on series that hold positions, by type and whether they hold one:')
for k,v in sorted(ec.items(),key=lambda x:-x[1]): print('   ',k,v)
# 3 skips no episode fills that a related work lists
def units(txt):
    out=set()
    for seg in re.split(r'[,;]',txt or ''):
        if re.search(r'fragment|tail|recap|flashback',seg,re.I): continue
        m=re.match(r'\s*(\d+)(?:\s*-\s*(\d+))?',seg)
        if m:
            a=int(m.group(1)); b=int(m.group(2) or a)
            if 0<=b-a<400: out.update(range(a,b+1))
    return out
wk=collections.defaultdict(list)
for w in works:
    u=units(w.get('chapters_adapted'))
    if w.get('chapter') is not None: u.add(int(float(w['chapter'])))
    if u: wk[w['series_id']].append((w['title'],w['kind'],u))
print('   works with chapters:',sum(len(v) for v in wk.values()),'on',len(wk),'series')
holes=[r for r in rows if r['continue_kind']=='hole' and 'never adapted so far' in (r['continue_note'] or '')]
hit=[]
for r in holes:
    m=re.search(r'skipped (?:ch|vol) ([\d,\- ]+)',r['continue_note'])
    hs=units(m.group(1)) if m else {int(float(r['continue_chapter']))}
    for t,k,u in wk.get(r['series_id'],[]):
        if hs & u: hit.append((r['series_id'],r['episode'],sorted(hs)[:3],k,t[:40]))
print('3. skips no episode fills, where a related work lists the chapter:',len({(h[0],h[1]) for h in hit}),'of',len(holes))
for h in hit[:10]: print('   ',h)
# 4 tails: lists that name a tail / end of an earlier chapter below the start
tails=[r for r in rows if re.search(r'\(tail\)|end of',r['chapters_adapted'] or '',re.I)]
print('4. lists naming a tail or an end:',len(tails))
frag=[r for r in rows if re.search(r'fragment',r['chapters_adapted'] or '',re.I)]
print('   lists naming a fragment:',len(frag))
# 5 unit
print('5. mapping modes on series with positions:',collections.Counter(ser[s]['mapping_mode'] for s in by))
# 6 skips no episode fills, on a series where a later canon or mixed episode holds no position
unm=collections.defaultdict(list)
for e in eps:
    if e['type'] in ('canon','mixed') and (e['series_id'],e['number']) not in pos: unm[e['series_id']].append(e['number'])
later=[r for r in holes if any(x>r['episode'] for x in unm.get(r['series_id'],[]))]
print('6. skips no episode fills:',len(holes),'| with a later canon or mixed episode that holds no position:',len(later),'on',len({r['series_id'] for r in later}),'series')
print('   one piece canon or mixed episodes after 425 with no position:',sum(1 for x in unm.get('one-piece',[]) if x>425))
