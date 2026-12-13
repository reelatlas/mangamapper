# Builds PAD/rows.jsonl, rates.jsonl, shapes.jsonl from the saved outputs. Every data quote is asserted present in its saved file.
import json,sys,re
P=sys.argv[1]; D=P+'/data'; DATE='2026-12-12'
S=f'{P}/scripts/overturned.py'; SUM=f'{D}/summary.txt'
CK=f'{P}/scripts/checks.py'; CKS=f'{D}/checks.txt'
RC=f'{P}/scripts/rulings_count.py'; RCS=f'{D}/rulings-count.txt'
REPO='/Users/sean/Projects/mangamapper'
rows=[]; n=0
def row(claim,kind,source,line,quote,saved,level,check):
    global n; n+=1; rid=f'o-{n}'
    if kind=='data': assert quote in open(f'{P}/{saved}').read(), quote
    rows.append(dict(id=rid,q=12,claim=claim,kind=kind,source=source,line=line,quote=quote,saved=saved,date=DATE,level=level,check=check)); return rid
summ=open(SUM).read().splitlines()
def sline(prefix):
    L=[l for l in summ if l.startswith(prefix)]; assert len(L)==1,prefix; return L[0]
rate_rows={}; shape_rows={}
desc={('afl','episode_type'):'AFL staged episode type against the T6 type ruling (EPISODE_TYPE_OVERRIDES), AFL anime-only-canon read as canon',
      ('afg','episode_type'):'AFG staged episode type against the T6 type ruling, counted only where AFG claims (non-canon, or canon with chapters), as compare.py does',
      ('afg','chart_end_chapter'):"AFG chart's END chapter (the highest chapter listed) against the manual or wiki anchor at the same episode",
      ('afg','continua_end_chapter'):"AFG continua endChapter against the manual or wiki anchor at its endEpisode (season 1 or no season, page used by one series)",
      ('mu','anime_end_chapter'):"MangaUpdates' anime 'end' chapter (strings with exactly one Chap token) against the series' last anchored episode when that anchor is manual or wiki and one series holds the manga"}
for (src,fact),d in desc.items():
    l=sline(f'rate {src} {fact} ')
    m=dict(re.findall(r'(\w+)=([\d.]+)',l))
    rate_rows[(src,fact)]=row(f"{d}: {m['differ']} of {m['settled_rows']} settled rows differ ({float(m['rate'])*100:.1f}%), in {m['series']} series.",'data',S,None,l.split(' source_has_none')[0],'data/summary.txt','measured',f'rerun {S} on PAD and read the rate line; spot-check three rows of data/diffs.jsonl against the staged page')
    for sl in [x for x in summ if x.startswith(f'shape {src} {fact} ')]:
        sh=sl.split()[3]; cnt=re.search(r'count=(\d+) series=(\d+)',sl)
        what={'source_has_none':'the settled value stands but the source gives none at that episode (outside the rate)',
              'other':'rows ruled position-less (A44, anchor-suppressed) where the AFG chart still lists chapters',
              'earlier_chapter':'the source names an earlier chapter than the settled one (overlaps the magnitude shapes)',
              'later_chapter':'the source names a later chapter than the settled one (overlaps the magnitude shapes)'}.get(sh,sh.replace('_',' '))
        shape_rows[(src,fact,sh)]=row(f"{src} {fact}, shape {sh}: {cnt.group(1)} rows in {cnt.group(2)} series; {what}.",'data',S,None,sl.split(' ex=')[0],'data/summary.txt','measured',f'read data/diffs.jsonl for {src} {fact} and recount by shape')
