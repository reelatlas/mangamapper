# Builds columns.jsonl: one line a live column (data/schema.jsonl), classified by
# the table below (my reading of the migrations, architecture §2/§6/§7 and lib code;
# each entry names the rows behind it). Generic rules fill bookkeeping columns.
import json
A = '/private/tmp/claude-501/s/538199409266/scratchpad/rm58/A/'
schema = [json.loads(l) for l in open(A + 'data/schema.jsonl')]

STAGING_SRC = {  # one outside source per staging table: the table itself is the source record
    'ingest_afl_shows': 'the table (AFL pages only)', 'ingest_afg_pages': 'the table (AFG pages only)',
    'ingest_anilist_media': 'the table (AniList only)', 'ingest_mangaupdates': 'the table (MangaUpdates only)',
    'ingest_wikipedia_chapters': 'the table (Wikipedia only)', 'ingest_anilist_rankings': 'the table (AniList only)',
}
R = 'scripts/ingest/lib/resolve.ts'
CH = 'scripts/ingest/lib/chain.ts'
ANC = 'scripts/ingest/lib/anchors.ts'
ASSERT = 'assert-overrides (healer; outside lib, not read)'
APPLY = 'scripts/ingest/lib/rulings/applied/* via the batch apply scripts'

# (kind, kinds, told_apart_by, source_in, state_in, confidence_in, written_by, note, rows)
C = {}
def c(key, kind, rows, kinds=None, told=None, src=None, state=None, conf=None, by=None, note=None):
    C[key] = dict(kind=kind, kinds=kinds, told_apart_by=told, source_in=src, state_in=state,
                  confidence_in=conf, written_by=by, note=note, rows=['a-1'] + rows)

# ---- series
for col in ['title_english', 'title_native', 'synonyms', 'cover_url', 'cover_color', 'banner_url', 'format',
            'start_date', 'season', 'season_year', 'next_airing_at', 'duration_min', 'average_score', 'mean_score',
            'popularity', 'favourites', 'trending', 'genres', 'tags', 'studios', 'is_adult', 'synopsis_html',
            'external_links', 'title_romanized', 'origin_country', 'source_origin_country']:
    c('series.' + col, 'copied', ['a-37'], by=[R, CH],
      note='AniList field taken as it stands; no column names AniList as its source (anilist_id names the record, not the field)')
c('series.end_date', 'copied', ['a-37'], by=[R, CH], note='AniList endDate through the P6 window guard (windowedEnd), which may withhold it')
c('series.id', 'identity', [], by=[R, CH, 'scripts/ingest/lib/seed.ts'])
c('series.anilist_id', 'identity', ['a-37'], by=[R, CH], src='series_external_ids (source=anilist)')
c('series.mal_id', 'identity', ['a-37'], by=[R], src='series_external_ids (source=mal)', note="AniList's idMal")
c('series.afl_slug', 'identity', [], by=[R], src='series_external_ids (source=afl); source_map')
c('series.manga_anilist_id', 'identity', ['a-37'], by=[R], note='selected from AniList relation edges (I38); nothing on the row says how it was chosen')
c('series.franchise_id', 'identity', ['a-61'], by=['scripts/ingest/lib/seed.ts', ASSERT], note='ruled membership (lib/rulings/franchises.ts) mirrored into the row; the reason lives in code only')
c('series.title', 'derived', ['a-37'], by=[R, CH], note='english ?? romaji ?? AFL page title; nothing says which won')
c('series.status', 'derived', ['a-63'], by=[R], note="STATUS_MAP over AniList's status, unmapped falls back to 'finished'")
c('series.source_type', 'derived', ['a-40', 'a-28'], by=[R], note='T25 registry by AniList source and manga country; unregistered is flagged (ingest_flags source_kind_unknown)')
c('series.manga_status', 'derived', ['a-37'], by=[R], note="mangaStatusOf(manga); holds 'none' (95 rows)")
c('series.search_text', 'derived', ['a-37'], by=[R, CH])
c('series.short_names', 'derived', ['a-37'], by=[R], note='lib/names.ts#shortNamesOf over synonyms (RM60)')
c('series.latest_known_chapters', 'derived', ['a-43'], by=['supabase/functions/_src/refresh-mu.ts'],
  note='bestLatestKnown(MU, total_chapters, top anchor); one applied ruling also patched it to null (rulings-20260825b)')
