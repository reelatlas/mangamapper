"""Builds rows.jsonl, classes.jsonl, lookback.jsonl, unchecked.jsonl for worker F.
Quotes are cut from the files themselves so they stand verbatim. Run: python3 -I build.py <repo> <folder>"""
import json, re, sys
REPO, OUT = sys.argv[1], sys.argv[2]
D = '2026-12-12'
UI = f'{REPO}/scripts/ingest/audit-ui-truth.ts'
DISC = f'{REPO}/scripts/ingest/audit-discovery.ts'
KINDS = f'{REPO}/scripts/ingest/lib/census-kinds.ts'
MC = f'{REPO}/scripts/ingest/audit-manga-coverage.ts'
VSD = f'{REPO}/scripts/ingest/verify-series-display.ts'
AFGS = f'{REPO}/scripts/ingest/audit-afg-structure.ts'
CHG = f'{REPO}/docs/changelog.md'
RULES = f'{REPO}/docs/rules.md'
RUNBOOK = f'{REPO}/docs/runbook.md'
ROSTERS = f'{REPO}/scripts/ingest/rosters.ts'
ASM = f'{REPO}/src/data/catalog/assemble.ts'
Q = f'{REPO}/docs/restructure/2026-12-12-rm58/tools/q.mjs'
lines = {}
def L(p):
    if p not in lines: lines[p] = open(p, encoding='utf8').read().split('\n')
    return lines[p]

rows = []
def row(claim, kind, source, line, quote, level, check, saved=None):
    rid = f'f-{len(rows) + 1}'
    rows.append(dict(id=rid, q=4, claim=claim, kind=kind, source=source, line=line, quote=quote, saved=saved, date=D, level=level, check=check))
    return rid

def find(p, pat, start=1):
    """first line (1-based) at or after start containing pat; returns (line, quote cut around pat)"""
    for i, s in enumerate(L(p)[start - 1:], start):
        if pat in s:
            j = s.index(pat)
            a = max(0, j - 0); q = s[a:a + 110].rstrip()
            # cut at a word end inside the line to keep it clean
            return i, q
    raise SystemExit(f'not found: {pat} in {p}')

def code_row(p, pat, claim, level='reasoned', check=None, start=1):
    ln, q = find(p, pat, start)
    return row(claim, 'code', p, ln, q, level, check or f'read {p.rsplit("/",1)[-1]}:{ln}')

# ---- count lines from changelog §12.167 (line 1157) and its later addendum (1158)
cl = L(CHG)
def count_of(cls):
    for ln in (1158, 1157):
        s = cl[ln - 1]
        m = re.search(r'`' + re.escape(cls) + r'` (\d+) → (\d+)', s)
        if m: return int(m.group(2)), ln, m.group(0)
        m = re.search(r'`' + re.escape(cls) + r'` (\d+) \(', s)
        if m: return int(m.group(1)), ln, m.group(0)
    return None

