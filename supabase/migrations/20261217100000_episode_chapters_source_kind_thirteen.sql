-- RM96 (my rulings of 2026-12-17, calls 76, 77 and 80 in docs/FINDINGS.md ▸ Tenth pass): five new words for where a
-- researched fact was read, beside the eight the table allows: `licensor` (the maker's, a broadcaster's, a
-- publisher's or a streaming service's own page), `episode_writeup` (a review or a recap of an episode),
-- `subtitle_track` (a timed subtitle track), `my_viewing` (my own viewing of the episode) and `stills` (stills of a
-- named window of an episode). An archive's copy is not a kind: it is a yes or no beside the kind, on the read-from
-- rows (20261217100100). The check is the vocabulary const EPISODE_CHAPTER_SOURCE_KINDS of
-- scripts/ingest/lib/episode-chapters.ts, value for value (held by episode-chapters.test.ts), and the read-from table's
-- own `kind` check is held to the same const. Why a migration of its own: one change, one file (kit B8). It only widens
-- the check: every word allowed before is allowed after, in the same order, and no row changes. `source_kind` stays the
-- derivation writers' one word; a researched row's kinds are its read-from rows (the same rulings), never this column.
alter table public.episode_chapters
  drop constraint episode_chapters_source_kind_check,
  add constraint episode_chapters_source_kind_check check (source_kind in ('anime_filler_list', 'anime_filler_guide', 'anilist', 'mangaupdates', 'wikipedia', 'a_fan_wiki', 'another_site', 'scan_reader', 'licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills'));
