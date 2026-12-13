"""fam-N: writes rules.jsonl and questions.jsonl, then checks rules.jsonl holds every id of n.ts once and only the allowed words."""
import json, sys, os, re
PAD = sys.argv[1]
NTS = '/Users/sean/Projects/mangamapper/scripts/ingest/lib/ledger/n.ts'

def r(id, says, held_by, checked, verdict, with_, why, reaches, rows):
    return dict(id=id, says=says, held_by=held_by, held_by_checked=checked, verdict=verdict, **{'with': with_}, why=why, reaches_reader=reaches, rows=rows)

F = lambda *n: [f'fn-{i}' for i in n]
RULES = [
 r('N1', 'Shown episode counts never sit below our highest episode number; an overshoot over 2 floors only once ruled.', 'both', True, 'sound', [],
   'The floor is in applyEpisodeFloor with a translated input and integrity_eps_beyond_total counts a break; 2 series stand unfloored by design (black-clover, fist-of-the-blue-sky).',
   'The card count matches the list, except where an unruled overshoot leaves the card short (black-clover 170 against 176 rows).', F(1, 2, 3, 4, 57)),
 r('N2', 'A lone chart row past the floor is a typo candidate and is never adopted without independent evidence.', 'prose', True, 'judgment', ['N3'],
   'Its own why says no gate exists; "independent evidence" is a reader\'s call, and its witness is held by an N3 cap.', None, F(51, 52)),
 r('N3', 'The community count is the truth; a per-series cap clamps totals and drops rows above it.', 'both', True, 'overlaps', ['N4'],
   'Its clause that un-numbered large events are order-only components is what N4 says; the 8 caps all hold in storage, one of them a structural split rather than a count.',
   'A series never shows more episodes than the community numbers.', F(11, 46, 53)),
 r('N4', 'A movie or OVA counts only when the community numbers it; otherwise it holds an order position with no episode range.', 'both', True, 'overlaps', ['N3'],
   'Same subject as N3\'s event clause; the stitched refresh sums only components with an episode_start and special_numbered_unreviewed lists the rest.', 'Un-numbered films add nothing to the episode count.', F(5, 46, 47)),
 r('N7', 'Any numbered special any source puts in a run is reviewed with me and recorded, else it is an open audit hit.', 'audit', True, 'sound', [],
   'special_numbered_unreviewed lists every non-season numbered component missing from REVIEWED_NUMBERED_SPECIALS.', None, F(47)),
 r('N8', 'A recap is excluded from count and watch order; a source that numbers it drops that row and shifts the rest.', 'both', True, 'overlaps', ['N9', 'N11'],
   'Its drop-and-shift is N11\'s instrument stated again for recaps, and its order-only bonus clause is N9\'s.', 'Recaps never take an episode number in the list.', F(10, 50)),
 r('N9', 'In-between entries sit at fractional watch-order positions, never as integer rows, renumbered through the shared lib.', 'both', True, 'overlaps', ['N8', 'N10', 'N31'],
   'N10 says the same of fractional rows and N31 owns where they are stored; the renumber path is N11\'s.', None, F(10, 36)),
 r('N10', 'A Wikipedia fractional number marks an uncounted in-between entry, proves a shared space, and is staged in ingest_fractionals.', 'both', None, 'overlaps', ['N9'],
   'Its "never an episode row" is N9\'s; parseEpisodeList sits in a file this pass opens only by the Read tool and was not opened.', None, F(37)),
 r('N11', 'Each source has its own numbering; declared drops, shifts and resorts translate it for every episode writer, and the outcome is proven.', 'both', True, 'sound', [],
   'translateEpisodeNumber and filterEpisodeRows hold it and the census checks contiguity and adjacent titles; all 15 shift-ruled series pass in storage.',
   'Titles and types past an insert line up with the other sources.', F(10, 49, 50)),
 r('N12', 'A shift may name the source spaces it applies to; absent means all, and every caller states its space.', 'gate', True, 'overlaps', ['N35'],
   'N35\'s chapter sourceShifts are the same per-source instrument for chapters, and key Wikipedia as \'wikipedia\' where N12 keys it \'wiki\'.', None, F(41)),
 r('N13', 'Chart anchors and annotations translate through the shifts like episode rows; dropped entries never anchor.', 'gate', True, 'sound', [],
   'The AFG anchor and annotation writers call translateEpisodeNumber in the afg space; no class counts a break.', None, F(49)),
 r('N14', 'Research anchors are converted to our cumulative numbering at apply, and the conversion is noted.', 'both', True, 'overlaps', ['N15'],
   'The same MAL-to-ours conversion as N15, stated for research where N15 states it for continua; frontier_tail_null catches an unconverted tail.', None, F(48)),
 r('N15', 'A continua frontier is shifted past numbered inserts unless the page already reaches our count; above aired it falls back.', 'gate', None, 'overlaps', ['N14'],
   'N14\'s conversion for a writer; applyContinua\'s conversion was not opened, and its own why names a missing cross-check.', None, []),
 r('N16', 'An AFG page whose max differs from ours by more than 12 has all its anchors withheld with a count_mismatch flag.', 'gate', True, 'sound', [],
   'syncAnchors holds it exactly as written; nothing counts withheld pages beyond the flag.', 'A misaligned AFG page adds no positions.', F(32)),
 r('N18', 'Every episodes insert applies translation, then caps, then type overrides, because the rulings are keyed in our numbering.', 'gate', True, 'sound', [],
   'filterEpisodeRows keeps that order; it now runs four more steps (T27, T26, G53, G54) the rule does not name.', None, F(6)),
 r('N19', 'Episode rows merge within the translated range, and rows stranded between our max and the source max are purged.', 'gate', False, 'stale', ['G57'],
   'G57 replaced delete-and-reinsert with upsert and own-row deletes, and the code\'s ceiling is the translated max, so the (ourMax, sourceMax] purge it describes is not done.', None, F(7, 8, 9, 10, 60)),
 r('N20', 'A shift-ruled series never counts its dropped rows; counts clamp to the top row and mu anchors above it go.', 'audit', True, 'sound', [],
   'Storage holds for all 15; but its healer is a history script and integrity_total_beyond_eps looks only at finished series.', None, F(10, 38, 39)),
 r('N21', 'A numbering shift is declared by ruling, never inferred; a per-episode source fills past an order-only insert only when declared or aligned.', 'gate', True, 'sound', [],
   'declaresWikiShift gates the wiki fill; its why still calls a map that is gone "EMPTY" drift.', None, F(40)),
 r('N22', 'Every position instrument lives in chapter-number space; a count-space value above the display total is converted, never left.', 'both', True, 'sound', [],
   'applyMuFrontier and anchor_beyond_display_total hold it; one stored anchor breaks it, soul-eater-not, through N23 and N35 (see N23).',
   'Coverage never reads above its own denominator, except soul-eater-not today (ch 42 against 41).', F(24, 25)),
 r('N23', "MU's latest is taken only inside 0 < latest < 10000 and >= 0.8 of AniList's count, else written NULL; the display uses it only inside the band.", 'both', True, 'contradicts', ['G38', 'N35'],
   'orient: MU 121 fails the band against 156, so N23 wants NULL, but the G38 floor stored 113; soul-eater-not: ruled 42 (N35) yet the band shows MU\'s 41; the 0.8 is in four copies, not three.',
   "The denominator shown is MU's last chapter number when it sits within 80% under AniList's count.", F(12, 13, 14, 15, 16, 17, 25, 26, 59)),
 r('N24', "Tail math uses min(AniList total, MU latest_known); the shown total stays AniList's.", 'gate', True, 'unclear', ['N23', 'G38'],
   'Read one way the min takes any latest_known (the code: cobra 17, ajin 22, orient 113 cut the tail); read with N23, only a same-edition latest may bound it.',
   'The manga-ahead tail is absent for space-adventure-cobra, ajin-demi-human and orient, whose latest_known came from a coverage string.', F(20, 21, 22, 23, 26)),
 r('N25', 'Manga totals come from AniList, else the latest anchor shown as latest (superseded).', 'nothing', None, 'stale', ['N24'],
   'Marked superseded by N24 and kept for citations; nothing to hold.', None, []),
 r('N26', 'latest_known is never below what confirmed anchors reach; a lower MU number is rejected and the value null-heals.', 'gate', False, 'contradicts', ['G38'],
   'sameEditionLatest rejects the low MU number, but bestLatestKnown then writes the G38 coverage or table floor: ajin-demi-human stores 22 under a manual ch-28 anchor, and 5 series in all sit below their anchors.',
   None, F(17, 18, 19, 21, 26, 59)),
 r('N27', 'Every latest_known writer uses bestLatestKnown: release number, then status count, both behind band and floor, rewritten every run.', 'gate', False, 'overlaps', ['G38', 'N26'],
   'G38 names the same one derivation and adds the floor that bypasses band and floor; mu-backfill passes no table floor while the coverage healer does, so two writers can write two values (slime 140 against 119).',
   None, F(17, 42, 54, 55, 56, 59)),
 r('N28', "An anchor chapter must fit max(total, latest_known) + 10; AFG, MU and continua each withhold past it.", 'both', True, 'sound', [],
   'Three writer gates and anchor_beyond_chapter_space hold it, the +10 in four copies; no stored anchor breaks it.', 'Franchise-numbered pages add no positions.', F(27, 28, 29, 30, 31)),
 r('N29', "A chapter string's trailing chapter is its end; unparseable gives null; a part contains a chapter by range or equality.", 'gate', None, 'sound', [],
   'lastChapterNumber and chapterInRange are in mapping.ts with named tests; their bodies were not read.', 'A single-chapter episode shows its chapter, never NaN.', []),
 r('N30', 'Bonus and spinoff chapters are labeled inside chapters_adapted and never turned into mainline numbers.', 'audit', True, 'unclear', [],
   'Read strictly, a manual anchor ending at ch 107.5 breaks it; the census treats a manual fractional anchor as legal by an amendment no N rule carries; 3 such anchors stand.',
   "nisekoi ep 28 shows its position as ch 107.5.", F(33, 34, 35)),
 r('N31', 'Order-only entries are rows in watch_order_entries by origin, and render only when a ruling sets display_label; surfacing is parked.', 'gate', None, 'sound', [],
   'No entry of 854 has a label, so parked holds in storage; RULED_LABELS was not opened.', 'No special, OVA or movie row appears in the episode table.', F(36)),
 r('N32', 'Planned: watch-order entries render as +N rows at fractional positions and count as units.', 'nothing', None, 'overlaps', ['N31'],
   'Status planned; it is the unparking of N31 and names the same RULED_LABELS and EpisodeList.', None, F(36)),
 r('N33', 'Every non-main entry ruling carries its reasoning in data: note plus disposition, kind plus notes, review comments.', 'audit', True, 'sound', [],
   'fractional_unmodeled lists a fractional with no disposition; 5 of 54 stand so today.', None, F(37)),
 r('N34', 'Totals derive from AniList, else AFL; stitched sums components, total null unless all are known; then floor, then cap.', 'gate', True, 'overlaps', ['N1', 'N3'],
   'resolveSeries and refreshStitchedVolatile do exactly this; the floor-then-cap order is N1\'s and N3\'s restated.', 'An airing series shows aired as the next episode minus one.', F(5, 45)),
 r('N35', "A ruled chapter space beats AniList totals at every totals writer, and per-source chapter shifts convert into the printed numbering.", 'both', True, 'sound', [],
   'ruledChapterSpace wins in resolveSeries and ruling_violation counts a break; all 12 ruled spaces stand; the cron gap is in ANSWERS.md already.',
   'The chapter total shown is the printed numbering, not a wiki slot count.', F(43, 44, 58)),
]
QUESTIONS = [
 dict(rule='N1', question='While an episode overshoot over 2 waits for research, should the card show the lower count beside a longer list?',
      example='black-clover: aired 170, total null, AFL-minted rows 171-176 ("The Battle Begins" to "The Sacred Valkyrie")',
      ways=['keep the card at 170 and list all 176 rows (today)', 'hold rows above 170 out of the list until ruled', 'floor the card to 176 automatically'], rows=F(3, 4)),
 dict(rule='N23', question='When my ruled chapter space and MU\'s latest disagree inside the band, which is the denominator shown?',
      example='soul-eater-not: ruled total 42, latest_known 41, manual anchor ep 12 ends at ch 42 (shown as 42 of 41)',
      ways=['the ruled 42 wins on screen', "MU's 41 as today", 'latest_known never written below the anchor max, so 42'], rows=F(24, 25)),
 dict(rule='N24', question="Should a latest_known that came from MU's coverage string bound the manga-ahead tail?",
      example='space-adventure-cobra: total 156, latest_known 17, anchors to ch 76; no tail is computed',
      ways=['no: only a same-edition value bounds it, so cobra shows the chapters ahead of 76', 'yes, as today: no tail', 'finished manga use total_chapters alone'], rows=F(20, 21, 22, 23)),
 dict(rule='N30', question="May a manual anchor's end be a bonus chapter's fractional number?",
      example='nisekoi ep 28: manual anchor ch 107.5; ajin-demi-human eps 13 and 19: 22.5 and 27.5',
      ways=['yes, as the census allows', 'no: the end is the mainline chapter and the bonus is labeled', 'yes only when the bonus is what the episode adapts, said in the note'], rows=F(33, 34, 35)),
]
with open(os.path.join(PAD, 'rules.jsonl'), 'w') as f:
    for x in RULES: f.write(json.dumps(x, ensure_ascii=False) + '\n')