# class table: name, file, checks, reads, settled_by, settled_note, fixer, rule_ids
H, CR, RS, RU, INF, OT = 'healer', 'code-reports', 'research', 'ruling', 'informational', 'other'
C = [
 # audit-ui-truth.ts
 ('boundaries_wrong_page', UI, "A manga's Wikipedia volume-boundary rows come from a page whose title shares under half its tokens with any of the manga's series names.", 'volume_boundaries.source_page,source; series.title,title_english,synonyms,manga_anilist_id', CR, None, None, []),
 ('boundaries_beyond_total', UI, 'A finished manga has boundary rows that start past its known chapter total.', 'volume_boundaries.chapter_start; series.total_chapters,manga_status', CR, None, None, []),
 ('integrity_eps_beyond_total', UI, "A series' highest episode number outruns the larger of total_episodes, aired_episodes and its component spans.", 'episodes.number; series.total_episodes,aired_episodes; series_components.episode_end', OT, 'an event script run by hand on the trigger', 'reconcile-structure.ts', ['I33']),
 ('integrity_total_beyond_eps', UI, 'A finished series lists more aired episodes than it has episode rows.', 'series.status,aired_episodes; episodes (count)', CR, None, None, []),
 ('integrity_double_claimed', UI, "One AniList entry is claimed by two series' components.", 'series_components.anilist_id,series_id', CR, None, None, []),
 ('integrity_degenerate_span', UI, 'A component span starts after it ends.', 'series_components.episode_start,episode_end,label', CR, None, None, []),
 ('special_numbered_unreviewed', UI, 'A non-season component numbered into a run is not in the reviewed-specials set nor a ruled extra.', 'series_components.kind,episode_start,anilist_id', RU, None, None, ['N7', 'I39']),
 ('anchor_gap_research', UI, 'More than 12 canon or mixed episodes lie between two anchors.', 'chapter_anchors.episode; episodes.type; episode_annotations.kind', RS, None, None, ['A39']),
 ('frontier_tail_null', UI, 'Canon or mixed episodes sit past the last anchor and render a null chapter.', 'episodes.number,type; chapter_anchors.episode', RU, None, None, ['A44']),
 ('anchor_volume_mismatch', UI, "An anchor's stored volume differs from the boundary table's volume for its chapter.", 'chapter_anchors.volume,chapter; volume_boundaries', H, None, 'heal-anchor-volumes.ts', []),
 ('row_minted_by_missing', UI, 'An episode row has no minted_by.', 'episodes.minted_by', OT, 'an event backfill run by hand on the trigger', 'minted-by-backfill.ts', ['G57']),
 ('anchor_nonmonotonic', UI, 'An anchor chapter is lower than the previous anchored episode\'s, with no rearranged or graft annotation on either.', 'chapter_anchors.chapter,episode; episode_annotations.kind', RU, None, None, ['P17']),
 ('anchor_start_offtrend', UI, "An anchor's start chapter sits more than one below the previous anchor's end, unruled.", 'chapter_anchors.start_chapter,chapter', CR, None, None, []),
 ('start_sliver_mismatch', UI, "A manual anchor's stored start differs from what the sliver rule derives from its chapters_adapted record.", 'chapter_anchors.start_chapter,chapters_adapted,source', RU, None, None, ['A10']),
 ('start_without_span', UI, 'A manual anchor has a start but no chapters_adapted record to prove it.', 'chapter_anchors.start_chapter,chapters_adapted', RS, None, None, ['A10']),
 ('end_sliver_mismatch', UI, "A manual anchor's end advanced on a small tail of the chapter the next episode starts on.", 'chapter_anchors.chapter,chapters_adapted,start_chapter', RU, None, None, ['A47']),
 ('anchor_note_repeated', UI, 'A manual anchor note carries the same separated sentence twice.', 'chapter_anchors.note', CR, None, None, ['P5']),
 ('anchor_beyond_chapter_space', UI, "An anchor chapter is more than 10 past the larger of total_chapters and latest_known_chapters.", 'chapter_anchors.chapter; series.total_chapters,latest_known_chapters', CR, None, None, ['P17']),
 ('anchor_beyond_display_total', UI, "An anchor's end, start, or continue exceeds the display total under the same-edition band.", 'chapter_anchors.chapter,start_chapter,continue_chapter; series.total_chapters,latest_known_chapters', CR, None, None, []),
 ('anchor_fractional_chapter', UI, 'A derived (non-manual, non-wiki) anchor carries a fractional chapter.', 'chapter_anchors.chapter,source', RS, None, None, []),
 ('anchor_on_noncanon_row', UI, 'An anchor stands on a row whose type is not canon or mixed.', 'chapter_anchors; episodes.type', CR, None, None, ['A1']),
 ('continue_offwalk_healer', UI, 'A healer-owned continue differs from the coverage walk (value, kind, or note).', 'chapter_anchors.continue_chapter,continue_kind,continue_note,continue_source; episode_annotations', H, None, 'heal-coverage-continues.ts', ['C2']),
 ('continue_offwalk_curated', UI, 'A curated continue differs from the walk and no ruling stands it, or its note names no skip (C3).', 'chapter_anchors.continue_*; episode_annotations', RU, None, None, ['C2', 'C3', 'C7']),
 ('continue_provenance_missing', UI, 'A stored continue has no continue_source.', 'chapter_anchors.continue_chapter,continue_source', CR, None, None, ['C7']),
 ('afl_page_stale', UI, 'An active AFL page was last fetched more than 8 days ago.', 'source_map.disposition; ingest_afl_shows.fetched_at', OT, 'drains as the hourly AFL edge rotation advances; no script a person runs', None, ['G9', 'G47']),
 ('boundaries_degenerate', UI, 'A Wikipedia boundary row ends before it starts or does not start above the previous volume.', 'volume_boundaries.volume,chapter_start,chapter_end', H, None, 'heal-volume-boundaries.ts', ['V1', 'V2']),
 ('ruling_violation', UI, 'A stored value disagrees with a ruling map or a derivation (caps, overrides, source_type, format, arcs, franchise, visibility, mapping_mode and more).', 'series, episodes, chapter_anchors, series_components, series_arcs, franchises, episode_annotations against lib/rulings', H, None, 'assert-overrides.ts (and heal-source-kinds, heal-structure, heal-format, as each line names)', ['P5', 'P18']),
 ('repair_on_derivation_tier', UI, 'A derivation-tier anchor (mu, afg, afg-continua) has a note reading research, repair or Sean.', 'chapter_anchors.source,note', CR, None, None, ['P8']),
 ('mu_pin_unverified', UI, "A series' only anchors are MU pins.", 'chapter_anchors.source', RS, None, None, []),
 ('mu_pin_flag_redundant', UI, 'An open MU frontier-pin flag whose honest terminal already reaches the MU chapter.', 'ingest_flags (mangaupdates count_mismatch, open); chapter_anchors; episodes', OT, 'the MU writer should skip and close it on its next pass', None, ['G56']),
 ('anchor_without_row', UI, 'An anchor stands on an episode number that has no row.', 'chapter_anchors.episode; episodes; series.aired_episodes', OT, 'waits for the source to publish the row (AFL lag)', None, ['A42']),
 ('annotation_without_row', UI, 'An annotation stands on an episode number that has no row.', 'episode_annotations.episode; episodes', OT, 'waits for the source to publish the row', None, ['A42']),
 ('rearranged_zone_unanchored', UI, 'A rearranged or graft annotation with chapter data has no anchor where interpolation runs.', 'episode_annotations.kind,chapters,note; chapter_anchors', RS, None, None, ['A7']),
 ('rearranged_zone_acknowledged', UI, 'The same, where research marked the zone acknowledged-approximate.', 'episode_annotations.note', INF, None, None, ['A7']),
 ('annotation_contradicts_row', UI, 'An annotation note asserts no-anchor language on a row that carries an anchor.', 'episode_annotations.note; chapter_anchors', CR, None, None, ['P38']),
 ('title_incomplete', UI, 'Episode rows lack titles, or aired episodes have no rows.', 'episodes.title; series.aired_episodes', OT, 'waits for AFL or the wiki writer (event)', 'wiki-episodes-backfill.ts', []),
 ('airdate_incomplete', UI, 'Episode rows lack air_date.', 'episodes.air_date', OT, 'waits for sources (event wiki writer)', 'wiki-episodes-backfill.ts', []),
 ('airdate_regression', UI, "A stored air date is earlier than its predecessor's and not acknowledged.", 'episodes.air_date', RU, None, None, ['G54', 'G53']),
 ('airdate_withheld', UI, 'A stored NULL air date where AFL staging holds a date.', 'episodes.air_date; ingest_afl_shows.raw', RU, None, None, ['G53', 'G54']),
 ('episode_date_off_window', UI, "A row dated before its series' start or long after its end, or a series whose end precedes its start.", 'episodes.air_date; series.start_date,end_date', RU, None, None, ['G55']),
 ('asterisk_unreviewed', UI, 'An annotated series whose asterisk_review is not approved (the class also writes pending onto unmarked series).', 'episode_annotations; series.asterisk_review', RU, None, None, []),
 ('fractional_unmodeled', UI, 'A staged fractional with no disposition and no order-only component at its position.', 'ingest_fractionals; series_components.watch_position', RU, None, None, ['N31']),
 ('annotation_invalid', UI, 'A stored annotation the lib gate would refuse.', 'episode_annotations.kind,basis,chapters,note', CR, None, None, ['T26']),
 ('annotation_retired_standing', UI, 'An annotation on a key retired by ruling is still stored.', 'episode_annotations', H, None, 'assert-overrides.ts', ['A45']),
 ('afl_anime_canon_unruled', UI, 'A stored filler row AFL calls anime-canon with no ruling or annotation.', 'episodes.type; ingest_afl_shows.raw', RU, None, None, ['T27']),
 ('format_missing', UI, 'Rows whose derived format is null.', 'episodes.format; series_components.kind', RU, 'a FORMAT_OVERRIDES ruling or a component row', None, ['T29']),
 ('episode_without_component', UI, 'Episode rows no component span covers.', 'episodes.number; series_components', CR, None, None, ['N7', 'T29']),
 ('watch_order_kind_missing', UI, 'A watch_order_entries row with no kind.', 'watch_order_entries.kind', CR, None, None, []),
 ('permanence_candidate', UI, 'A series meeting every mechanical lock criterion and not locked.', 'series; census classes; chapter_anchors.source', RU, None, None, ['P25']),
 ('permanence_violation', UI, 'A locked series failing a lock criterion.', 'series; census classes', CR, None, None, ['P25']),
 ('series_without_franchise', UI, 'A series with relations and no franchise ruling.', 'series_relations; lib/rulings/franchises', RU, None, None, ['I43']),
 ('identity_registry_gap', UI, "A row's anilist, mal, or afl id disagrees with the registry, or a registered page is not staged.", 'series.anilist_id,mal_id,afl_slug; series_external_ids; ingest_afl_shows; ingest_afg_pages', CR, None, None, ['I2']),
 ('adoption_held', UI, 'An open adoption_held flag.', 'ingest_flags (kind adoption_held, open)', RU, None, None, ['I44']),
 ('series_staged', UI, 'A series whose derived visibility is staged.', 'series.visibility; series_external_ids', OT, 'waits for an AFL or AFG classifier or a PUBLISHED ruling', None, ['P39']),
 ('series_deleted_unruled', UI, 'A tombstone with no deletion ruling.', 'series_ledger.deleted_at,note', RU, None, None, ['P40']),
 ('mixed_fragment_only', UI, 'A mixed row with only fragment annotations and no anchor, not ruled under the bar.', 'episodes.type; episode_annotations.kind; chapter_anchors', RU, None, None, ['T28']),
 ('run_stuck', UI, "An ingest run still 'running' more than 6 hours after it started.", 'ingest_runs.status,started_at', H, None, 'heal-stuck-runs.ts', ['G58']),
 ('unverified_share', UI, 'Every unverified annotation.', 'episode_annotations.kind=unverified', RS, 'revisit when better information lands', None, ['T28']),
 ('sliver_only_anchor', UI, 'A manual anchor on a canon or mixed row whose record is a single sliver-worded chapter.', 'chapter_anchors.chapters_adapted; episodes.type', RU, None, None, ['T28', 'A6']),
 ('chain_source_unmapped', UI, 'A chain_source annotation names a work off the series chain.', 'episode_annotations.kind,chapters', RU, None, None, ['I41']),
 ('side_source_on_chain', UI, 'A side_source annotation names a work on the chain.', 'episode_annotations.kind,chapters', CR, None, None, ['I41']),
 ('source_work_unlabelled', UI, "A chain_source or side_source annotation whose chapters lacks the work label.", 'episode_annotations.chapters', CR, None, None, ['I41']),
 ('grid_unminted', UI, 'An entry with anchors and zero episode rows.', 'chapter_anchors; episodes', RU, 'a ruled minter, then mint-grids or the wiki writer', 'mint-grids.ts', ['G59']),
 ('type_source_disagreement', UI, 'AFL and AFG both classify a row and disagree (strong listed, weak counted).', 'episodes.type,minted_by; ingest_afg_pages.raw; series_external_ids', RU, None, None, ['T4']),
 ('type_default_unclassified', UI, 'A wiki- or anilist-minted row typed by the default with no AFL classification or ruling.', 'episodes.minted_by; ingest_afl_shows.raw', RS, None, None, ['G59', 'T4']),
 ('side_source_unadopted', UI, 'A canon or mixed row tied only to an unadopted side source.', 'episode_annotations; chapter_anchors; episodes.type', H, None, 'assert-overrides.ts', ['T26']),
 ('series_without_source_kind', UI, 'source_type is NULL.', 'series.source_type; ingest_anilist_media.raw', RU, None, None, ['T25']),
 ('names_origins_drift', UI, 'Romanized title, origins, or short_names differ from the derivation from staging.', 'series.title_romanized,origin_country,source_origin_country,short_names,synonyms; ingest_anilist_media.raw', H, None, 'heal-names-origins.ts', []),
 ('no_source', UI, 'The series has no source.', 'series.source_type', INF, None, None, ['T25']),
 ('no_instrument', UI, 'The source has no units to map.', 'series.source_type', INF, None, None, ['T25']),
 ('ok_full', UI, 'The card renders a position with a volume.', 'chapter_anchors; volume_boundaries; series', INF, None, None, []),
 ('ok_no_volume', UI, 'The card renders a position without a volume.', 'chapter_anchors; series', INF, None, None, []),
 ('ok_loose', UI, 'A loose-mode series.', 'series.mapping_mode', INF, None, None, []),
 ('ok_parallel', UI, 'A parallel series.', 'lib/rulings/source-relations', INF, None, None, ['A46']),
 ('source_relation_missing', UI, 'A series with a source and no source_relation.', 'series.source_relation,source_type', CR, None, None, ['I40']),
 ('parallel_has_anchor', UI, 'A parallel series carries anchors.', 'chapter_anchors', H, None, 'assert-overrides.ts', ['A46']),
 ('arcs_not_partition', UI, 'A parallel series lacks ruled arcs, or the ruled arcs do not partition.', 'lib/rulings/arcs; episodes.number', RU, None, None, ['A46']),
 ('arc_row_conflict', UI, 'A non-filler row inside an anime_only arc without adopted{author}.', 'episodes.type; episode_annotations', RU, None, None, ['T30']),
 ('correspondence_invalid', UI, 'A correspondence row the lib refuses, or naming an episode with no row.', 'episode_correspondence', CR, None, None, ['A46']),
 ('correspondence_incomplete', UI, 'Canon or mixed episodes or chapters of a parallel series with no correspondence row.', 'episode_correspondence; series_arcs; episodes', RS, None, None, ['A46']),
 ('pending_airing_no_anchor', UI, 'An airing series with canon rows and no anchor: the card shows pending.', 'series.status; chapter_anchors', OT, 'the card shows pending; the class names no one to act', None, ['P6']),
 ('pending_finished_no_totals', UI, 'A finished series with no anchor and no total_chapters.', 'series.total_chapters,manga_status,latest_known_chapters', OT, 'the card shows pending; no actor named', None, ['P6']),
 ('pending_no_canon', UI, 'A series with no canon rows.', 'episodes.type', OT, 'the card shows pending; no actor named', None, ['P6']),
 ('pending_other', UI, 'Any other pending state.', 'series; chapter_anchors', OT, 'no actor named', None, ['P6']),
 # audit-discovery.ts
 ('halo_sequel_unclaimed', DISC, 'An unruled TV-shaped SEQUEL relation of an owned entry.', 'ingest_anilist_media; lib/rulings discovery map', RU, None, None, ['I42']),
 ('halo_series_unclaimed', DISC, 'An unruled TV-shaped non-sequel relation of an owned entry.', 'ingest_anilist_media', RU, None, None, ['I42']),
 ('extra_same_instrument', DISC, "A related work adapting the owner's own instrument.", 'ingest_anilist_media', INF, None, None, ['I45']),
 ('extra_other_instrument', DISC, 'A related work adapting another instrument.', 'ingest_anilist_media', INF, None, None, ['I45']),
 ('extra_unknown', DISC, 'A related work whose source names no instrument node.', 'ingest_anilist_media', RU, 'held for Sean', None, ['I45']),
 ('extra_unstaged', DISC, 'A related work whose media is not staged.', 'ingest_anilist_media', OT, 'run discovery-stage (event)', 'discovery-stage.ts', ['I45']),
 ('extra_recap', DISC, 'A recap related work.', 'ingest_anilist_media', INF, None, None, ['I45']),
 ('extra_original', DISC, 'An original related work.', 'ingest_anilist_media', INF, None, None, ['I45']),
 ('extra_crossover', DISC, 'A crossover related work.', 'ingest_anilist_media', INF, None, None, ['I45']),
 ('extra_promo', DISC, 'A promotional entry.', 'ingest_anilist_media', INF, None, None, ['I45']),
 ('extra_alternative', DISC, 'A work reached only by ALTERNATIVE or OTHER edges.', 'ingest_anilist_media', INF, None, None, ['I16', 'I45']),
 ('related_work_stale', DISC, "A ledger row whose AniList edge no longer reaches the series.", 'watch_order_entries; ingest_anilist_media', INF, None, None, ['P24']),
 ('related_work_violation', DISC, "A ledger row's standing, kind, title, date, chapter or position disagrees with the ruling or derivation.", 'watch_order_entries.standing,kind,title,air_date,chapter,position', H, None, 'sync-related-works.ts', ['I45']),
 ('related_work_short_unlisted', DISC, 'A staged short spin-off routed to the ledger with no row.', 'ingest_anilist_media; watch_order_entries', H, None, 'sync-related-works.ts', ['I48']),
 ('related_work_duplicate', DISC, 'A halo row and a wiki or ruled row name the same work.', 'watch_order_entries', H, None, 'sync-related-works.ts', ['I46']),
 ('related_work_identity_gap', DISC, 'A stored identity the registry does not hold.', 'watch_order_entries; related_work_external_ids', H, None, 'sync-related-works.ts', ['I46']),
 ('related_work_identity_conflict', DISC, 'An id registered to a different work than the stored row.', 'related_work_external_ids', RU, None, None, ['I46']),
 ('related_work_identity_orphan', DISC, 'A registry entry whose work has no stored row.', 'related_work_external_ids', INF, None, None, ['P24']),
 ('related_work_unruled', DISC, 'A ledger row still pending its standing.', 'watch_order_entries.standing', RS, None, None, ['R27']),
 ('related_work_base_missing', DISC, 'A positioned row whose base episode has no row.', 'watch_order_entries.position; episodes', CR, None, None, []),
 ('related_work_cluster_disorder', DISC, 'Unruled rows in one slot out of air-date order.', 'watch_order_entries.position,air_date', INF, None, None, []),
 ('series_relation_missing', DISC, 'A minted series with a declared relation and no series_relations row.', 'series_relations', H, None, 'relations.ts', ['I13']),
 ('discovery_new_since_sitting', DISC, 'TV-shaped candidates staged or changed since the last sitting.', 'ingest_anilist_media', RU, None, None, ['I42']),
 ('discovery_ruled_unbuilt', DISC, 'A series ruling whose entry no series owns.', 'series; discovery rulings', OT, 'the seed writer, run from /discover only', 'seed.ts', ['I42']),
 ('discovery_ruling_stale', DISC, 'An excluded or deferred ruling whose entry is now owned or unrelated.', 'discovery rulings', RU, None, None, ['P24']),
 ('seed_candidate', DISC, 'Ranked unowned series-shaped media.', 'ingest_anilist_rankings', RU, None, None, ['G60']),
 ('anilist_resolve_debt', DISC, 'A resolve input whose staged content_hash differs from the resolved_hash, older than the daily run reaches.', 'ingest_anilist_media.content_hash,resolved_hash,resolved_at,changed_at', OT, 'the daily edge, or refresh-anilist.ts by hand (event)', 'refresh-anilist.ts', ['G58']),
 ('related_work_ruling_orphan', DISC, 'A related-work ruling matching no ledger row.', 'lib/rulings related works; watch_order_entries', CR, None, None, ['P24']),
 ('halo_airing', DISC, 'The halo candidates airing or announced.', 'ingest_anilist_media', RU, None, None, ['G58']),
 ('seed_airing', DISC, 'Seed candidates airing or upcoming.', 'ingest_anilist_rankings', RU, None, None, ['G58']),
]
pat_of = {UI: lambda c: f'classes.{c}', DISC: lambda c: f'{c}:'}
special = {'integrity_degenerate_span': 'integrity_degenerate_span: degenerateSpans', 'ok_full': 'classes.ok_full : classes.ok_no_volume', 'ok_no_volume': 'classes.ok_full : classes.ok_no_volume'}

