"""fam-G: writes PAD/rows.jsonl (the record of every claim, one a row)."""
import json, sys

PAD = sys.argv[1]
R = '/Users/sean/Projects/mangamapper/'
G = R + 'scripts/ingest/lib/ledger/g.ts'
Q = R + 'docs/restructure/2026-12-12-rm58/tools/q.mjs'
D = '2026-12-12'
rows = []


def row(claim, kind, source, line, quote, level, check, saved=None):
    rows.append({'id': f'g-{len(rows) + 1}', 'q': 12, 'claim': claim, 'kind': kind, 'source': source, 'line': line,
                 'quote': quote, 'saved': saved, 'date': D, 'level': level, 'check': check})


# 1-4 flags closed by code, against G1
row('G1 says only a human closes a flag.', 'code', G, 17, 'Only a human closes a flag.', 'asserted', 'read g.ts:17')
row('G49 has a successful AFG chart sync dismiss the open afg flags of its slug, a close by code.', 'code', G, 802,
    'A successful AFG chart sync registers the afg id and dismisses that slug', 'asserted', 'read g.ts:802')
row('G56 has applyMuFrontier close its own open refusal flag when the pin is redundant, a close by code.', 'code', G, 958,
    'closes its own open refusal flag of that shape', 'asserted', 'read g.ts:958')
row('applyMuFrontier sets an open ingest_flags row to dismissed in the G56 branch, so code closes a flag.', 'code',
    R + 'scripts/ingest/lib/mu-frontier.ts', 262, "await db.from('ingest_flags').update({ status: 'dismissed'", 'measured',
    'read mu-frontier.ts:262')
# 5-7 G32 vs G34
row('G32 says every refusal in the MU stack, the airing-pin gate included, files a count_mismatch flag.', 'code', G, 495,
    'Every refusal files a count_mismatch flag', 'asserted', 'read g.ts:495, the stack listed on the same line names airing-pin (G34)')
row('G34 says the airing-pin refusal files no flag.', 'code', G, 531, 'The refusal is a silent no_coverage, not a flag.', 'asserted', 'read g.ts:531')
row('The code follows G34: an airing series with no explicit episode returns no_coverage with no flag.', 'code',
    R + 'scripts/ingest/lib/mu-frontier.ts', 180, "if (!explicitEp && s.status && s.status !== 'finished') {...return 'no_coverage';", 'measured',
    'read mu-frontier.ts:180-181')
# 8-10 G32 unresolved wording vs G38 delete
row('applyMuFrontier deletes the series mu anchor before any gate runs, on every call.', 'code', R + 'scripts/ingest/lib/mu-frontier.ts', 66,
    "await db.from('chapter_anchors').delete().eq('series_id', s.id).eq('source', 'mu');", 'measured', 'read mu-frontier.ts:66')
row('G32 says an UNRESOLVED string keeps today\'s pin, which reads as the stored anchor surviving.', 'code', G, 495,
    'pin is kept and the coverage audit lists the series', 'asserted', 'read g.ts:495')
row('The code means today\'s selection behaviour is kept (every segment chosen, then re-derived), not the stored anchor, which line 66 has already deleted.', 'code',
    R + 'scripts/ingest/lib/mu-coverage.ts', 116, "today's pin kept, listed for a ruling", 'reasoned',
    'read mu-coverage.ts:116 (chosen: segments) beside mu-frontier.ts:66 and :82-84')
# 11-17 the once-key and count_mismatch
row('fileFlagOnce keys only on series_key, kind and open status; source and detail are not in the key.', 'code', R + 'scripts/ingest/lib/db.ts', 122,
    ".eq('series_key', seriesKey)...eq('kind', kind)...eq('status', 'open')", 'measured', 'read db.ts:112-128')
row('No open (series_key, kind) pair holds more than one flag today, so G3\'s once-gate holds in the data.', 'data', PAD + '/scripts/flags.py', None,
    'open (series_key,kind) keys 399 keys with >1 open flag 0 flags in them 0', 'measured', 'rerun flags.py on data/flags.jsonl', 'data/flags-counts.txt')