for col in ['total_volumes', 'total_chapters', 'manga_start_volume', 'manga_start_chapter']:
    c('series.' + col, 'mixed', ['a-38', 'a-55'], kinds=['copied', 'ruled'], by=[R, CH],
      note='AniList count, then the series_scopes map, then a ruled chapter space (N35) wins; the row does not say which')
for col in ['total_episodes', 'aired_episodes']:
    c('series.' + col, 'mixed', ['a-39', 'a-47'], kinds=['copied', 'derived', 'ruled'], by=[R],
      note='AniList count raised by the AFL episode floor and lowered by a ruled community cap')
c('series.mapping_mode', 'ruled', ['a-18'], by=[APPLY], state='itself (chapter | loose)',
  note="default 'chapter'; 'loose' only by an A40 ruling (10 rows); the ruling's reason lives in code")
c('series.continue_from_chapter', 'mixed', ['a-41', 'a-53'], kinds=['derived', 'ruled', 'researched'], by=[ANC, APPLY],
  note='afg-continua parse, or a C8/C1 ruling from a research batch; no column on series says which (contrast chapter_anchors.continue_source)')
c('series.max_adapted_chapter', 'ruled', ['a-37'], by=[APPLY], note='A4 rulings (batch-3); 2 rows non-null')
c('series.asterisk_review', 'state', ['a-6', 'a-17'], by=[ANC, APPLY], note='null 194, pending 181, approved 0')
c('series.permanence', 'state', ['a-2', 'a-16'], by=[ASSERT], note="mirrors lib/rulings/permanence.ts; null on all 375 rows")
c('series.source_relation', 'mixed', ['a-37'], kinds=['derived', 'ruled'], by=[R, CH],
  note='deriveSourceRelation: parallel only by lib/rulings/source-relations.ts, adaptation derived from the source kind; nothing says which')
c('series.visibility', 'state', ['a-44', 'a-42', 'a-18'], by=['scripts/ingest/lib/seed.ts', 'lib/rulings/visibility.ts'],
  note='derived: public only when a classifier or a ruling typed the episodes; public 341, staged 34')
c('series.updated_at', 'operational', [])

# ---- series_components
c('series_components.series_id', 'identity', [])
c('series_components.anilist_id', 'identity', [])
c('series_components.afl_slug', 'identity', [], by=[CH])
c('series_components.season_order', 'derived', [], by=[CH], note='chain order from AniList relations')
c('series_components.episode_start', 'derived', [], by=[CH])
c('series_components.episode_end', 'derived', [], by=[CH])
c('series_components.label', 'copied', [], by=[CH], note="AniList title.romaji of the member (chain.ts line 260)")
c('series_components.afl_offset', 'derived', [], by=[CH], note='0 at insert; set when AFL pages merge; who sets a non-zero value not read')
c('series_components.kind', 'derived', [], by=[CH], note='KIND_BY_FORMAT over AniList format')
c('series_components.watch_position', 'mixed', ['a-56'], kinds=['copied', 'researched'], note='wiki fractional rows + research; 21 non-null; writer not read')
c('series_components.air_date', 'mixed', ['a-56'], kinds=['copied', 'researched'], note='wiki fractional rows + research; writer not read')

# ---- series_relations
c('series_relations.from_series', 'identity', [])
c('series_relations.to_series', 'identity', [])
c('series_relations.kind', 'copied', ['a-58'], note='kept verbatim from AniList; also an identity part (pk)')