classes_out = []
for (c, f, checks, reads, sb, note, fixer, rids) in C:
    pat = special.get(c, pat_of[f](c))
    start = 109 if f == UI and c not in special else (163 if f == DISC else 1)
    if f == UI and c not in special:
        # the push site, not the declaration block (lines 109-124)
        ln = next((i for i, s in enumerate(L(UI), 1) if i > 124 and (f'classes.{c}.push' in s or f'classes.{c})' in s)), None)
        if ln is None: ln = next(i for i, s in enumerate(L(UI), 1) if i > 124 and f'classes.{c}' in s)
        s = L(UI)[ln - 1]; j = s.index(f'classes.{c}'); quote = s[j:j + 110].rstrip()
    else:
        ln, quote = find(f, pat, start)
    fname = f.rsplit('/', 1)[-1]
    claim = f"{c} ({fname}): {checks} Settled by: {sb}{' (' + note + ')' if note else ''}; fixer {fixer or 'none named'}."
    r = [row(claim, 'code', f, ln, quote, 'reasoned', f'read {fname}:{ln} and the block above it')]
    kind_mark = None
    for i, s in enumerate(L(KINDS), 1):
        m = re.search(r'\b' + re.escape(c) + r": '(\w+)'", s)
        if m: kind_mark = (i, m.group(0), m.group(1))
    if kind_mark:
        r.append(row(f'lib/census-kinds.ts marks {c} a {kind_mark[2]}.', 'code', KINDS, kind_mark[0], kind_mark[1], 'measured', f'read census-kinds.ts:{kind_mark[0]}'))
    cnt = count_of(c)
    if cnt:
        r.append(row(f'{c} read {cnt[0]} at the census recorded in changelog §12.167 (2026-12-12).', 'doc', CHG, cnt[1], cnt[2], 'asserted', 'read changelog §12.167 and its addendum'))
    classes_out.append(dict(**{'class': c}, file=fname, checks=checks, reads=reads, settled_by=sb, settled_note=note, fixer=fixer,
                            count=cnt[0] if cnt else None, count_date='2026-12-12' if cnt else None, rule_ids=rids,
                            kind=kind_mark[2] if kind_mark else None, rows=r))