row('count_mismatch is 217 of the 399 open flags and carries at least 14 detail shapes from five sources (hold, information, refusal, request, research note).', 'data',
    PAD + '/scripts/flags.py', None, 'count_mismatch all 645 open 217', 'measured', 'rerun flags.py; read the cm open lines', 'data/flags-counts.txt')
row('77 open count_mismatch flags filed by resolve and 44 by mangaupdates are keyed on the bare slug, so one key space holds G12, G13 and G32 flags.', 'data',
    PAD + '/data/flags-keyshape.txt', None, "('resolve', 'count_mismatch', '(slug)') 77", 'measured', 'regroup data/flags.jsonl open rows by source, kind, key prefix', 'data/flags-keyshape.txt')
row('G3 itself records that two count_mismatch conditions on one series collapse into one open flag.', 'code', G, 39,
    'two different count_mismatch conditions on one series collapse into one open flag', 'asserted', 'read g.ts:39')
row('G12\'s sparse hold files its flag through fileFlagOnce on the slug and kind count_mismatch, then holds the episodes.', 'code', R + 'scripts/ingest/lib/resolve.ts', 624,
    "await fileFlagOnce(runId, slug, 'resolve', 'count_mismatch', {...sparse: true,", 'measured', 'read resolve.ts:619-630')
row('Sixteen open resolve count_mismatch flags carry G13\'s informational shape, all filed 2026-08-22 or 08-23, beyblade-burst-god the first.', 'data',
    PAD + '/data/flags-sparse-open.txt', None, '120 beyblade-burst-god resolve 2026-08-22', 'measured', 'regroup data/flags.jsonl', 'data/flags-sparse-open.txt')
row('All eight sampled series under such a G13 flag are finished and under the 60% bar now, so the sparse hold applies but its own flag cannot file: the queue reads information where the code holds.', 'data',
    PAD + '/scripts/sparse.py', None, 'summertime-render status=finished total=25 aired=25 afl_classified=12 under_60pct=True', 'reasoned',
    'rerun sparse.py; confirm resolve.ts compares page.episodes.length with media.episodes as the staged count does', 'data/sparse-sample.txt')
row('G13 says its count gap is information and never a hold.', 'code', G, 245, 'this drift is information, never a hold', 'asserted', 'read g.ts:245')
row('G12 says its condition is a hold filed under the same kind.', 'code', G, 227, 'held with a count_mismatch {sparse} flag', 'asserted', 'read g.ts:227')
# 21-22 G4
row('No flag carries a dismissed_permanent status: the three statuses stored are confirmed, dismissed and open.', 'data', PAD + '/scripts/flags.py', None,
    "status {'confirmed': 13, 'dismissed': 747, 'open': 399}", 'measured', 'rerun flags.py', 'data/flags-counts.txt')
row('G4 says it is not built.', 'code', G, 60, 'Not built: the ingest_flags status check still allows only open/confirmed/dismissed.', 'asserted', 'read g.ts:60')
# 23-25 G57 stale clause
row('episodes.minted_by is required (NOT NULL) in the live schema.', 'data', Q, None,
    '{"table":"episodes","column":"minted_by","type":"text","required":true', 'measured', 'rerun q.mjs --schema', 'data/schema.jsonl')
row('No stored episode has a null minted_by, of 20,365 rows.', 'data', Q, None, 'rows 0 of 0', 'measured',
    "rerun q.mjs 'episodes?select=series_id,number,minted_by&minted_by=is.null'", 'data/episodes-minted-null.stdout.txt')
row('G57 still says minted_by is nullable until backfilled.', 'code', G, 982, 'nullable until backfilled, no default', 'asserted', 'read g.ts:982')
# 26-29 G47 vs G29 and the fifth bundle
row('G47 says every writing source has exactly one scheduled freshness path.', 'code', G, 776, 'Every writing source has exactly one scheduled freshness path', 'asserted', 'read g.ts:776')
row('G29 says Wikipedia is never scheduled, re-run only on flags.', 'code', G, 434,
    'Wikipedia boundaries are ingested once (static once printed) and re-run only on flags', 'asserted', 'read g.ts:434')