# ---- series_scopes
for col in ['start_volume', 'start_chapter', 'end_volume', 'end_chapter']:
    c('series_scopes.' + col, 'ruled', ['a-55'], note='curated scope rows; the table holds rulings only (13 rows)')
c('series_scopes.series_id', 'identity', [])
c('series_scopes.afl_slug', 'identity', ['a-55'])
c('series_scopes.note', 'note', ['a-55'])
c('series_scopes.updated_at', 'operational', [])

# ---- franchises
c('franchises.id', 'identity', ['a-61'])
for col in ['title', 'title_native']:
    c('franchises.' + col, 'ruled', ['a-61'], by=['scripts/ingest/lib/seed.ts', ASSERT], note='from the franchises ruling map')
c('franchises.base_series_id', 'ruled', ['a-61'], by=['scripts/ingest/lib/seed.ts', ASSERT], note='also a key (FK to series)')
c('franchises.note', 'note', ['a-61'])
c('franchises.created_at', 'operational', [])

# ---- episodes
c('episodes.series_id', 'identity', [])
c('episodes.number', 'identity', [])
c('episodes.title', 'mixed', ['a-34'], kinds=['copied', 'ruled'], by=[R], note='source title (AFL, wiki, AniList) or a ruled title (G53)')
c('episodes.type', 'mixed', ['a-33', 'a-46', 'a-15', 'a-45'], kinds=['copied', 'derived', 'ruled'], by=[R],
  note="AFL class, T27 source-kind mapping, T26 side-source default, canon-tier default on seeded rows, then T6 ruling pins; a per-row provenance column is named as queued (visibility.ts) and not built")
c('episodes.air_date', 'mixed', ['a-34'], kinds=['copied', 'ruled'], by=[R], note='source date, a ruled date (G53), or withheld to null (G54)')
c('episodes.format', 'mixed', ['a-62'], kinds=['derived', 'ruled'], by=['scripts/ingest/lib/format.ts'], note='component kind, or FORMAT_OVERRIDES')
c('episodes.minted_by', 'provenance', ['a-5', 'a-14'], note='names the writer that owns the ROW, not the source of its type, title or date')

# ---- chapter_anchors
for col, extra in [('chapter', ''), ('start_chapter', ''), ('chapters_adapted', ''), ('volume', '')]:
    c('chapter_anchors.' + col, 'mixed', ['a-7', 'a-9', 'a-31', 'a-36'], kinds=['copied', 'derived', 'researched', 'ruled'],
      told='source (partly)', src='source', by=[ANC, 'scripts/ingest/lib/mu-frontier.ts', APPLY],
      note="source tells afg / afg-continua / mu / wiki apart, but 'manual' (4,819 rows) covers both research applies and rulings; 'research' is in the doc, not in the check")
c('chapter_anchors.series_id', 'identity', [])
c('chapter_anchors.episode', 'identity', [])
c('chapter_anchors.source', 'provenance', ['a-7', 'a-9', 'a-31'], note='manual 4,819, afg 4,519, afg-continua 54, mu 18, wiki 5; never null')
c('chapter_anchors.note', 'note', ['a-36'], note='free text; a research batch name lands here, the only place it is recorded')
c('chapter_anchors.created_at', 'operational', [])
c('chapter_anchors.continue_chapter', 'mixed', ['a-4', 'a-10', 'a-35'], kinds=['derived', 'researched', 'ruled'], told='continue_source',
  src='continue_source', by=['scripts/ingest/lib/continues.ts', 'heal-parity-continues (outside lib, not read)'],
  note="continue_source tells healer from manual; manual still covers research and rulings alike; no 'source' row though 54 afg-continua anchors exist")
c('chapter_anchors.continue_kind', 'mixed', ['a-11', 'a-35'], kinds=['derived', 'researched', 'ruled'], told='continue_source',
  src='continue_source', by=['scripts/ingest/lib/continues.ts'], note='C6 vocabulary; 4 rows have a continue_chapter and no kind')