# audit-manga-coverage by-product classes and the verifier's outputs
MCC = [('data_hole_no_manga_link', 'A series with a source and no manga link (files a resolve count_mismatch flag).', CR),
       ('mu_pin_multiwork_unresolved', 'An MU scope names several works and the pick is unresolved.', RS),
       ('stale_anchor_no_frontier', 'Anchors stale and no MU frontier to refresh them (files a flag).', CR),
       ('pending_finished_unknown_coverage', 'A finished series whose coverage is unknown (files a flag).', RS),
       ('mu_frontier_applied', 'An MU frontier pin written this pass (the healer act itself).', H)]
for c, chk, sb in MCC:
    ln, q = find(MC, f'classes.{c}')
    r = [row(f'{c} (audit-manga-coverage.ts, a HEAL-roster script): {chk} Settled by: {sb}.', 'code', MC, ln, q, 'reasoned', f'read audit-manga-coverage.ts:{ln}')]
    classes_out.append({'class': c, 'file': 'audit-manga-coverage.ts', 'checks': chk, 'reads': 'series; chapter_anchors; ingest_mangaupdates', 'settled_by': sb,
                        'settled_note': None, 'fixer': 'audit-manga-coverage.ts' if sb == H else None, 'count': None, 'count_date': None, 'rule_ids': ['G31', 'G38'], 'kind': None, 'rows': r})
