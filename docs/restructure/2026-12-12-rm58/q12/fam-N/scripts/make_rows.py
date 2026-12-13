"""fam-N: writes rows.jsonl (the findings), one claim a row."""
import json, sys, os
PAD = sys.argv[1]
R = '/Users/sean/Projects/mangamapper/'
L = R + 'scripts/ingest/lib/'
N = L + 'ledger/n.ts'
AUD = R + 'scripts/ingest/audit-ui-truth.ts'
CHK = PAD + '/scripts/check.py'
DET = PAD + '/scripts/detail.py'
WOE = PAD + '/scripts/woe.py'
Q = R + 'docs/restructure/2026-12-12-rm58/tools/q.mjs'
D = '2026-12-12'
rows = []
def code(claim, path, line, quote, level='measured', check=None, kind='code'):
    rows.append(dict(claim=claim, kind=kind, source=path, line=line, quote=quote, saved=None, read_by=None, date=D, level=level,
                     check=check or f'open {path} at line {line}'))
def data(claim, script, saved, quote, level='measured', check=None):
    rows.append(dict(claim=claim, kind='data', source=script, line=None, quote=quote, saved=saved, read_by=None, date=D, level=level,
                     check=check or f'rerun {script} on {saved}'))

code('applyEpisodeFloor floors only an overshoot of 2 or less unless the series is in EXTRAS_ADOPTED, as N1 says.',
     L + 'resolve.ts', 220, 'if (overshoot > 2 && !EXTRAS_ADOPTED.has(seriesId)) return; // flag-first: research before adopting')  # fn-1
code("resolveSeries feeds the floor the AFL max translated into our space, as N1's 2026-08-28 clause says.",
     L + 'resolve.ts', 611, "const aflMax = translatedMax(id, page.episodes, 'afl', SOURCE_NUMBERING_SHIFTS);")  # fn-2
data('Of 373 series with episode rows, 2 store a highest row above max(aired, total), both by more than 2 (unadopted, so N1 leaves their totals).',
     CHK, PAD + '/data/check.txt', 'A N1 series with rows=373 overshoot(max row > max(aired,total))=2 of_which_gt2=2')  # fn-3
data('black-clover stores AFL-minted rows to 176 while aired is 170 and total is null: the card count and the list disagree by 6.',
     CHK, PAD + '/data/check.txt', 'A  over black-clover maxrow=176 aired=170 total=None')  # fn-4
code('refreshStitchedVolatile applies the episode floor and then the community cap, the order N34 and N3 state.',
     L + 'resolve.ts', 252, 'applyEpisodeFloor(seriesId, volatile, topEp?.[0]?.number ?? 0);...applyCommunityCap(seriesId, volatile);')  # fn-5
code('filterEpisodeRows runs translation, then the cap, then the T27 anime-canon standing (and T26, G53, G54 after it): more steps than the three N18 names, in an order that keeps N18 true.',
     L + 'resolve.ts', 163, 'applyNumberingShift({ drop: [], shifts: [] }, rows);...const capped = o ? translated.filter((r) => r.number <= o.cap) : translated;...const standing = aflAnimeCanonStanding(opts?.sourceType);', level='reasoned')  # fn-6
code("The stitched AFL path deletes stale AFL rows only up to max(page max, translated max): the raw source max that N19's stale zone (ourMax, sourceMax] names is never the ceiling.",
     L + 'resolve.ts', 576, "const srcMax = translatedMax(existing.id, page.episodes, 'afl', SOURCE_NUMBERING_SHIFTS);...await syncMintedRows(existing.id, stitchedRows, 'afl', Math.max(ourPageMax, srcMax));", level='reasoned')  # fn-7
code('syncMintedRows deletes only the writer\'s own rows at or below the ceiling, so an AFL row above the translated max is never purged.',
     L + 'minted.ts', 24, 'return existing.filter((r) => r.number <= ceiling && writerOwns(r.minted_by, writer) && !carried.has(r.number));')  # fn-8
code("N19 still says the writer deletes a range and re-inserts, the method G57 retired (upsert, delete only own rows the payload no longer carries).",
     N, 350, 'the writer deletes rows ≤ the TRANSLATED page max and re-inserts', level='reasoned', check='read n.ts N19 beside g.ts G57 statement')  # fn-9