c('chapter_anchors.continue_note', 'note', ['a-4'])
c('chapter_anchors.continue_source', 'provenance', ['a-4', 'a-10'], note='healer 2,694, manual 899, null 5,822 (no continue)')

# ---- episode_annotations
c('episode_annotations.series_id', 'identity', [])
c('episode_annotations.episode', 'identity', [])
c('episode_annotations.kind', 'mixed', ['a-3', 'a-12'], kinds=['researched', 'ruled'], told='origin', src='origin',
  note="the fact itself (and a pk part); 'unverified' (4) and 'recap' are kinds too")
c('episode_annotations.chapters', 'mixed', ['a-3'], kinds=['researched', 'ruled'], told='origin', src='origin')
c('episode_annotations.note', 'note', ['a-52'], note='prose and citations in one field')
c('episode_annotations.created_at', 'operational', [])
c('episode_annotations.basis', 'provenance', ['a-51', 'a-13'], note='whose authority an adoption rests on (author / studio / community); only on adopted rows')
c('episode_annotations.origin', 'provenance', ['a-3', 'a-12'], note='research 3,148, ruling 390')

# ---- episode_correspondence / series_arcs
c('episode_correspondence.id', 'identity', [])
c('episode_correspondence.series_id', 'identity', [])
for col in ['episode', 'ch_start', 'ch_end', 'alignment']:
    c('episode_correspondence.' + col, 'mixed', ['a-24'], kinds=['researched', 'ruled'], told='origin', src='origin', note='all 63 rows are research today')
c('episode_correspondence.note', 'note', [])
c('episode_correspondence.origin', 'provenance', ['a-24'])
c('episode_correspondence.created_at', 'operational', [])
c('series_arcs.series_id', 'identity', [])
c('series_arcs.ordinal', 'identity', [])
for col in ['label', 'kind', 'ep_start', 'ep_end', 'ch_start', 'ch_end']:
    c('series_arcs.' + col, 'mixed', ['a-24'], kinds=['researched', 'ruled'], told='origin', src='origin',
      by=['lib/rulings/arcs.ts via ' + ASSERT], note='all 8 rows are ruling today')
c('series_arcs.note', 'note', [])
c('series_arcs.origin', 'provenance', ['a-24'])
c('series_arcs.created_at', 'operational', [])

# ---- watch_order_entries
c('watch_order_entries.series_id', 'identity', [])
c('watch_order_entries.position', 'identity', ['a-48'], note='a fractional watch position, also the key')
c('watch_order_entries.anilist_id', 'identity', ['a-48'], src='related_work_external_ids')
for col in ['title', 'air_date', 'kind', 'relation']:
    c('watch_order_entries.' + col, 'copied', ['a-48'], src='origin (the minting writer)', note='wiki or AniList (halo) by origin; relation is AniList relation types')
c('watch_order_entries.standing', 'mixed', ['a-48', 'a-23'], kinds=['derived', 'researched', 'ruled'],
  note='filler by rule for recaps and originals, ruled or researched otherwise; null on 459; nothing says which')
c('watch_order_entries.display_label', 'ruled', ['a-57'], state='itself (null = not surfaced)')
for col in ['chapter', 'volume', 'chapters_adapted']:
    c('watch_order_entries.' + col, 'mixed', ['a-48'], kinds=['researched', 'ruled'], note='mirrors chapter_anchors but has no source column; writer not read')
c('watch_order_entries.note', 'note', [])
c('watch_order_entries.origin', 'provenance', ['a-48', 'a-22'], note='names the minting writer (halo 815, wiki 39), not the source of standing or chapter')
c('watch_order_entries.created_at', 'operational', [])