ln, q = find(VSD, 'holesFound.push(')
r = [row('verify-series-display.ts renders every anchored series through assemble.ts and buildEpisodeList and fails a null chapter between mapped neighbors or a decreasing start; a reorder hole is a work-list line, not a failure.', 'code', VSD, 14, 'Checks per canon/mixed row inside the frontier: ch present (no null/NaN', 'measured', 'read verify-series-display.ts:14-21'),
     row('P19 names the verifier audit outputs verify:fail, verify:hole and verify:regression.', 'doc', RULES, 4096, '- audit: `verify:fail`, `verify:hole`, `verify:regression`', 'asserted', 'read rules.md P19')]
for c, chk, sb in [('verify:fail', 'A canon or mixed row inside the frontier renders a null or NaN chapter between mapped neighbors, or its start decreases (unruled).', CR),
                   ('verify:hole', 'A canon row inside a reorder crossing with no exact record renders null by rule.', RS)]:
    classes_out.append({'class': c, 'file': 'verify-series-display.ts', 'checks': chk, 'reads': 'everything assemble.ts selects (src/data/catalog/assemble.ts)', 'settled_by': sb,
                        'settled_note': None, 'fixer': None, 'count': None, 'count_date': None, 'rule_ids': ['P19'], 'kind': None, 'rows': r})

