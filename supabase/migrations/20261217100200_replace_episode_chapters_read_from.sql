-- RM96 (my rulings of 2026-12-17, calls 76, 77 and 80 in docs/FINDINGS.md ▸ Tenth pass): a position's read-from rows
-- (episode_chapters_read_from, 20261217100100) replaced whole, ALONE, for a back-fill that must not touch the
-- position's chapter rows. A list written with its chapter rows takes its read-from rows in the same call instead
-- (replace_episode_chapters, 20261217100300). One position a call: its read-from rows are deleted and `rows` inserted
-- in the order given, in one transaction (a function body is one), and it answers the position with the rows deleted
-- and inserted. Refused, nothing written: a position that sets both or neither of episode and watch_position; `rows`
-- not a json array of at least one source (this writer never empties a position's sources); a row that is not an
-- object, or names a key outside the table's own columns but the position's (series_id, episode, watch_position) and
-- the table's own key and times; a position that holds no row of episode_chapters (a source is a source of a list).
-- The table's own checks judge each value (a word outside its vocabulary, a date that is no date, the same source
-- twice), and any failure is raised again naming the position, its words, detail and code kept. The rules that are
-- not the table's (P2) live in scripts/ingest/lib/episode-chapters-write.ts (readFromFaults, planReadFromWrite,
-- applyReadFromPlan), the one caller. It runs with the caller's rights (security invoker), and only the service role
-- may call it. This migration only adds the function: no table, column, row, check or grant on a table changes. The
-- gate never executes it: its cases run by hand against a throwaway local Postgres,
-- supabase/tests/replace-episode-chapters.sh.
create or replace function public.replace_episode_chapters_read_from(series text, episode integer, watch_position numeric, rows jsonb)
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
  pos text;
  gone integer;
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
  -- a row names only its own columns: the position comes from the call, never from the row
  if exists (select 1 from jsonb_array_elements(given) r where jsonb_typeof(r) <> 'object') or exists (
    select 1 from jsonb_array_elements(given) r, jsonb_object_keys(r) f
    where f not in ('chapter', 'tells', 'kind', 'site', 'url', 'archived', 'read_on', 'lineage', 'verdict', 'written_by')
  ) then
    raise exception 'replace_episode_chapters_read_from (%): a row is not an object of the table''s own columns but its position', pos;
  end if;
  if e is not null then
    if not exists (select 1 from public.episode_chapters c where c.series_id = s and c.episode = e) then
      raise exception 'replace_episode_chapters_read_from (%): the position holds no row of episode_chapters; a source is a source of a list', pos;
    end if;
  elsif not exists (select 1 from public.episode_chapters c where c.series_id = s and c.watch_position = w) then
    raise exception 'replace_episode_chapters_read_from (%): the position holds no row of episode_chapters; a source is a source of a list', pos;
  end if;

  begin
    if e is not null then
      delete from public.episode_chapters_read_from x where x.series_id = s and x.episode = e;
    else
      delete from public.episode_chapters_read_from x where x.series_id = s and x.watch_position = w;
    end if;
    get diagnostics gone = row_count;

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

  return jsonb_build_object('series_id', s, 'episode', e, 'watch_position', w, 'deleted', gone, 'inserted', made);
end;
$$;

revoke all on function public.replace_episode_chapters_read_from(text, integer, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.replace_episode_chapters_read_from(text, integer, numeric, jsonb) to service_role;
comment on function public.replace_episode_chapters_read_from(text, integer, numeric, jsonb) is 'RM96: a position''s episode_chapters_read_from rows replaced whole, alone, in one transaction (lib/episode-chapters-write.ts)';
