-- RM78 step 3 (my go, call 13 of 2026-12-16; docs/restructure/2026-12-16-rm78-step3/RECORD.md, decision 3): a
-- position's rows of episode_chapters written whole, or replaced whole, by this one function, so a list is never
-- half-written. A function body is one transaction (the REST layer has none): every list of one call lands, or none
-- does. For each list, in the order given: its position's rows are deleted, the count deleted is held to the count
-- the caller read (`replaces`: a row written between the caller's read and this call refuses the whole call), and the
-- new rows are inserted with seq 1, 2, 3 in the order given. It answers, list by list, the rows deleted and inserted.
-- An empty list of rows is refused: this writer never empties a position. The table's own checks stay the judge of
-- a row; P8 (a derivation writer never replaces a research writer's rows) is held by the one caller,
-- scripts/ingest/lib/episode-chapters-write.ts, where the rule lives (P2). It runs with the caller's rights (security
-- invoker), and only the service role (the ingest scripts) may call it. This migration only adds the function: no
-- table, column, row, check or grant on a table changes.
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
  want integer;
  gone integer;
  made integer;
  answer jsonb := '[]'::jsonb;
begin
  if lists is null or jsonb_typeof(lists) <> 'array' then
    raise exception 'replace_episode_chapters: lists must be a json array, got %', coalesce(jsonb_typeof(lists), 'null');
  end if;
  if jsonb_array_length(lists) = 0 then
    raise exception 'replace_episode_chapters: an empty batch is refused';
  end if;
  if exists (select 1 from jsonb_array_elements(lists) x where jsonb_typeof(x) <> 'object') then
    raise exception 'replace_episode_chapters: every list is a json object';
  end if;
  -- a position given twice in one call would delete the rows its first list wrote
  if exists (
    select 1 from jsonb_array_elements(lists) x
    group by x->>'series_id', (x->>'episode')::integer, (x->>'watch_position')::numeric
    having count(*) > 1
  ) then
    raise exception 'replace_episode_chapters: a position is given twice in one call, refused';
  end if;

  for l, at in select x.value, x.n::integer from jsonb_array_elements(lists) with ordinality as x(value, n) order by x.n loop
    s := l->>'series_id';
    e := (l->>'episode')::integer;
    w := (l->>'watch_position')::numeric;
    if s is null then
      raise exception 'replace_episode_chapters: list % has no series_id', at;
    end if;
    if (e is null) = (w is null) then
      raise exception 'replace_episode_chapters: list % (%) sets both or neither of episode and watch_position', at, s;
    end if;
    if jsonb_typeof(l->'rows') is distinct from 'array' or jsonb_array_length(l->'rows') = 0 then
      raise exception 'replace_episode_chapters: list % (% %) has no rows; an empty list is refused, this writer never empties a position', at, s, coalesce(e::text, 'at ' || w::text);
    end if;
    if jsonb_typeof(l->'replaces') is distinct from 'number' then
      raise exception 'replace_episode_chapters: list % (% %) does not say how many stored rows it replaces', at, s, coalesce(e::text, 'at ' || w::text);
    end if;
    want := (l->>'replaces')::integer;
    -- a row names only its own columns: the position and seq come from its list, never from the row
    if exists (select 1 from jsonb_array_elements(l->'rows') r where jsonb_typeof(r) <> 'object') or exists (
      select 1 from jsonb_array_elements(l->'rows') r, jsonb_object_keys(r) k
      where k not in ('work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict')
    ) then
      raise exception 'replace_episode_chapters: list % (% %) holds a row that is not an object of the table''s own columns', at, s, coalesce(e::text, 'at ' || w::text);
    end if;

    if e is not null then
      delete from public.episode_chapters c where c.series_id = s and c.episode = e;
    else
      delete from public.episode_chapters c where c.series_id = s and c.watch_position = w;
    end if;
    get diagnostics gone = row_count;
    if gone <> want then
      raise exception 'replace_episode_chapters: list % (% %): % rows were stored, the caller read %; refused, nothing of this call is written', at, s, coalesce(e::text, 'at ' || w::text), gone, want;
    end if;

    insert into public.episode_chapters (series_id, episode, watch_position, seq, work, volume, chapter, extent, pages_from, pages_to, reshown, first_episode, note, written_by, source_kind, certainty, verdict)
      select s, e, w, x.n::integer, r.work, r.volume, r.chapter, r.extent, r.pages_from, r.pages_to, r.reshown, r.first_episode, r.note, r.written_by, r.source_kind, r.certainty, r.verdict
      from jsonb_array_elements(l->'rows') with ordinality as x(value, n)
      cross join lateral jsonb_populate_record(null::public.episode_chapters, x.value) as r
      order by x.n;
    get diagnostics made = row_count;

    answer := answer || jsonb_build_array(jsonb_build_object('series_id', s, 'episode', e, 'watch_position', w, 'deleted', gone, 'inserted', made));
  end loop;
  return answer;
end;
$$;

revoke all on function public.replace_episode_chapters(jsonb) from public, anon, authenticated;
grant execute on function public.replace_episode_chapters(jsonb) to service_role;
comment on function public.replace_episode_chapters(jsonb) is 'RM78 step 3: a position''s episode_chapters rows replaced whole in one transaction, held to the count the caller read (lib/episode-chapters-write.ts)';