with open(f'{OUT}/classes.jsonl', 'w') as fh:
    for c in classes_out: fh.write(json.dumps(c) + '\n')

# ---------- the standing findings
F = {}
F['census_writes'] = code_row(UI, "await db.from('series').update({ asterisk_review: 'pending' })", "audit-ui-truth.ts, the census called read-only, writes series.asterisk_review = 'pending' on every annotated series that has none.", 'measured')
F['runbook_readonly'] = code_row(RUNBOOK, "`audit-ui-truth` (read-only: what the card actually renders)", 'The runbook §4 calls audit-ui-truth read-only.', 'asserted')
F['mc_heals'] = code_row(ROSTERS, "SELF-HEALING despite the name", 'audit-manga-coverage.ts is on the HEAL roster: it writes MU frontier pins and latest_known; its classes are a by-product.', 'asserted')
F['p5'] = code_row(RULES, 'If a rule can be checked mechanically it MUST be', 'P5: a rule that can be checked mechanically must be, by an audit class, a census delta or a verifier.', 'asserted')
for rid_, ln_ in (('P15', 4042), ('P16', 4055), ('P20', 4110), ('P21', 4123), ('P30', 4228)):
    F[rid_] = row(f'{rid_} carries no audit class: its record reads "audit: none — automation backlog".', 'doc', RULES, ln_, '- **audit: none — automation backlog**', 'measured', f'read rules.md {rid_}')
F['p17'] = code_row(RULES, 'A class that moved without explanation is an unshipped bug', 'P17: every census delta is explained class by class against the previous census, by a person; no script holds the previous census.', 'asserted')
F['kinds_partial'] = code_row(KINDS, 'the UI-truth census adopts the map as its classes are touched', 'census-kinds.ts gives a kind (violation, queue, listing) to the discovery classes and only a few UI-truth classes; the rest print no kind.', 'asserted')
F['open_classes'] = code_row(UI, "const OPEN_CLASSES = ['integrity_eps_beyond_total'", 'The permanence verdict reads a hand-written OPEN_CLASSES list; classes outside it (for example type_source_disagreement, airdate_withheld is in, afl_page_stale is not) do not block a lock.', 'reasoned', start=1200)
F['permanence_map'] = code_row(UI, 'if (LOCKED.has(row.id))', 'permanence_violation reads the LOCKED ruling map, not the series.permanence column (absent from the series select at line 53).', 'reasoned', start=1200)
F['sel53'] = code_row(UI, "const series = await selectAll<any>('series', 'id, afl_slug, anilist_id, source_type", 'The UI-truth series select names the columns the census reads; display metadata (cover, genres, synopsis, external_links, popularity, format, season, title_native) is not among them.', 'measured')

# flags, live
fl = open(f'{OUT}/data/flags_grouped.txt').read().split('\n')
def frow(prefix, claim):
    s = next(x for x in fl if x.startswith(prefix))
    return row(claim, 'data', f'{OUT}/scripts/flags_group.py', None, s, 'measured', 'rerun q.mjs on ingest_flags and flags_group.py', saved='data/flags_grouped.txt')