data('All 15 shift-ruled series are contiguous with no adjacent duplicate titles and aired not above the top row (dr-stone shown; the other 14 lines read the same).',
     CHK, PAD + '/data/check.txt', 'B dr-stone rows=94 range=1..94 gaps=[] adj_dup_titles=[] aired=94 total=94 aired_gt_maxrow=False')  # fn-10
data('All 8 community caps hold in storage: aired and total at the cap, no row above it (psycho-pass shown; the other 7 lines read counts_ok=True).',
     CHK, PAD + '/data/check.txt', 'C psycho-pass cap=41 aired=41 total=41 rows_above_cap=[] counts_ok=True')  # fn-11
code('The 0.8 band is written in mu-latest.ts (sameEditionLatest)...', L + 'mu-latest.ts', 22, 'if (anilistCount != null && muLatest < anilistCount * 0.8) return null;')  # fn-12
code('...and again in applyMuFrontier...', L + 'mu-frontier.ts', 157, 'latest < s.total_chapters && latest >= s.total_chapters * 0.8 &&')  # fn-13
code('...and again in the app\'s totalChapters...', R + 'src/data/catalog/assemble.ts', 236, 'row.latest_known_chapters >= row.total_chapters * 0.8')  # fn-14
code('...and again in the census displayTotalOf: four hand copies, where N23 counts three.', AUD, 768, 'l < t && l >= t * 0.8 ? l : t')  # fn-15
code('N23 records the band as copied three times.', N, 443, 'The 0.8 constant is copied by hand in mu-frontier.ts, assemble.ts and audit-ui-truth.ts (three copies: drift).')  # fn-16
code("bestLatestKnown writes the G38 floor (MU's coverage-string chapter or the volume table's end) when the band or the anchor floor nulled MU's number, so a failed N23/N26 guard does not null-heal.",
     L + 'mu-latest.ts', 60, 'const base = raw == null ? (floor > 0 ? floor : null) : Math.max(raw, floor);')  # fn-17
data("5 of 219 series with a latest_known store it below their highest non-mu anchor chapter, which N26 says a write can never leave.",
     CHK, PAD + '/data/check.txt', 'F N26 series_with_latest_known=219 latest_below_nonmu_anchor_max=5')  # fn-18
data("ajin-demi-human stores latest_known 22 (MU's coverage 'Chap 22.5' read as 22) under a manual anchor at ch 28; MU's own latest 40 failed the band against 99.",
     Q, PAD + '/data/f_mu.jsonl', '"manga_anilist_id":79865,"latest":40,"status":"17 Volumes (Complete)","anime":{"end":"Vol 5, Chap 22.5 (S1P2)"', level='reasoned')  # fn-19
data("space-adventure-cobra's latest_known 17 matches the highest 'Chap' in MU's coverage string, a story count of the 2010 anime, not a chapter number.",
     Q, PAD + '/data/f_mu.jsonl', 'Adapts the Black Bullet plot of Chap 15, Chap 17, 19, 21-22 (2010)', level='reasoned')  # fn-20
data('space-adventure-cobra: total 156, latest_known 17, 31 manual anchors reaching ch 76.',
     DET, PAD + '/data/detail.txt', "F space-adventure-cobra total=156 latest=17 status=finished anchors=31 sources=['manual'] top_nonmu=ep31 ch76 (manual)")  # fn-21
code("The effective total is min(total_chapters, latest_known_chapters), so cobra's is 17...", R + 'src/data/catalog/assemble.ts', 360,
     '? Math.min(row.total_chapters ?? Infinity, row.latest_known_chapters ?? Infinity)')  # fn-22
code('...and the manga-ahead tail exists only when the effective total exceeds the covered chapter: no tail for cobra (17 < 76), ajin (22 < 28) or orient (113 < 115).',
     R + 'src/data/catalog/assemble.ts', 385, 'effectiveTotalChapters > coveredChapter', level='reasoned')  # fn-23
data('soul-eater-not: a manual anchor at ch 42 stands above its display total 41, the 144/143 shape N22 names (the one end-side hit in 9,415 anchors).',
     CHK, PAD + '/data/check.txt', "D  ex ('soul-eater-not', 12, 42, 41, 'manual')")  # fn-24
data('soul-eater-not holds its ruled total 42 (N35) and latest_known 41, which the band (41 >= 0.8 x 42) puts on screen as the denominator.',
     CHK, PAD + '/data/check.txt', 'G soul-eater-not ruled=42 total_chapters=42 latest_known=41 total_ok=True')  # fn-25
