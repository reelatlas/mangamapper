-- RM78 step 3 (my go, call 13 of 2026-12-16; docs/restructure/2026-12-16-rm78-step3/RECORD.md, decision 3): a
-- position's rows of episode_chapters written whole, or replaced whole, by this one function, so a list is never
-- half-written. A function body is one transaction (the REST layer has none): every list of one call lands, or none
-- does. Each list names its position, its rows, and `replaces`: the ids of the stored rows its caller planned against
-- (an empty array for a position that held none). For each list, in the order given: the position's rows are
-- deleted, and when the ids deleted are not exactly the ids given (a row written or removed since the caller read
-- the table, even one of equal count) the whole call is refused; then the new rows are inserted with seq 1, 2, 3 in
-- the order given. It answers, list by list, the rows deleted and inserted. Every list is read for its shape before
-- any is written (a malformed position is refused by name), and any failure inside a list (a table check, the ids)
-- is raised again naming the list. An empty list of rows is refused: this writer never empties a position. The
-- table's own checks stay the judge of a row; P8 (a derivation writer never replaces a research writer's rows) is
-- held by the one caller, scripts/ingest/lib/episode-chapters-write.ts, where the rule lives (P2), and the id guard
-- keeps it held when a research write lands between that caller's read and its call. It runs with the caller's
-- rights (security invoker), and only the service role (the ingest scripts) may call it. This migration only adds the
-- function: no table, column, row, check or grant on a table changes. The gate never executes it: its cases run by
-- hand against a throwaway local Postgres, supabase/tests/replace-episode-chapters.sh.
create or replace function public.replace_episode_chapters(lists jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  l jsonb;
  at integer;
  s text;
  e integer;
  w numeric;
  pos text;
  want bigint[];
  gone bigint[];
  made integer;
  m text;
  d text;
  st text;
  answer jsonb := '[]'::jsonb;
begin
  if lists is null or jsonb_typeof(lists) <> 'array' then
    raise exception 'replace_episode_chapters: lists must be a json array, got %', coalesce(jsonb_typeof(lists), 'null');
  end if;
  if jsonb_array_length(lists) = 0 then
    raise exception 'replace_episode_chapters: an empty batch is refused';
  end if;

  -- every list's shape, before any list is written or any value is cast
  for l, at in select x.value, x.n::integer from jsonb_array_elements(lists) with ordinality as x(value, n) order by x.n loop
    if jsonb_typeof(l) <> 'object' then
      raise exception 'replace_episode_chapters: list % is not a json object', at;
    end if;
    if jsonb_typeof(l->'series_id') is distinct from 'string' then
      raise exception 'replace_episode_chapters: list % has no series_id string', at;
    end if;
    if (case coalesce(jsonb_typeof(l->'episode'), 'null') when 'null' then false when 'number' then (l->>'episode')::numeric <> trunc((l->>'episode')::numeric) else true end) then
      raise exception 'replace_episode_chapters: list % (%): episode % is not a whole number', at, l->>'series_id', l->'episode';
    end if;
    if coalesce(jsonb_typeof(l->'watch_position'), 'null') not in ('null', 'number') then
      raise exception 'replace_episode_chapters: list % (%): watch_position % is not a number', at, l->>'series_id', l->'watch_position';
    end if;
    if (coalesce(jsonb_typeof(l->'episode'), 'null') = 'null') = (coalesce(jsonb_typeof(l->'watch_position'), 'null') = 'null') then
      raise exception 'replace_episode_chapters: list % (%) sets both or neither of episode and watch_position', at, l->>'series_id';
    end if;
    if jsonb_typeof(l->'rows') is distinct from 'array' or jsonb_array_length(l->'rows') = 0 then
      raise exception 'replace_episode_chapters: list % (%) has no rows; an empty list is refused, this writer never empties a position', at, l->>'series_id';
    end if;
    if jsonb_typeof(l->'replaces') is distinct from 'array' or exists (
      select 1 from jsonb_array_elements(l->'replaces') v
      where case jsonb_typeof(v) when 'number' then v::text::numeric <> trunc(v::text::numeric) else true end
    ) then
      raise exception 'replace_episode_chapters: list % (%) does not give the ids of the stored rows it replaces as an array of whole numbers', at, l->>'series_id';
    end if;
  end loop;

  -- a position given twice in one call would delete the rows its first list wrote
  if exists (
    select 1 from jsonb_array_elements(lists) x
    group by x->>'series_id', (x->>'episode')::numeric, (x->>'watch_position')::numeric
    having count(*) > 1
  ) then
    raise exception 'replace_episode_chapters: a position is given twice in one call, refused';
  end if;

  for l, at in select x.value, x.n::integer from jsonb_array_elements(lists) with ordinality as x(value, n) order by x.n loop
    s := l->>'series_id';
    pos := coalesce('episode ' || (l->>'episode'), 'watch position ' || (l->>'watch_position'));
    begin
      e := (l->>'episode')::integer;
      w := (l->>'watch_position')::numeric;
      -- a row names only its own columns: the position and seq come from its list, never from the row
      if exists (select 1 from jsonb_array_elements(l->'rows') r where jsonb_typeof(r) <> 'object') or exists (
        select 1 from jsonb_array_elements(l->'rows') r, jsonb_object_keys(r) k
        where k not in ('work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict')
      ) then
        raise exception 'a row is not an object of the table''s own columns';
      end if;
      select coalesce(array_agg(v::text::bigint order by v::text::bigint), '{}') into want from jsonb_array_elements(l->'replaces') v;

      if e is not null then
        with deleted as (delete from public.episode_chapters c where c.series_id = s and c.episode = e returning c.id)
        select coalesce(array_agg(deleted.id order by deleted.id), '{}') into gone from deleted;
      else
        with deleted as (delete from public.episode_chapters c where c.series_id = s and c.watch_position = w returning c.id)
        select coalesce(array_agg(deleted.id order by deleted.id), '{}') into gone from deleted;
      end if;
      if gone <> want then
        raise exception 'the rows stored were ids %, the caller planned against ids %: a row was written or removed since its read; refused, nothing of this call is written', gone, want;
      end if;

      insert into public.episode_chapters (series_id, episode, watch_position, seq, work, volume, chapter, extent, pages_from, pages_to, reshown, first_episode, note, written_by, source_kind, certainty, verdict)
        select s, e, w, x.n::integer, r.work, r.volume, r.chapter, r.extent, r.pages_from, r.pages_to, r.reshown, r.first_episode, r.note, r.written_by, r.source_kind, r.certainty, r.verdict
        from jsonb_array_elements(l->'rows') with ordinality as x(value, n)
        cross join lateral jsonb_populate_record(null::public.episode_chapters, x.value) as r
        order by x.n;
      get diagnostics made = row_count;
    exception when others then
      -- raised again naming the list, its original words, detail and code kept; the whole call is rolled back
      get stacked diagnostics m = message_text, d = pg_exception_detail, st = returned_sqlstate;
      raise exception 'replace_episode_chapters: list % (% %): %', at, s, pos, m using errcode = st, detail = coalesce(d, '');
    end;

    answer := answer || jsonb_build_array(jsonb_build_object('series_id', s, 'episode', e, 'watch_position', w, 'deleted', cardinality(gone), 'inserted', made));
  end loop;
  return answer;
end;
$$;

revoke all on function public.replace_episode_chapters(jsonb) from public, anon, authenticated;
grant execute on function public.replace_episode_chapters(jsonb) to service_role;
comment on function public.replace_episode_chapters(jsonb) is 'RM78 step 3: a position''s episode_chapters rows replaced whole in one transaction, held to the ids of the rows the caller read (lib/episode-chapters-write.ts)';