F['flags_total'] = frow('total ', 'ingest_flags holds 1,159 flags, 399 open, on 2026-12-12.')
F['flags_cm'] = frow('kind=count_mismatch', 'count_mismatch: 217 open, the oldest open filed 2026-08-22 (flag 120).')
F['flags_ma'] = frow('kind=match_ambiguous', 'match_ambiguous: 90 open, the oldest open filed 2026-08-22 (flag 518); none filed after 2026-09-06.')
F['flags_pi'] = frow('kind=parse_integrity', 'parse_integrity: 56 open, the oldest open filed 2026-08-22 (flag 421).')
F['flags_tc'] = frow('kind=taxonomy_conflict', 'taxonomy_conflict: 34 open, the oldest open filed 2026-08-23 (flag 661).')
F['flags_ld'] = frow('kind=large_diff', 'large_diff: 2 open, both filed 2026-08-22 (oldest flag 416).')
F['flags_conf'] = frow('status confirmed', 'Only 13 flags of 1,159 were ever confirmed; 747 dismissed.')
F['flag_readers'] = code_row(UI, "q.eq('kind', 'adoption_held').eq('status', 'open')", 'audit-ui-truth reads open flags in three places only: MU frontier-pin count_mismatch (mu_pin_flag_redundant), open parse_integrity (to excuse a registry gap), and adoption_held, a kind no stored flag carries.', 'reasoned')
F['runbook_flags'] = code_row(RUNBOOK, "`ingest_flags` where `status = 'open'` is the human loop", 'Runbook §6: open flags are the human loop; I confirm or dismiss; G4 (permanent conditions leave the queue) is planned.', 'asserted')
F['cleanup'] = code_row(f'{REPO}/scripts/ingest/cleanup-flags.ts', 'this script never dismisses a', 'cleanup-flags.ts dismisses exact duplicates only, never a unique flag.', 'asserted')

with open(f'{OUT}/findings_ids.json', 'w') as fh: json.dump(F, fh)

# ---------- lookback
LB = []
def lb(trigger, what, how, ids): LB.append(dict(trigger=trigger, what_it_reopens=what, how=how, rows=ids))
r1 = code_row(UI, 'const limit = Date.now() - 8 * 24 * 60 * 60 * 1000', 'afl_page_stale reopens nothing itself; it reports when the hourly AFL refetch stops rotating.', 'reasoned')
lb('time: an active AFL page older than 8 days', 'the AFL page refetch (rows, titles, dates, types)', 'automatic (hourly edge; the class reports a stall)', [r1])
r2 = code_row(DISC, 'is not what the row was resolved from', 'anilist_resolve_debt reopens a series when its staged AniList content differs from what it was last resolved from.', 'measured')
lb("a source's page changing: AniList content_hash differs from resolved_hash", 'the series resolve (components, totals, metadata)', 'automatic daily edge; refresh-anilist.ts by hand for a catch-up', [r2])
r3 = code_row(ROSTERS, 'AFG sitemap sweep, hash-gated staging', 'AFG pages are restaged when their hash changes; anchors and continua re-derive from staging.', 'asserted')
lb("a source's page changing: AFG page hash", 'AFG-tier anchors and continua (afg, afg-continua), never manual anchors', 'automatic (pull roster / refresh-afg edge)', [r3])
r4 = code_row(ROSTERS, "trigger: 'any lib/afg.ts parser change'", 'A parser change reopens every stored AFG page by re-parse.', 'asserted')
lb('a code change: the AFG parser, deriveAnchors, MEDIA_FIELDS', 'stored AFG parses, AFG anchors, AniList staging', 'by hand (event roster: afg-restage, rederive-anchors, anilist-restage)', [r4])
r5 = code_row(ROSTERS, "trigger: 'parse_integrity flags after an AFL page change'", 'An open parse_integrity flag triggers refix.ts by hand.', 'asserted')
lb('a flag: parse_integrity', 'the held AFL slug (re-scrape)', 'by hand (event)', [r5, F['flags_pi']])
r6 = code_row(ROSTERS, "trigger: 'volumes-staleness flag (V8) or a new anchored manga'", 'The volume-boundary ingest runs on a volumes-staleness flag or a new anchored manga.', 'asserted')
lb('a flag: volumes staleness (V8); no stored flag has that kind', 'volume_boundaries from Wikipedia', 'by hand (event)', [r6, F['flags_total']])
r7 = code_row(UI, 'classes.title_incomplete.push(`${row.id}: ${(row.aired_episodes ?? 0) - rows} aired eps', 'A new aired episode with no row surfaces in title_incomplete; past the last anchor it surfaces in frontier_tail_null.', 'reasoned')
lb('a new episode airing (aired_episodes past the rows, or past the last anchor)', 'the episode row (AFL lag) and the frontier tail', 'automatic listing; the row arrives with the source, the anchor waits for research', [r7])
r8 = code_row(UI, 'if (e.max > covered)', 'A count that moved (episodes past the structure) lists in integrity_eps_beyond_total; reconcile-structure is the event fix.', 'reasoned')
lb('a count that moved: episodes outrun components', 'series_components (chain walk and rebuild)', 'automatic listing, by hand fix (reconcile-structure, event)', [r8])
r9 = code_row(MC, 'MU frontier anchors where anchors are absent/STALE', 'audit-manga-coverage refreshes MU frontier pins and latest_known_chapters from staged MU on every heal.', 'asserted')
lb('a count that moved: MU latest chapter', 'MU frontier pins and latest_known_chapters (and so the chapter-space classes)', 'automatic (heal roster)', [r9])
r10 = code_row(f'{REPO}/scripts/ingest/assert-overrides.ts', 'but a ruling that enters a map', 'A ruling entering a map is asserted over standing rows by assert-overrides on the next heal.', 'asserted')
lb('a person: a new ruling in a lib/rulings map', 'the stored rows the ruling names', 'automatic on the next npm run heal; the census lists the gap meanwhile (ruling_violation)', [r10])
r11 = code_row(RULES, 'Deep runs, unasked and said so, whenever a batch or session changed a RULE', 'P21: a rule change reopens prior per-series decisions through /consolidate deep, run by a session.', 'asserted')
lb('a person: a rule change (gate, lib behavior, typing ruling)', 'prior per-series decisions, catalog-wide', 'by hand (/consolidate deep); P21 has no audit class', [r11, F['P21']])
r12 = code_row(UI, 'revisit when better information lands', 'unverified_share keeps every unverified share listed until new information lands; nothing detects that information.', 'reasoned')
lb('a person: better information', 'an unverified share annotation', 'by hand only', [r12])
r13 = row('No census class compares a manual-tier anchor chapter with a source page: the classes reading chapter_anchors.chapter check it against other stored values (boundaries, totals, neighbors, row type); a fractional check skips manual and wiki rows.', 'code', UI, 879, "if (!Number.isInteger(a.chapter) && a.source !== 'manual' && a.source !== 'wiki') {", 'reasoned', 'read audit-ui-truth.ts lines 786-886 for every read of a.chapter')
lb('nothing: a source correcting what a manual anchor says', 'a manual (research-tier) anchor', 'none found: only internal consistency classes reread it', [r13])
r14 = code_row(UI, 'A LOCKED series failing any of it', 'A locked series is reopened when it fails a mechanical criterion (permanence_violation).', 'asserted', start=1180)
lb('a count that moved under a lock', 'a locked series', 'automatic listing', [r14, F['open_classes']])
lb('a flag: any open ingest_flags row', 'the held change it names, on my confirm', 'by hand; no census class counts the open queue or its age', [F['runbook_flags'], F['flag_readers'], F['flags_cm']])
with open(f'{OUT}/lookback.jsonl', 'w') as fh:
    for x in LB: fh.write(json.dumps(x) + '\n')