# ---- volume_boundaries
c('volume_boundaries.manga_anilist_id', 'identity', [])
c('volume_boundaries.volume', 'identity', [])
for col in ['chapter_start', 'chapter_end']:
    c('volume_boundaries.' + col, 'mixed', ['a-49', 'a-20'], kinds=['copied', 'researched'], told='source', src='source, source_page',
      by=[ANC + ' (reads)', 'scripts/ingest/lib/rulings/applied/batch-17.ts', 'batch-20-waves-1-8.ts'],
      note='wikipedia 3,012 / research 182; the wikipedia writer is outside lib (not read)')
c('volume_boundaries.source', 'provenance', ['a-49', 'a-20'])
c('volume_boundaries.source_page', 'provenance', ['a-49', 'a-21'], note='null on 41 rows')
c('volume_boundaries.created_at', 'operational', [])

# ---- ingest_fractionals
c('ingest_fractionals.series_id', 'identity', [])
c('ingest_fractionals.position', 'identity', [])
for col in ['title', 'air_date']:
    c('ingest_fractionals.' + col, 'mixed', ['a-25'], kinds=['copied', 'ruled'], told='source', src='source')
c('ingest_fractionals.note', 'note', ['a-50'])
c('ingest_fractionals.fetched_at', 'operational', [])
c('ingest_fractionals.source', 'provenance', ['a-25'], note="ruling 38, wikipedia 16; 'ruling' is not an outside source")
c('ingest_fractionals.disposition', 'state', ['a-50', 'a-25'], note='null (5) = unruled, in the ask-Sean queue')

# ---- identity registries
c('series_external_ids.series_id', 'identity', [])
c('series_external_ids.source', 'identity', [], note='names the outside system of the id (anilist, mal, afl, afg); a key part, not a value provenance')
c('series_external_ids.external_id', 'identity', [])
c('series_external_ids.created_at', 'operational', [])
c('related_work_external_ids.anilist_id', 'identity', ['a-54'])
c('related_work_external_ids.source', 'identity', ['a-54'])
c('related_work_external_ids.external_id', 'identity', ['a-54'])
c('related_work_external_ids.registered_by', 'provenance', ['a-54', 'a-26'], by=['scripts/ingest/lib/related-work-ids.ts'], note='halo 1,535, adoption 33; no check constraint')
c('related_work_external_ids.created_at', 'operational', [])
c('source_map.afl_slug', 'identity', [])
c('source_map.anilist_id', 'identity', [], src='match_method', conf='confidence, verified', by=['scripts/ingest/lib/match.ts'])
c('source_map.mal_id', 'identity', [], src='match_method', conf='confidence, verified', by=['scripts/ingest/lib/match.ts'])
c('source_map.afg_slug', 'identity', [], note='writer not read')
c('source_map.match_method', 'provenance', ['a-19', 'a-60'], by=['scripts/ingest/lib/match.ts'])
c('source_map.confidence', 'provenance', ['a-19', 'a-60'], by=['scripts/ingest/lib/match.ts'], note='a constant per method, the only numeric confidence column in the database')
c('source_map.verified', 'provenance', ['a-19', 'a-60'], by=['scripts/ingest/lib/match.ts'])
c('source_map.note', 'note', [])
c('source_map.disposition', 'state', ['a-59'], note='a ruled state: active 303, excluded 44, duplicate 16, merged 1')
c('source_map.created_at', 'operational', [])
c('source_map.updated_at', 'operational', [])

# ---- ops
c('ingest_flags.id', 'identity', [])
c('ingest_flags.run_id', 'identity', [])
c('ingest_flags.series_key', 'identity', [])
c('ingest_flags.source', 'provenance', ['a-8', 'a-27'], note='which writer raised the flag')
c('ingest_flags.kind', 'state', ['a-8'], note='the class of the uncommitted question')
c('ingest_flags.detail', 'copied', ['a-8'], note='jsonb evidence the writer would not commit to; source in ingest_flags.source')
c('ingest_flags.status', 'state', ['a-8', 'a-27'])
c('ingest_flags.created_at', 'operational', [])
c('ingest_flags.resolved_at', 'operational', [])
for col in ['id', 'source', 'started_at', 'finished_at', 'status', 'fetched', 'unchanged', 'changed', 'flagged']:
    c('ingest_runs.' + col, 'identity' if col == 'id' else 'operational', [])