info=[l for l in summ if l.startswith('info ')]
r_join_afl=row('Of 902 episode keys the type ruling holds after merging, 146 cannot be joined to a single staged AFL page and 307 to a single staged AFG page (stitched or multi-page series), so the type rates cover 673 and 454 rows.','data',S,None,[l for l in info if l.startswith('info afl type')][0],'data/summary.txt','measured','extend the join to series_components.afl_slug with afl_offset and recount')
r_aoc=row('232 of the 460 AFL type differences are episodes AFL labels anime-only-canon that the ruling sets to filler or mixed.','data',S,None,'anime_only_canon_in_differ=232','data/summary.txt','measured','count source_value anime-only-canon in data/diffs.jsonl for afl episode_type')
r_map=row("On rows no type ruling touches, the stored type takes AFL's anime-only-canon as canon (518) far more than as filler (13), so reading anime-only-canon as canon matches what the pipeline does.",'data',CK,None,'anime-only-canon->canon:518; anime-only-canon->filler:13','data/checks.txt','measured','read the episode writer in scripts/ingest/lib for the anime-only-canon mapping')
r_held=row('Every one of the 902 ruled episode types stands in the stored episodes table (902 held, 0 differ).','data',CK,None,'override held in stored type: held=902 differ=0 no_stored_row=0','data/checks.txt','measured','rerun checks.py after a fresh episodes pull')
r_18=row("The per-series chart split admits naruto-shippuden (6/6/1) + inuyasha (1/1/2) + one-piece (1/0/0) = 8/7/3, the brief's 18 differences; the page's three series are not named in my brief, so the match is consistent, not proven.",'data',CK,None,'naruto-shippuden:13(6/6/1)','data/checks.txt','reasoned',"read the RM58 calls 4 and 6 page for its three series and compare")
r_mu_skip=row("120 MangaUpdates anime 'end' strings carry other than exactly one Chap token (several works or seasons) and are left out of the MU rate.",'data',S,None,'info mu end strings with not exactly one Chap token (skipped)=120','data/summary.txt','measured','parse the multi-work strings with the G32 parser and recount')
r_co_skip=row('38 AFG continua tables name a later season or sit on a page several series share, and are left out of the continua rate, which therefore rests on 11 rows.','data',S,None,'info afg continua skipped (later season or shared page)=38','data/summary.txt','measured',"convert season-relative endEpisode through the writer's own conversion and recount")
r_t4=row('The type ruling map says source labels are advisory and that it exists where a source misclasses episodes, so its rows are a set chosen because a source was doubted: the type rates are rates among ruled rows, not catalog error rates.','code',f'{REPO}/scripts/ingest/lib/rulings/episode-types.ts',2,'where a source site misclasses episodes against...AFL/AFG labels are advisory','null','reasoned','compare with a random sample of unruled episodes researched blind')
rows[-1]['saved']=None
r_aoc_def=row('The ruling vocabulary defines anime-only-canon as made for the anime but standing as canon.','code',f'{REPO}/scripts/ingest/lib/rulings/episode-types.ts',10,'anime-only-canon = made for the anime but...standing as canon','null','asserted','read T-family ledger record for anime-only-canon');rows[-1]['saved']=None
r_ranma=row("The one AFG chart suppression (Ranma 1/2) records that AFG's chart is in production order while its rows follow broadcast numbering, 41 of 161 rows mis-aligned by the index join.",'code',f'{REPO}/scripts/ingest/lib/rulings/afg-chart-suppressed.ts',16,"41 of 161 rows mis-aligned by the index join",None,'asserted','compare ranma-1-2 chart rows to manual anchors (8 of the chart differences are ranma-1-2 in data/checks.txt)')
r_rc=row('Beyond per-episode rulings, whole source lanes are ruled wrong for 8 series: AFG chart for 1 (ruled by me), AFG continua for 3 (ruled by the session), MU frontier for 4 (ruled by me).','data',RC,None,'map continua-suppressed ruledBy session entries=3','data/rulings-count.txt','measured','read the three suppression files ENTRIES')
r_cmp=row("The staged-page join follows compare.py: a series with exactly one AFL or AFG id, that page staged, episode numbers raw.",'code',f'{REPO}/docs/restructure/2026-12-12-rm58/C/scripts/compare.py',24,'# single-page pairs: one AFL slug and one AFG slug, both staged',None,'asserted','read compare.py one()')
with open(f'{P}/rows.jsonl','w') as f:
    for r in rows: print(json.dumps(r),file=f)
extra={('afl','episode_type'):[r_join_afl,r_aoc,r_map,r_held,r_t4],('afg','episode_type'):[r_join_afl,r_held,r_t4],('afg','chart_end_chapter'):[r_18,r_ranma],('afg','continua_end_chapter'):[r_co_skip],('mu','anime_end_chapter'):[r_mu_skip]}
with open(f'{P}/rates.jsonl','w') as f:
    for l in open(f'{P}/rates.jsonl.raw'):
        r=json.loads(l); r['rows']=[rate_rows[(r['source'],r['fact'])]]+extra[(r['source'],r['fact'])]; print(json.dumps(r),file=f)
with open(f'{P}/shapes.jsonl','w') as f:
    for l in open(f'{P}/shapes.jsonl.raw'):
        r=json.loads(l); r['rows']=[shape_rows[(r['source'],r['fact'],r['shape'])]]
        if r['shape']=='other': r['shape']='other: a row ruled position-less (A44) where the AFG chart lists chapters'
        print(json.dumps(r),file=f)
print(len(rows),'rows')
