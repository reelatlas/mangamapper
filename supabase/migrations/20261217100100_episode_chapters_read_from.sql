-- RM96 (my rulings of 2026-12-17, calls 76, 77 and 80 in docs/FINDINGS.md ▸ Tenth pass): where a researched fact was
-- read, as rows of its own: one row a source of one position's list of episode_chapters. It hangs from the POSITION
-- (series_id, episode or watch_position: the key replace_episode_chapters replaces by), not from a chapter row's id,
-- because a position's rows are replaced whole and the research names sources for a list, rarely for one chapter. The
-- name keeps "source" for the work an anime adapts (RM80 row 6). Its words are held to
-- scripts/ingest/lib/episode-chapters.ts by episode-chapters.test.ts: `tells` to READ_FROM_TELLS, `kind` to
-- EPISODE_CHAPTER_SOURCE_KINDS (the same const episode_chapters.source_kind is held to, thirteen words since
-- 20261217100000), `written_by` to EPISODE_CHAPTER_WRITERS. `site` names a record of the register of hosts
-- (scripts/ingest/lib/read-from/), with no foreign key and no check against it here. One row a source, and a source is
-- one PAGE: the same page twice on one position (or, with no page, the same words twice) is refused by the unique
-- indexes below. `chapter` is a chapter of the position's own rows, in their own type (numeric), and a source's writer
-- is the rows' writer (P8): both are held by the two functions, which can see the rows; the table cannot. Rows are written only by the two functions of
-- 20261217100200 and 20261217100300, through lib/episode-chapters-write.ts. This migration only adds the table: no
-- existing table, column, row or check changes. RLS, its policy and its grants are those of episode_chapters
-- (20261215100000; kit B9 to B11).

create table public.episode_chapters_read_from (
  id bigint generated always as identity primary key,
  series_id text not null references public.series (id) on delete cascade,
  episode integer,                  -- the position: an episode, in the series' continuous numbering
  watch_position numeric,           -- or a film or an OVA in place of an episode (watch_order_entries.position)
  chapter numeric,                  -- empty: the source stands for the whole list; else a chapter of the position's rows
  tells text not null,              -- what the source tells: the link itself, what the pages hold, or what the episode shows
  kind text not null,               -- the kind of source (the labels question Read from)
  site text,                        -- the record of the host in the register (lib/read-from/), where it has one
  url text,                         -- the page read, where there is one
  archived boolean not null default false,  -- read from an archive's copy of the page, not the live page
  read_on date,                     -- the day it was read
  lineage text,                     -- the research's own words for the source
  verdict text,                     -- the repo path of the file that says so
  written_by text not null,         -- who wrote the row (P8)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint episode_chapters_read_from_position_check check ((episode is null) <> (watch_position is null)),
  constraint episode_chapters_read_from_chapter_check check (chapter is null or chapter <> 'NaN'),
  constraint episode_chapters_read_from_words_check check ((site is null or site ~ '\S') and (url is null or url ~ '\S') and (lineage is null or lineage ~ '\S') and (verdict is null or verdict ~ '\S')),
  constraint episode_chapters_read_from_verdict_check check (verdict is null or (verdict !~ '^(/|~|[A-Za-z][A-Za-z0-9+.-]*:)' and verdict !~ '(^|/)\.\.(/|$)' and strpos(verdict, chr(92)) = 0)),
  constraint episode_chapters_read_from_tells_check check (tells in ('mapping', 'chapters', 'episode')),
  constraint episode_chapters_read_from_kind_check check (kind in ('anime_filler_list', 'anime_filler_guide', 'anilist', 'mangaupdates', 'wikipedia', 'a_fan_wiki', 'another_site', 'scan_reader', 'licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills')),
  constraint episode_chapters_read_from_written_by_check check (written_by in ('afg', 'manual', 'wiki', 'mu', 'afg-continua'))
);

-- The same source twice on one position is refused, and a source is one page (2026-12-17, the blind read's fix 2: a
-- verdict cites one page many times, and stills, a track or a viewing with no page differ only in their words). Where
-- `url` is set: one row a (chapter, tells, kind, site, url, archived). Where it is not: one row a (chapter, tells,
-- kind, site, archived, lineage). An empty chapter, site or lineage is one value here: NaN stands for no chapter (the
-- chapter check keeps a real NaN out) and '' for no site or words (the words check keeps '' out). One pair of
-- indexes a kind of position, as episode_chapters has; each also serves the one read, every source of a position.
create unique index episode_chapters_read_from_episode_page_key on public.episode_chapters_read_from
  (series_id, episode, coalesce(chapter, 'NaN'), tells, kind, coalesce(site, ''), url, archived) where episode is not null and url is not null;
create unique index episode_chapters_read_from_episode_words_key on public.episode_chapters_read_from
  (series_id, episode, coalesce(chapter, 'NaN'), tells, kind, coalesce(site, ''), archived, coalesce(lineage, '')) where episode is not null and url is null;
create unique index episode_chapters_read_from_watch_page_key on public.episode_chapters_read_from
  (series_id, watch_position, coalesce(chapter, 'NaN'), tells, kind, coalesce(site, ''), url, archived) where watch_position is not null and url is not null;
create unique index episode_chapters_read_from_watch_words_key on public.episode_chapters_read_from
  (series_id, watch_position, coalesce(chapter, 'NaN'), tells, kind, coalesce(site, ''), archived, coalesce(lineage, '')) where watch_position is not null and url is null;

-- As episode_chapters: RLS on, a public read, no write policy. The grants are said outright: a read for the browser
-- roles, every write refused to them, the service role (the scripts) writes.
alter table public.episode_chapters_read_from enable row level security;
create policy "public read episode_chapters_read_from" on public.episode_chapters_read_from for select using (true);
grant select on public.episode_chapters_read_from to anon, authenticated;
revoke insert, update, delete, truncate on public.episode_chapters_read_from from anon, authenticated;
grant all on public.episode_chapters_read_from to service_role;