row('G5 makes Wikipedia a writing source.', 'code', G, 79, 'Wikipedia writes volume boundaries and fill-only episode titles/dates', 'asserted', 'read g.ts:79')
row('G47 is still aliased as the four crons, while G60 adds a fifth scheduled bundle.', 'code', G, 772, "'the four crons'", 'asserted',
    'read g.ts:772 and g.ts:1074 ("the weekly bundle refresh-discovery")')
# 30-35 stale S-family ids
row('The G family was once S, and the letter was dropped as a clash with season shorthand.', 'code', R + 'scripts/ingest/lib/ledger/types.ts', 20,
    "Not 'S': it collides with season shorthand", 'asserted', 'read types.ts:20')
row('G31 cites the gate stack as S32, an id no rule carries now.', 'code', G, 474, 'behind the full gate stack (S32)', 'asserted', 'read g.ts:474; isRuleId has no S')
row('G35 cites S37.', 'code', G, 550, 'hence S37', 'asserted', 'read g.ts:550')
row('G9 cites S42.', 'code', G, 164, 'MU refines this to hash only the acted-on fields (S42)', 'asserted', 'read g.ts:164')
row('G29 cites S47.', 'code', G, 435, 'MU graduated OUT of this tier 2026-08-24 (S47)', 'asserted', 'read g.ts:435')
row('G51 cites S28.', 'code', G, 843, 'must be re-applied from disk (S28)', 'asserted', 'read g.ts:843')
# 36-39 G6 not held on the cron path
row('G6\'s own record says the refresh-afl path was not confirmed to check integrity.', 'code', G, 104,
    'the extract could not confirm the refresh-afl path checks it', 'asserted', 'read g.ts:104')
row('The hourly edge stages AFL pages through stageAfl.', 'code', R + 'supabase/functions/_src/refresh-afl.ts', 61,
    'const outcome = await stageAfl(runId, s.slug, page, {', 'measured', 'read refresh-afl.ts; grep "integrity" there finds nothing')
row('stageAfl holds a page only on an alias or title mismatch; it never reads page.integrity, so a table/Quick List mismatch is staged on the cron path.', 'code',
    R + 'scripts/ingest/lib/resolve.ts', 362, 'if (aliasMismatch || titleMismatch) {', 'reasoned', 'read resolve.ts:350-420 for integrity (none found)')
row('Only backfill.ts refuses a page whose integrity fails.', 'code', R + 'scripts/ingest/backfill.ts', 66, 'if (!page.integrity.ok) {', 'measured', 'read backfill.ts:66-68')
# 40-44 G51 / G28 against AFL staging
row('G51 says scraped sources stage their raw HTML.', 'code', G, 842, 'including raw HTML / source text where the source is scraped', 'asserted', 'read g.ts:842')
row('G28 says every staged page, AFL included, is re-parsed from stored raw_html after a parser change.', 'code', G, 412,
    'every staged page is re-parsed from its stored raw_html into raw', 'asserted', 'read g.ts:412')
row('ingest_afl_shows has no raw_html column: slug, raw, content_hash, etag, last_modified, fetched_at, changed_at.', 'data', Q, None,
    '{"table":"ingest_afl_shows","column":"raw","type":"jsonb"', 'measured', 'rerun q.mjs --schema; read schema.jsonl lines 156-162', 'data/schema.jsonl')
row('AFL raw is the parse (title, episodes, quickList), not the page.', 'code', R + 'scripts/ingest/lib/resolve.ts', 372,
    'const raw = { title: page.title, episodes: page.episodes, quickList: page.quickList };', 'measured', 'read resolve.ts:372')
row('The one restage tool reads only AFG pages.', 'code', R + 'scripts/ingest/afg-restage.ts', 25, ".from('ingest_afg_pages')", 'measured', 'read afg-restage.ts:1-54')
# 45-47 G9 held
row('No active AFL page is older than 8 days; the 40 older pages are none of the 303 active ones.', 'data', PAD + '/data/afl-stale-active.txt', None,
    'active 303 old pages active 0 []', 'measured', 'refetch ingest_afl_shows and source_map active; intersect', 'data/afl-stale-active.txt')