data('orient: total 156, latest_known 113 (the coverage string), manual anchor at ch 115.',
     DET, PAD + '/data/detail.txt', "F orient total=156 latest=113 status=finished anchors=2 sources=['manual'] top_nonmu=ep24 ch115 (manual)")  # fn-26
data('No stored anchor sits past max(total, latest_known) + 10 (N28 holds in storage).', CHK, PAD + '/data/check.txt', 'E N28 anchors_beyond_space_plus10=0')  # fn-27
code('The +10 margin is written in the continua gate...', L + 'anchors.ts', 124, 'if (spaceMax > 0 && continua.endChapter > spaceMax + 10) {')  # fn-28
code('...and in the AFG chart gate...', L + 'anchors.ts', 320, 'if (spaceMax > 0 && maxAnchorCh > spaceMax + 10) {')  # fn-29
code('...and in the MU pin gate...', L + 'mu-frontier.ts', 163, 'if (spaceMax > 0 && coverage.chapter > spaceMax + 10) {')  # fn-30
code('...and in the census: four copies.', AUD, 853, 'if (space > 0 && a.chapter > space + 10) {')  # fn-31
code("syncAnchors withholds an AFG page whose max differs from ours by more than 12, only when we hold rows (N16).", L + 'anchors.ts', 297, 'if (ourMax && Math.abs(afgMax - ourMax) > 12) {')  # fn-32
data('3 stored anchors carry a fractional chapter, all manual (nisekoi 107.5, ajin-demi-human 22.5 and 27.5).', CHK, PAD + '/data/check.txt', "I N30 fractional_chapter_anchors_by_source={'manual': 3}")  # fn-33
code('The census lists a fractional anchor only on a derived source; a manual or wiki one is legal by an amendment no N rule carries.', AUD, 879,
     "if (!Number.isInteger(a.chapter) && a.source !== 'manual' && a.source !== 'wiki') {")  # fn-34
code('N30 says a bonus chapter is never turned into a mainline number.', N, 597, 'never converted into mainline chapter numbers')  # fn-35
data('No watch-order entry of 854 has a display_label: surfacing stays parked, as N31 says.', WOE, PAD + '/data/woe.txt', 'W N31 watch_order_entries=854 display_label_set=0')  # fn-36
data('5 of 54 fractionals carry no disposition, against N33 (each is a fractional_unmodeled hit).', WOE, PAD + '/data/woe.txt',
     "X N33 fractionals=54 disposition={'excluded_recap': 9, 'modeled': 1, 'order_only': 39, None: 5}")  # fn-37
code("N20's only enforcement is a script in history/, not lib and not on a roster.", N, 373, "{ path: 'scripts/ingest/history/apply-research-batch-11.ts', symbol: 'main' }")  # fn-38
code('integrity_total_beyond_eps checks only finished series, so an airing shift-ruled series with phantom counts is not counted.', AUD, 971,
     "if (row.status === 'finished' && row.aired_episodes > 0 && e.count > 0 && row.aired_episodes > e.count) {")  # fn-39
code("N21's why still calls WIKI_NUMBERING_SHIFTS empty drift, while the comment two lines down says the map is gone.", N, 387,
     'WIKI_NUMBERING_SHIFTS is EMPTY...the script-local WIKI_NUMBERING_SHIFTS map is GONE')  # fn-40
code("The N35 sourceShifts name Wikipedia's space 'wikipedia' where N12's shift spaces call it 'wiki': one source, two keys.", L + 'rulings/chapter-spaces.ts', 83,
     "{ source: 'wikipedia', from: 123, delta: -1,", level='reasoned', check="compare with resolve.ts line 128 ('afl' | 'afg' | 'wiki')")  # fn-41
code("The N23/N26/N27 enforcement symbols now live in mu-latest.ts; mu-frontier.ts only re-exports them.", L + 'mu-frontier.ts', 289,
     "export { sameEditionLatest, muStatusChapterCount, bestLatestKnown, muCoverageChapterMax } from './mu-latest';")  # fn-42