with open(os.path.join(PAD, 'questions.jsonl'), 'w') as f:
    for x in QUESTIONS: f.write(json.dumps(x, ensure_ascii=False) + '\n')

# the check
ids_file = re.findall(r"^\s+id: '(N\d+)'", open(NTS).read(), re.M)
got = [json.loads(l)['id'] for l in open(os.path.join(PAD, 'rules.jsonl'))]
KEYS = ['id', 'says', 'held_by', 'held_by_checked', 'verdict', 'with', 'why', 'reaches_reader', 'rows']
HB = {'gate', 'audit', 'both', 'prose', 'nothing'}
V = {'sound', 'overlaps', 'contradicts', 'stale', 'unheld', 'judgment', 'unclear'}
rowids = {json.loads(l)['id'] for l in open(os.path.join(PAD, 'rows.jsonl'))}
bad = []
if sorted(ids_file) != sorted(got) or len(got) != len(set(got)): bad.append(f'ids differ: file {len(ids_file)} got {len(got)}')
for l in open(os.path.join(PAD, 'rules.jsonl')):
    x = json.loads(l)
    if list(x) != KEYS: bad.append(f"{x['id']} keys")
    if x['held_by'] not in HB: bad.append(f"{x['id']} held_by")
    if x['verdict'] not in V: bad.append(f"{x['id']} verdict")
    if x['held_by_checked'] not in (True, False, None): bad.append(f"{x['id']} checked")
    if any(rid not in rowids for rid in x['rows']): bad.append(f"{x['id']} rows")
for l in open(os.path.join(PAD, 'questions.jsonl')):
    x = json.loads(l)
    if any(rid not in rowids for rid in x['rows']): bad.append(f"q {x['rule']} rows")
print(f'n.ts ids {len(ids_file)}; rules.jsonl {len(got)}; unique {len(set(got))}; problems {bad or "none"}')
