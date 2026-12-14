"""After a skip: how many mapped episodes sit behind a skipped chapter (RM58, the continue point's brainstorm).

A rough count read from the stored continue notes, not the pipeline's own walk (`walkContinue`).
Run: python3 -I after-a-skip.py <folder holding anchors-full.jsonl, pulled by pull-more.sh>
"""
import json, re, collections, sys
if len(sys.argv) != 2:
    sys.exit('usage: after-a-skip.py <data folder>')
rows=[json.loads(l) for l in open(sys.argv[1].rstrip('/') + '/anchors-full.jsonl')]
by=collections.defaultdict(list)
for r in rows: by[r['series_id']].append(r)
fw=[s for s in by if 'food' in s or 'shokugeki' in s]
print(fw)
for s in fw[:1]:
    for r in sorted(by[s],key=lambda r:r['episode']):
        if 13<=r['episode']<=20: print(r['episode'],r['start_chapter'],r['chapter'],r['chapters_adapted'],'|',r['continue_chapter'],r['continue_kind'],r['continue_source'],'|',r['continue_note'])
# rough: pinned episodes under "earliest unread always"
holes=[r for r in rows if r['continue_kind']=='hole']
print('holes',len(holes))
never=[r for r in holes if 'never adapted so far' in (r['continue_note'] or '')]
later=[r for r in holes if 'never adapted so far' not in (r['continue_note'] or '')]
print('never',len(never),'later',len(later))
# for each hole: how many later anchored episodes in the series before the filling episode (later) / to the end (never)
def after(r, until=None):
    return sum(1 for x in by[r['series_id']] if x['episode']>r['episode'] and (until is None or x['episode']<until))
pin_never=[(after(r),r['series_id'],r['episode'],r['continue_chapter']) for r in never]
print('never: series',len({r['series_id'] for r in never}),'later rows behind them (sum, overlapping)',sum(p[0] for p in pin_never))
pin_never.sort(reverse=True)
for p in pin_never[:8]: print(' ',p)
gaps=[]
for r in later:
    m=re.search(r'ep (\d+) adapts',r['continue_note'] or '')
    if m:
        gaps.append((after(r,int(m.group(1))),r['series_id'],r['episode'],r['continue_chapter'],int(m.group(1))))
print('later with ep parsed',len(gaps),'filled by the very next anchored row',sum(1 for g in gaps if g[0]==0),'rows between',sum(g[0] for g in gaps))
gaps.sort(reverse=True)
for g in gaps[:8]: print(' ',g)
# episodes (unique) that sit after a never-filled hole in their series
pinned=set()
for r in never:
    for x in by[r['series_id']]:
        if x['episode']>r['episode']: pinned.add((x['series_id'],x['episode']))
print('unique rows after a never-filled hole',len(pinned),'of',len(rows))
between=set()
for r in later:
    m=re.search(r'ep (\d+) adapts',r['continue_note'] or '')
    if m:
        for x in by[r['series_id']]:
            if r['episode']<x['episode']<int(m.group(1)): between.add((x['series_id'],x['episode']))
print('unique rows between a hole and the episode that fills it',len(between))