row('40 staged AFL pages were last fetched about 112 days ago.', 'data', PAD + '/scripts/afl_age.py', None, 'older than 8 days 40', 'measured', 'rerun afl_age.py', 'data/afl-age.txt')
row('afl_page_stale counts only pages whose source_map disposition is active.', 'code', R + 'scripts/ingest/audit-ui-truth.ts', 1210,
    "q.eq('disposition', 'active')", 'measured', 'read audit-ui-truth.ts:1205-1215')
# 48-51 thresholds held
row('LARGE_DIFF_RATIO is 0.2 as G10 says.', 'code', R + 'scripts/ingest/lib/resolve.ts', 25, 'const LARGE_DIFF_RATIO = 0.2;', 'measured', 'read resolve.ts:25')
row('COUNT_MISMATCH_THRESHOLD is 12 as G13 says.', 'code', R + 'scripts/ingest/lib/resolve.ts', 501, 'const COUNT_MISMATCH_THRESHOLD = 12;', 'measured', 'read resolve.ts:501')
row('The sparse bar is 60% of AniList\'s episode count for a non-RELEASING show, as G12 says.', 'code', R + 'scripts/ingest/lib/resolve.ts', 623,
    'page.episodes.length < media.episodes * 0.6', 'measured', 'read resolve.ts:619-623')
row('The empty hold files parse_integrity {empty}, as G11 says.', 'code', R + 'scripts/ingest/lib/resolve.ts', 525,
    "await fileFlagOnce(runId, slug, 'resolve', 'parse_integrity', { empty: true });", 'measured', 'read resolve.ts:525; the upcoming exception not read')
# 52-53 earlier answers cited
row('The wave-3 answers already found the anchor sync dismissing every open AFG flag, against G1.', 'doc', R + 'docs/restructure/2026-12-12-rm58/ANSWERS.md', 47,
    'the anchor sync dismisses every open AFG flag for its page', 'asserted', 'read ANSWERS.md:47')
row('The wave-3 answers already found AniList requests carrying no User-Agent, against G16.', 'doc', R + 'docs/restructure/2026-12-12-rm58/ANSWERS.md', 42,
    'no User-Agent on AniList, against `G16`', 'asserted', 'read ANSWERS.md:42')
# 54-58 overlaps
row('G38 repeats G22\'s contract that afg-continua anchors are wiped and rebuilt.', 'code', G, 329,
    'afg-continua anchors are derivation-tier: wiped and rebuilt per series', 'asserted', 'read g.ts:329 beside g.ts:603 ("The same contract holds for afg-continua anchors")')
row('G9 and G15 both state that a 304 or unchanged fetch only bumps fetched_at.', 'code', G, 263, 'a 304 is a skip that only bumps fetched_at', 'asserted', 'read g.ts:263 beside g.ts:163')
row('G39 keeps an absent-or-stale condition on frontier anchors while G38 re-derives the mu anchor on every run of every caller.', 'code', G, 626,
    'frontier anchors still apply only where anchors are absent or stale', 'asserted', 'read g.ts:626 beside mu-frontier.ts:66')
row('G43, G55 and G59 each state how Wikipedia discovery orders title forms.', 'code', G, 932,
    "Wikipedia page discovery tries the series' own year-disambiguated title forms before a plain namesake title", 'asserted',
    'read g.ts:691 ("disambiguated forms tried first"), g.ts:932, g.ts:1044 ("the FINDER searches every variant")')
row('G27 is planned and not built.', 'code', G, 395, 'Proposed as a restructure-phase gate; not built.', 'asserted', 'read g.ts:395; grep anchors.ts for a chart cross-check finds none')
row('stageAfl bumps fetched_at on a held page as G9 says.', 'code', R + 'scripts/ingest/lib/resolve.ts', 368,
    'await touchAflFetched(slug, meta); // the fetch happened', 'measured', 'read resolve.ts:368')

with open(PAD + '/rows.jsonl', 'w') as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
print('rows', len(rows))
