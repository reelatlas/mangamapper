-- RM78 step 1 (my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md, the six calls answered with the
-- recommendation each time): an episode's chapters as rows, one row a chapter an episode (or a film, an OVA) touches.
-- This migration only adds the table: no existing table, column, row or check changes, and nothing reads it yet
-- (step 4). Its words are held to scripts/ingest/lib/episode-chapters.ts, value for value, by
-- episode-chapters.test.ts: the extents are the labels page's words (DESIGN §2, calls 1 and 2), `written_by` the
-- words chapter_anchors_source_check allows (20260825000000), `source_kind` the labels registry's Source values with
-- scan_reader added, `certainty` its Certainty values. Rows are written by scripts/ingest/convert-episode-chapters.ts
-- (step 2, the plain entries) after its dry run is read.

create table public.episode_chapters (
  id bigint generated always as identity primary key,
  series_id text not null references public.series (id) on delete cascade,
  episode integer,                  -- the episode, in the series' continuous numbering
  watch_position numeric,           -- a film or an OVA in place of an episode (watch_order_entries.position)
  seq integer not null,             -- its place in the episode's own list: 1, 2, 3 ...
  work text,                        -- empty: the series' own source; else the other work's name
  volume integer,                   -- only where the source is numbered by volume
  chapter numeric,                  -- numeric: chapter 10.5 exists; empty on a row a volume names whole (a light novel's)
  extent text not null,             -- how much of the chapter this episode adapts
  pages_from integer,               -- its pages, where a source gives them
  pages_to integer,
  reshown boolean not null default false,  -- shown before, and shown again here (call 3)
  first_episode integer,            -- the episode that first adapted it, when re-shown
  note text,                        -- the words that are not structure
  written_by text not null,         -- who owns the row (P8): the cron rewrites only its own
  source_kind text,                 -- where the fact was read; null where that is not stored
  certainty text not null,          -- how sure
  verdict text,                     -- the research file or ruling behind it
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint episode_chapters_position_check check ((episode is null) <> (watch_position is null)),
  constraint episode_chapters_seq_check check (seq >= 1),
  constraint episode_chapters_unit_check check (chapter is not null or volume is not null),
  constraint episode_chapters_work_check check (work is null or work <> ''),
  constraint episode_chapters_extent_check check (extent in ('whole', 'shortened', 'partially_adapted', 'few_pages', 'moved_scene')),
  constraint episode_chapters_written_by_check check (written_by in ('afg', 'manual', 'wiki', 'mu', 'afg-continua')),
  constraint episode_chapters_source_kind_check check (source_kind in ('anime_filler_list', 'anime_filler_guide', 'anilist', 'mangaupdates', 'wikipedia', 'a_fan_wiki', 'another_site', 'scan_reader')),
  constraint episode_chapters_certainty_check check (certainty in ('derived', 'worked_out', 'researched', 'ruled')),
  constraint episode_chapters_first_episode_check check (first_episode is null or reshown),
  constraint episode_chapters_pages_check check (pages_from is null or pages_to is null or pages_from <= pages_to)
);

-- The key: one row a place in a position's list. Exactly one of episode and watch_position is set, so the key is two
-- partial unique indexes, one a kind of position. The episode's index is also the first read DESIGN §2 names: all
-- rows of an episode, in order.
create unique index episode_chapters_episode_seq_key on public.episode_chapters (series_id, episode, seq) where episode is not null;
create unique index episode_chapters_watch_seq_key on public.episode_chapters (series_id, watch_position, seq) where watch_position is not null;
-- The second read: which episodes touch chapter N of this series.
create index episode_chapters_chapter_idx on public.episode_chapters (series_id, chapter);

-- As chapter_anchors: RLS on, a public read, no write policy. The grants are said outright: a read for the browser
-- roles, every write refused to them, the service role (the scripts and the crons) writes.
alter table public.episode_chapters enable row level security;
create policy "public read episode_chapters" on public.episode_chapters for select using (true);
grant select on public.episode_chapters to anon, authenticated;
revoke insert, update, delete, truncate on public.episode_chapters from anon, authenticated;
grant all on public.episode_chapters to service_role;