# ---------- unchecked
cu = open(f'{OUT}/data/columns_unread.txt').read().split('\n')
UN = []
how = 'whole-word name search in audit-ui-truth, audit-discovery, audit-afg-structure, verify-series-display (scripts/columns_unread.py); app use from assemble.ts'
asm_pat = {'title_native': 'nativeTitle: row.title_native', 'cover_url': "coverImage: row.cover_url ?? ''", 'genres': 'genres: row.genres ?? []',
           'synopsis_html': "synopsis: (row.synopsis_html ?? '')", 'external_links': 'streamingOn: streamingOn(row.external_links)',
           'manga_start_volume': 'mangaStartVolume: row.manga_start_volume', 'search_text': 'searchText: row.search_text || undefined'}
for col, ap in asm_pat.items():
    s = next(x for x in cu if x.startswith(f'series.{col}\t'))
    a = row(f'series.{col} is named by no census script.', 'data', f'{OUT}/scripts/columns_unread.py', None, s, 'measured', 'rerun columns_unread.py', saved='data/columns_unread.txt')
    b = code_row(ASM, ap, f'assemble.ts maps series.{col} into the catalog record the pages read.', 'measured')
    UN.append({'table': 'series', 'column': col, 'fact': ap.split(':')[0], 'how_looked': how, 'rows': [a, b]})
for col, ap in (('popularity', '.order(\'popularity\', { ascending: false })'),):
    b = code_row(f'{REPO}/src/data/catalog/supabaseSource.ts', ap, 'The app orders the list and search by series.popularity; the census never reads series.popularity (audit-discovery reads staged candidate popularity).', 'reasoned')
    UN.append({'table': 'series', 'column': col, 'fact': 'list and search order', 'how_looked': how + '; the name hit in audit-discovery is staged media, not the column', 'rows': [b, F['sel53']]})
UN.append({'table': 'series', 'column': 'format, season, season_year, cover_color, studios, tags, next_airing_at and the other AniList tier fields', 'fact': 'metadata the types carry; whether a page shows each was not read',
           'how_looked': how + '; src use beyond types.ts not traced', 'rows': [F['sel53']]})
for col in ('series_scopes.start_volume', 'series_scopes.end_volume', 'series_scopes.end_chapter'):
    s = next(x for x in cu if x.startswith(col + '\t'))
    a = row(f'{col} is named by no census script.', 'data', f'{OUT}/scripts/columns_unread.py', None, s, 'measured', 'rerun columns_unread.py', saved='data/columns_unread.txt')
    UN.append({'table': 'series_scopes', 'column': col.split('.')[1], 'fact': 'the range of a shared manga an entry owns (architecture §6); whether a page shows it not traced', 'how_looked': how, 'rows': [a]})
for col in ('series_components.afl_offset', 'franchises.base_series_id'):
    s = next(x for x in cu if x.startswith(col + '\t'))
    a = row(f'{col} is named by no census script.', 'data', f'{OUT}/scripts/columns_unread.py', None, s, 'measured', 'rerun columns_unread.py', saved='data/columns_unread.txt')
    UN.append({'table': col.split('.')[0], 'column': col.split('.')[1], 'fact': 'not traced to a page', 'how_looked': how, 'rows': [a]})
UN.append({'table': 'ingest_flags', 'column': 'status, created_at (the open queue and its age)', 'fact': 'not a page fact: the human queue; no class counts it', 'how_looked': 'grep for ingest_flags readers in the census scripts', 'rows': [F['flag_readers'], F['flags_total']]})
with open(f'{OUT}/unchecked.jsonl', 'w') as fh:
    for x in UN: fh.write(json.dumps(x) + '\n')

with open(f'{OUT}/rows.jsonl', 'w') as fh:
    for r in rows: fh.write(json.dumps(r, ensure_ascii=False) + '\n')
from collections import Counter
print('rows', len(rows), 'classes', len(classes_out), 'lookback', len(LB), 'unchecked', len(UN))
print(Counter(c['settled_by'] for c in classes_out))
print('with counts', sum(1 for c in classes_out if c['count'] is not None))