c('ingest_runs.note', 'note', [])
c('series_ledger.id', 'identity', ['a-30'])
c('series_ledger.created_at', 'operational', ['a-30'])
c('series_ledger.deleted_at', 'state', ['a-30'], note='tombstone; null on all 375')
c('series_ledger.note', 'note', [])

# ---- staging
c('ingest_anilist_media.anilist_id', 'identity', [])
c('ingest_anilist_media.resolved_hash', 'state', ['a-29'], note='G58: content_hash != resolved_hash is resolve debt')
c('ingest_anilist_media.resolved_at', 'operational', ['a-29'], note='G58 refresh-queue order key; null on 1,053')
c('ingest_mangaupdates.manga_anilist_id', 'identity', [])
c('ingest_mangaupdates.mu_series_id', 'identity', [])
c('ingest_mangaupdates.mu_slug', 'identity', [])
c('ingest_mangaupdates.mangadex_uuid', 'identity', [], note='writer not read (the MU writer was refused to me by the privacy hook)')
c('ingest_wikipedia_chapters.page_title', 'identity', [])
c('ingest_wikipedia_chapters.manga_anilist_id', 'identity', [])
c('ingest_anilist_rankings.list', 'identity', [])
c('ingest_anilist_rankings.snapshot', 'identity', [])
c('ingest_anilist_rankings.anilist_id', 'identity', [])
c('ingest_anilist_rankings.rank', 'copied', [])
c('ingest_afg_pages.slug', 'identity', [])
c('ingest_afl_shows.slug', 'identity', [])

# ---- user
for t in ['manga_reader_sites', 'profiles', 'anime_progress']:
    for s in schema:
        if s['table'] == t:
            k = 'identity' if s['column'] in ('id', 'user_id', 'anime_id') else (
                'operational' if s['column'] in ('created_at', 'updated_at') else 'user')
            c(f"{t}.{s['column']}", k, [], note='a signed-in person\'s own data' if k == 'user' else None)

OPS = {'fetched_at', 'changed_at', 'content_hash', 'etag', 'last_modified', 'created_at', 'updated_at'}
RAW = {'raw', 'raw_html', 'raw_wikitext'}
out, missing = [], []
for s in schema:
    key = f"{s['table']}.{s['column']}"
    if key in C:
        d = C[key]
    elif s['column'] in OPS:
        d = dict(kind='operational', kinds=None, told_apart_by=None, source_in=None, state_in=None, confidence_in=None,
                 written_by=None, note=None, rows=['a-1'])
    elif s['column'] in RAW:
        d = dict(kind='copied', kinds=None, told_apart_by=None, source_in=STAGING_SRC.get(s['table']), state_in=None,
                 confidence_in=None, written_by=None, note='the raw payload as fetched (G51 staging is greedy)', rows=['a-1'])
    else:
        missing.append(key)
        d = dict(kind='unknown', kinds=None, told_apart_by=None, source_in=None, state_in=None, confidence_in=None,
                 written_by=None, note='not classified: read its migration and writer', rows=['a-1'])
    if s['table'] in STAGING_SRC and d['source_in'] is None and d['kind'] in ('copied',):
        d['source_in'] = STAGING_SRC[s['table']]
    out.append(dict(table=s['table'], column=s['column'], type=s['type'], **d))
stale = set(C) - {f"{s['table']}.{s['column']}" for s in schema}
with open(A + 'columns.jsonl', 'w') as f:
    for o in out:
        f.write(json.dumps(o, ensure_ascii=False) + '\n')
print('columns', len(out), 'unclassified', missing, 'entries not in schema', sorted(stale))
