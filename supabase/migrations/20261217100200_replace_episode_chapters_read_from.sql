-- RM96 (my rulings of 2026-12-17, calls 76, 77 and 80 in docs/FINDINGS.md ▸ Tenth pass): a position's read-from rows
-- (episode_chapters_read_from, 20261217100100) replaced whole, ALONE, for a back-fill that must not touch the
-- position's chapter rows. A list written with its chapter rows takes its read-from rows in the same call instead
-- (replace_episode_chapters, 20261217100300). One position a call, in one transaction (a function body is one): it
-- answers the position with the sources deleted and inserted. It is held to what its caller planned against, as
-- replace_episode_chapters holds a list to `replaces`: `chapter_rows`, the ids of the position's episode_chapters rows
-- the plan read (read here and locked until the call ends, so a list rewritten since cannot take sources read for
-- another), and `replaces`, the ids of the stored sources it replaces (the ids deleted must be exactly these).
-- Refused, nothing written: a position that sets both or neither of episode and watch_position; `rows` not a json
-- array of at least one source (this writer never empties a position's sources); `chapter_rows` or `replaces` not an
-- array of whole numbers; a row that is not an object, or names a key outside the table's own columns but the
-- position's, its key and its times; a position that holds no row of episode_chapters (a source is a source of a
-- list); rows or sources stored otherwise than planned; a source whose `archived` is not true or false, whose
-- `chapter` is not a number or not a chapter of the position's rows, or whose writer is not the rows' writer (P8). The
-- table's own checks judge the rest (a word outside its vocabulary, a date that is no date, empty words, a verdict
-- outside the repo, the same page twice), and any failure is raised again naming the position, its words, detail and
-- code kept. The same rules, before anything is read, live in scripts/ingest/lib/episode-chapters-write.ts
-- (readFromFaults, sourceFaultsAgainstRows, planReadFromWrite, applyReadFromPlan), the one caller (P2). It runs with
-- the caller's rights (security invoker), and only the service role may call it. This migration only adds the
-- function: no table, column, row, check or grant on a table changes. The gate never executes it: its cases run by
-- hand against a throwaway local Postgres, supabase/tests/replace-episode-chapters.sh.
-- It was never deployed in another signature: the four-argument form of this branch's first commit was applied nowhere.
create or replace function public.replace_episode_chapters_read_from(series text, episode integer, watch_position numeric, rows jsonb, chapter_rows jsonb, replaces jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  s text := series;
  e integer := episode;
  w numeric := watch_position;
  given jsonb := rows;
  held_rows jsonb := chapter_rows;
  held_sources jsonb := replaces;
  pos text;
  want_rows bigint[];
  have_rows bigint[];
  want bigint[];
  gone bigint[];
  made integer;
  m text;
  d text;
  st text;
begin
  if s is null then
    raise exception 'replace_episode_chapters_read_from: no series';
  end if;
  if (e is null) = (w is null) then
    raise exception 'replace_episode_chapters_read_from (%): sets both or neither of episode and watch_position', s;
  end if;
  pos := s || ' ' || coalesce('episode ' || e, 'watch position ' || w);
  if given is null or jsonb_typeof(given) <> 'array' or jsonb_array_length(given) = 0 then
    raise exception 'replace_episode_chapters_read_from (%): rows must be a json array of at least one source; this writer never empties a position''s sources', pos;
  end if;
  if jsonb_typeof(held_rows) is distinct from 'array' or exists (
    select 1 from jsonb_array_elements(held_rows) v where case jsonb_typeof(v) when 'number' then v::text::numeric <> trunc(v::text::numeric) else true end
  ) then
    raise exception 'replace_episode_chapters_read_from (%): chapter_rows does not give the ids of the position''s rows the caller planned against as an array of whole numbers', pos;
  end if;
  if jsonb_typeof(held_sources) is distinct from 'array' or exists (
    select 1 from jsonb_array_elements(held_sources) v where case jsonb_typeof(v) when 'number' then v::text::numeric <> trunc(v::text::numeric) else true end
  ) then
    raise exception 'replace_episode_chapters_read_from (%): replaces does not give the ids of the stored sources it replaces as an array of whole numbers', pos;
  end if;
  -- a row names only its own columns: the position comes from the call, never from the row
  if exists (select 1 from jsonb_array_elements(given) r where jsonb_typeof(r) <> 'object') or exists (
    select 1 from jsonb_array_elements(given) r, jsonb_object_keys(r) f
    where f not in ('chapter', 'tells', 'kind', 'site', 'url', 'archived', 'read_on', 'lineage', 'verdict', 'written_by')
  ) then
    raise exception 'replace_episode_chapters_read_from (%): a row is not an object of the table''s own columns but its position', pos;
  end if;

  begin
    -- the position's rows, read and locked until the call ends: what the plan read, or the call refuses
    select coalesce(array_agg(x.id order by x.id), '{}') into have_rows from (
      select c.id from public.episode_chapters c
      where c.series_id = s and c.episode is not distinct from e and c.watch_position is not distinct from w
      for share
    ) x;
    if cardinality(have_rows) = 0 then
      raise exception 'the position holds no row of episode_chapters; a source is a source of a list';
    end if;
    select coalesce(array_agg(v::text::bigint order by v::text::bigint), '{}') into want_rows from jsonb_array_elements(held_rows) v;
    if have_rows <> want_rows then
      raise exception 'the rows stored were ids %, the caller planned against ids %: the list was rewritten since its read; refused, nothing written', have_rows, want_rows;
    end if;
    -- each source of the rows it stands on: true or false for archived, a chapter of the rows, the rows' writer (P8)
    if exists (select 1 from jsonb_array_elements(given) r where jsonb_typeof(r->'archived') is distinct from 'boolean') then
      raise exception 'a source''s archived is not true or false';
    end if;
    if exists (select 1 from jsonb_array_elements(given) r where coalesce(jsonb_typeof(r->'chapter'), 'null') not in ('null', 'number')) then
      raise exception 'a source''s chapter is not a number';
    end if;
    if exists (
      select 1 from jsonb_array_elements(given) r
      where jsonb_typeof(r->'chapter') = 'number' and not exists (
        select 1 from public.episode_chapters c
        where c.series_id = s and c.episode is not distinct from e and c.watch_position is not distinct from w and c.chapter = (r->>'chapter')::numeric
      )
    ) then
      raise exception 'a source''s chapter is not a chapter of the position''s rows';
    end if;
    if exists (
      select 1 from jsonb_array_elements(given) r, public.episode_chapters c
      where c.series_id = s and c.episode is not distinct from e and c.watch_position is not distinct from w and c.written_by is distinct from r->>'written_by'
    ) then
      raise exception 'a source''s writer is not the writer of the position''s rows (P8)';
    end if;

    if e is not null then
      with deleted as (delete from public.episode_chapters_read_from x where x.series_id = s and x.episode = e returning x.id)
      select coalesce(array_agg(deleted.id order by deleted.id), '{}') into gone from deleted;
    else
      with deleted as (delete from public.episode_chapters_read_from x where x.series_id = s and x.watch_position = w returning x.id)
      select coalesce(array_agg(deleted.id order by deleted.id), '{}') into gone from deleted;
    end if;
    select coalesce(array_agg(v::text::bigint order by v::text::bigint), '{}') into want from jsonb_array_elements(held_sources) v;
    if gone <> want then
      raise exception 'the sources stored were ids %, the caller planned against ids %: a source was written or removed since its read; refused, nothing written', gone, want;
    end if;

    insert into public.episode_chapters_read_from (series_id, episode, watch_position, chapter, tells, kind, site, url, archived, read_on, lineage, verdict, written_by)
      select s, e, w, r.chapter, r.tells, r.kind, r.site, r.url, r.archived, r.read_on, r.lineage, r.verdict, r.written_by
      from jsonb_array_elements(given) with ordinality as x(value, n)
      cross join lateral jsonb_populate_record(null::public.episode_chapters_read_from, x.value) as r
      order by x.n;
    get diagnostics made = row_count;
  exception when others then
    -- raised again naming the position, its original words, detail and code kept; the whole call is rolled back
    get stacked diagnostics m = message_text, d = pg_exception_detail, st = returned_sqlstate;
    raise exception 'replace_episode_chapters_read_from (%): %', pos, m using errcode = st, detail = coalesce(d, '');
  end;

  return jsonb_build_object('series_id', s, 'episode', e, 'watch_position', w, 'deleted', cardinality(gone), 'inserted', made);
end;
$$;

revoke all on function public.replace_episode_chapters_read_from(text, integer, numeric, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.replace_episode_chapters_read_from(text, integer, numeric, jsonb, jsonb, jsonb) to service_role;
comment on function public.replace_episode_chapters_read_from(text, integer, numeric, jsonb, jsonb, jsonb) is 'RM96: a position''s episode_chapters_read_from rows replaced whole, alone, in one transaction, held to the rows and sources its caller read (lib/episode-chapters-write.ts)';