code('resolveSeries lets a ruled chapter space win over AniList totals (N35).', L + 'resolve.ts', 696, 'return { ...scoped, ...ruledChapterSpace(id, scoped) }; // N35: a ruled chapter space wins')  # fn-43
data('All 12 ruled chapter spaces stand in storage (total_chapters equals the ruling; dragon-quest shown).', CHK, PAD + '/data/check.txt',
     'G dragon-quest-the-adventure-of-dai ruled=348 total_chapters=348 latest_known=348 total_ok=True')  # fn-44
code("Single-season aired is AniList's next episode - 1, else AniList episodes, else AFL's translated max (N34).", L + 'resolve.ts', 612,
     'const anilistAired = media.nextAiringEpisode...? media.nextAiringEpisode.episode - 1...: media.episodes ?? aflMax;')  # fn-45
code("N3's clause on un-numbered large events says what N4 says of movies and OVAs.", N, 56, 'large events it does not number are order-only components', level='reasoned', check='read n.ts N3 (line 56) beside N4 (line 89)')  # fn-46
code('The census lists a non-season component with a numbered range unless it is in REVIEWED_NUMBERED_SPECIALS (N7).', AUD, 261,
     "!REVIEWED_NUMBERED_SPECIALS.has(`${c.series_id}:${c.anilist_id}`)")  # fn-47
code('frontier_tail_null counts canon episodes past the last anchor that render null (N14).', AUD, 1034, 'canon eps past anchor ep ${latestAnchor.episode} render null')  # fn-48
code('The AFG anchor writer translates each episode through translateEpisodeNumber in the afg space (N13).', L + 'anchors.ts', 353, "episode: translateEpisodeNumber(seriesId, a.episode, 'afg')")  # fn-49
code("The census checks N11's outcome: no adjacent duplicate titles and a contiguous run, for every shift-ruled series.", AUD, 443, 'for every SOURCE_NUMBERING_SHIFTS series, verify')  # fn-50
code('N2 says no gate holds it.', N, 39, 'No gate exists yet — the extend path still materialises a row from a lone chart number.')  # fn-51
code("N2's one witness is held by an N3 cap instead.", L + 'rulings/community-counts.ts', 75, 'the cap keeps the phantom from re-entering via extend/expansion')  # fn-52
code("A community-count cap also carries a structural split (cardcaptor-sakura's Clear Card), which is not a community count.", L + 'rulings/community-counts.ts', 66,
     'Clear Card split (Sean 2026-08-24); AFL page spans both series', level='reasoned')  # fn-53
code('mu-backfill calls bestLatestKnown without the volume-table floor...', R + 'scripts/ingest/mu-backfill.ts', 118,
     'const latest = bestLatestKnown(mu, srow.total_chapters, chTop?.[0]?.chapter ?? 0, sid);')  # fn-54
code('...while the coverage healer passes it, so two writers of one column can write two values (slime: 140 stored, the coverage string alone gives 119).',
     R + 'scripts/ingest/audit-manga-coverage.ts', 103, 'bestLatestKnown(mu, s.total_chapters, chapterMax.get(s.id) ?? 0, s.id, tableMax.get(s.manga_anilist_id) ?? 0)', level='reasoned')  # fn-55
data("slime's staged MU coverage names chapters up to 119 while 140 is stored, so 140 came from the table floor.", Q, PAD + '/data/f_mu.jsonl',
     'Vol 27, Chap 119 (S4P1)', level='reasoned')  # fn-56
data('fist-of-the-blue-sky stores rows to 26 while aired and total are 22.', CHK, PAD + '/data/check.txt', 'A  over fist-of-the-blue-sky maxrow=26 aired=22 total=22')  # fn-57
code('This pass already found that the MangaUpdates cron skips the ruled chapter space (N35); not repeated here.', R + 'docs/restructure/2026-12-12-rm58/ANSWERS.md', 57,
     'the MangaUpdates cron calls the shared function without the series id, so my', kind='doc')  # fn-58
code("G38 orders latest_known never below MU's coverage chapter or the volume table's end, the floor that overrides the N23 null.", L + 'ledger/g.ts', 606,
     "latest_known never sits below a chapter MU\\'s own anime-coverage field names")  # fn-59
code('G57 says an episode writer never deletes a numeric range.', L + 'ledger/g.ts', 985, 'An episode writer never deletes a numeric range')  # fn-60

with open(os.path.join(PAD, 'rows.jsonl'), 'w') as f:
    for i, r in enumerate(rows, 1):
        r = {'id': f'fn-{i}', 'q': 12, **r}
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(len(rows))
