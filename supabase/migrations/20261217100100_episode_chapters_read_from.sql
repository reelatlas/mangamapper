-- RM96 (my rulings of 2026-12-17, calls 76, 77 and 80 in docs/FINDINGS.md ▸ Tenth pass): where a researched fact was
-- read, as rows of its own: one row a source of one position's list of episode_chapters. It hangs from the POSITION
-- (series_id, episode or watch_position: the key replace_episode_chapters replaces by), not from a chapter row's id,
-- because a position's rows are replaced whole and the research names sources for a list, rarely for one chapter. The
-- name keeps "source" for the work an anime adapts (RM80 row 6). Its words are held to
-- scripts/ingest/lib/episode-chapters.ts by episode-chapters.test.ts: `tells` to READ_FROM_TELLS, `kind` to
-- EPISODE_CHAPTER_SOURCE_KINDS (the same const episode_chapters.source_kind is held to, thirteen words since
-- 20261217100000), `written_by` to EPISODE_CHAPTER_WRITERS. `site` names a record of the register of hosts
-- (scripts/ingest/lib/read-from/), with no foreign key and no check against it here. One row a source: the same source
-- twice on one position is refused by the two unique indexes below. Rows are written only by the two functions of
-- 20261217100200 and 20261217100300, through lib/episode-chapters-write.ts. This migration only adds the table: no
-- existing table, column, row or check changes. RLS, its policy and its grants are those of episode_chapters
-- (20261215100000; kit B9 to B11).

create table public.episode_chapters_read_from (
  id bigint generated always as identity primary key,
  series_id text not null references public.series (id) on delete cascade,
  episode integer,                  -- the position: an episode, in the series' continuous numbering
  watch_position numeric,           -- or a film or an OVA in place of an episode (watch_order_entries.position)
  chapter text,                     -- empty: the source stands for the whole list; set where the research ties it to one chapter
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
  constraint episode_chapters_read_from_words_check check ((chapter is null or chapter <> '') and (site is null or site <> '') and (url is null or url <> '')),
  constraint episode_chapters_read_from_tells_check check (tells in ('mapping', 'chapters', 'episode')),
  constraint episode_chapters_read_from_kind_check check (kind in ('anime_filler_list', 'anime_filler_guide', 'anilist', 'mangaupdates', 'wikipedia', 'a_fan_wiki', 'another_site', 'scan_reader', 'licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills')),
  constraint episode_chapters_read_from_written_by_check check (written_by in ('afg', 'manual', 'wiki', 'mu', 'afg-continua'))
);

-- The same source twice on one position is refused: a source is its chapter, what it tells, its kind, its site, its
-- page and whether the copy was an archive's. An empty chapter, site or page is one value here (the check above keeps
-- '' out, so it cannot stand for one). One index a kind of position, as episode_chapters has; each also serves the
-- one read, every source of a position.
create unique index episode_chapters_read_from_episode_key on public.episode_chapters_read_from
  (series_id, episode, coalesce(chapter, ''), tells, kind, coalesce(site, ''), coalesce(url, ''), archived) where episode is not null;
create unique index episode_chapters_read_from_watch_key on public.episode_chapters_read_from
  (series_id, watch_position, coalesce(chapter, ''), tells, kind, coalesce(site, ''), coalesce(url, ''), archived) where watch_position is not null;

-- As episode_chapters: RLS on, a public read, no write policy. The grants are said outright: a read for the browser
-- roles, every write refused to them, the service role (the scripts) writes.
alter table public.episode_chapters_read_from enable row level security;
create policy "public read episode_chapters_read_from" on public.episode_chapters_read_from for select using (true);
grant select on public.episode_chapters_read_from to anon, authenticated;
revoke insert, update, delete, truncate on public.episode_chapters_read_from from anon, authenticated;
grant all on public.episode_chapters_read_from to service_role;
