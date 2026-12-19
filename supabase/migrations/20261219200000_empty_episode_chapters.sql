-- RM99 (my call 97, 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass): empty_episode_chapters, a position's episode_chapters
-- rows and its episode_chapters_read_from rows removed in one transaction, where a ruling says the position adapts no
-- chapter (ouran-high-school-host-club episode 26 the first: filler, its stored 34 to 36 episodes 22 and 23's). The
-- writer of lists never empties a position, and that refusal stands (20261217100300, 20261217100400); this is a second,
-- narrow path beside it, written by lib/episode-chapters-write.ts#applyEmptyings, whose plan holds the rule (the episode
-- typed filler, or its chapter_anchors position deleted by the same apply: A1, A6). What this function holds itself:
-- - the call: a json array of at least one position, each an object of exactly series_id (words), episode (a whole
--   number from 0 up), rows and read_from (arrays); a watch position is not taken; no position given twice;
-- - each held row an object of exactly its id and its columns but the position's, each held source of exactly its id
--   and its columns but the position's; a position with neither is refused (an emptying of nothing);
-- - the position's stored rows and sources are read and locked (for update) and must be exactly the ids held, and each
--   stored row and source the held one column for column (IS NOT DISTINCT FROM): a row or a source written, removed or
--   changed since the plan read it refuses the whole call;
-- - P8: no stored row or source of a derivation writer (afg, afg-continua, mu), and one writer at the position;
-- - the sources are deleted, then the rows, each held to the ids again; a failure is raised naming the position, its
--   words, detail and code kept, and the whole call is rolled back.
-- The answer: one object a position, series_id, episode, deleted (rows) and read_from_deleted (sources). The caller's
-- rights (security invoker), an empty search path, the service role alone, as the writer's other two functions. This
-- migration only adds the function: no table, column, row, check or grant on a table changes. The gate never executes
-- it: it is read before it is applied.
create or replace function public.empty_episode_chapters(positions jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  p jsonb;
  at integer;
  s text;
  e integer;
  want bigint[];
  have bigint[];
  gone bigint[];
  sources_want bigint[];
  sources_have bigint[];
  sources_gone bigint[];
  m text;
  d text;
  st text;
  answer jsonb := '[]'::jsonb;
begin
  if positions is null or jsonb_typeof(positions) <> 'array' then
    raise exception 'empty_episode_chapters: positions must be a json array, got %', coalesce(jsonb_typeof(positions), 'null');
  end if;
  if jsonb_array_length(positions) = 0 then
    raise exception 'empty_episode_chapters: an empty batch is refused';
  end if;

  -- every position's shape, before any position is read or any value is cast
  for p, at in select x.value, x.n::integer from jsonb_array_elements(positions) with ordinality as x(value, n) order by x.n loop
    if jsonb_typeof(p) <> 'object' then
      raise exception 'empty_episode_chapters: position % is not a json object', at;
    end if;
    if exists (select 1 from jsonb_object_keys(p) k where k not in ('series_id', 'episode', 'rows', 'read_from')) then
      raise exception 'empty_episode_chapters: position % names a key but series_id, episode, rows and read_from; a watch position is not emptied here', at;
    end if;
    if jsonb_typeof(p->'series_id') is distinct from 'string' then
      raise exception 'empty_episode_chapters: position % has no series_id string', at;
    end if;
    if (case jsonb_typeof(p->'episode') when 'number' then (p->>'episode')::numeric <> trunc((p->>'episode')::numeric) or (p->>'episode')::numeric < 0 or (p->>'episode')::numeric >= 2147483648 else true end) then
      raise exception 'empty_episode_chapters: position % (%): episode % is not a whole number from 0 up', at, p->>'series_id', p->'episode';
    end if;
    if jsonb_typeof(p->'rows') is distinct from 'array' or jsonb_typeof(p->'read_from') is distinct from 'array' then
      raise exception 'empty_episode_chapters: position % (%) does not give the rows and the sources it read as arrays', at, p->>'series_id';
    end if;
    if jsonb_array_length(p->'rows') = 0 and jsonb_array_length(p->'read_from') = 0 then
      raise exception 'empty_episode_chapters: position % (%) holds no row and no source it read; an emptying of nothing is refused', at, p->>'series_id';
    end if;
    -- a held row is its id and every column but the position's, a held source the same: no more, no fewer
    if exists (
      select 1 from jsonb_array_elements(p->'rows') r
      where case jsonb_typeof(r) when 'object' then
        not (r ?& array['id', 'seq', 'work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict'])
        or exists (select 1 from jsonb_object_keys(r) k where k not in ('id', 'seq', 'work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict'))
        or (case jsonb_typeof(r->'id') when 'number' then (r->>'id')::numeric <> trunc((r->>'id')::numeric) else true end)
      else true end
    ) then
      raise exception 'empty_episode_chapters: position % (%): a row read is not an object of its id and every column of the table but the position''s', at, p->>'series_id';
    end if;
    if exists (
      select 1 from jsonb_array_elements(p->'read_from') r
      where case jsonb_typeof(r) when 'object' then
        not (r ?& array['id', 'chapter', 'tells', 'kind', 'site', 'url', 'archived', 'read_on', 'lineage', 'verdict', 'written_by'])
        or exists (select 1 from jsonb_object_keys(r) k where k not in ('id', 'chapter', 'tells', 'kind', 'site', 'url', 'archived', 'read_on', 'lineage', 'verdict', 'written_by'))
        or (case jsonb_typeof(r->'id') when 'number' then (r->>'id')::numeric <> trunc((r->>'id')::numeric) else true end)
      else true end
    ) then
      raise exception 'empty_episode_chapters: position % (%): a source read is not an object of its id and every column of the read-from table but the position''s', at, p->>'series_id';
    end if;
  end loop;

  if exists (
    select 1 from jsonb_array_elements(positions) x
    group by x->>'series_id', (x->>'episode')::numeric
    having count(*) > 1
  ) then
    raise exception 'empty_episode_chapters: a position is given twice in one call, refused';
  end if;

  for p, at in select x.value, x.n::integer from jsonb_array_elements(positions) with ordinality as x(value, n) order by x.n loop
    s := p->>'series_id';
    e := (p->>'episode')::integer;
    begin
      -- the position's rows and sources, read and locked until the call ends: exactly the ids the plan read
      select coalesce(array_agg(x.id order by x.id), '{}') into have from (
        select c.id from public.episode_chapters c where c.series_id = s and c.episode = e for update
      ) x;
      select coalesce(array_agg((r->>'id')::bigint order by (r->>'id')::bigint), '{}') into want from jsonb_array_elements(p->'rows') r;
      if have <> want then
        raise exception 'the rows stored were ids %, the caller planned against ids %: a row was written or removed since its read; refused, nothing of this call is written', have, want;
      end if;
      select coalesce(array_agg(x.id order by x.id), '{}') into sources_have from (
        select f.id from public.episode_chapters_read_from f where f.series_id = s and f.episode = e for update
      ) x;
      select coalesce(array_agg((r->>'id')::bigint order by (r->>'id')::bigint), '{}') into sources_want from jsonb_array_elements(p->'read_from') r;
      if sources_have <> sources_want then
        raise exception 'the sources stored were ids %, the caller planned against ids %: a source was written or removed since its read; refused, nothing of this call is written', sources_have, sources_want;
      end if;
      -- each stored row and source the one the plan read, column for column
      if exists (
        select 1 from jsonb_array_elements(p->'rows') x
        cross join lateral jsonb_populate_record(null::public.episode_chapters, x) as r
        join public.episode_chapters c on c.id = r.id
        where (c.seq, c.work, c.volume, c.chapter, c.extent, c.pages_from, c.pages_to, c.reshown, c.first_episode, c.note, c.written_by, c.source_kind, c.certainty, c.verdict)
          is distinct from (r.seq, r.work, r.volume, r.chapter, r.extent, r.pages_from, r.pages_to, r.reshown, r.first_episode, r.note, r.written_by, r.source_kind, r.certainty, r.verdict)
      ) then
        raise exception 'a row stored is not the row the caller read (a column changed since); refused, nothing of this call is written';
      end if;
      if exists (
        select 1 from jsonb_array_elements(p->'read_from') x
        cross join lateral jsonb_populate_record(null::public.episode_chapters_read_from, x) as r
        join public.episode_chapters_read_from f on f.id = r.id
        where (f.chapter, f.tells, f.kind, f.site, f.url, f.archived, f.read_on, f.lineage, f.verdict, f.written_by)
          is distinct from (r.chapter, r.tells, r.kind, r.site, r.url, r.archived, r.read_on, r.lineage, r.verdict, r.written_by)
      ) then
        raise exception 'a source stored is not the source the caller read (a column changed since); refused, nothing of this call is written';
      end if;
      -- P8: a derivation writer's rows are its source's to re-derive; a position is emptied whole only where one writer holds it
      if exists (select 1 from public.episode_chapters c where c.series_id = s and c.episode = e and c.written_by in ('afg', 'afg-continua', 'mu'))
        or exists (select 1 from public.episode_chapters_read_from f where f.series_id = s and f.episode = e and f.written_by in ('afg', 'afg-continua', 'mu')) then
        raise exception 'a row or a source is a derivation writer''s (afg, afg-continua, mu): never emptied by research (P8)';
      end if;
      if (select count(distinct w) from (
        select c.written_by as w from public.episode_chapters c where c.series_id = s and c.episode = e
        union all
        select f.written_by from public.episode_chapters_read_from f where f.series_id = s and f.episode = e
      ) x) > 1 then
        raise exception 'the rows and sources are of more than one writer: a position is emptied whole only where one writer holds it (P8)';
      end if;

      with deleted as (delete from public.episode_chapters_read_from f where f.series_id = s and f.episode = e and f.id = any(sources_want) returning f.id)
      select coalesce(array_agg(deleted.id order by deleted.id), '{}') into sources_gone from deleted;
      if sources_gone <> sources_want then
        raise exception 'deleted sources %, planned %: refused, nothing of this call is written', sources_gone, sources_want;
      end if;
      with deleted as (delete from public.episode_chapters c where c.series_id = s and c.episode = e and c.id = any(want) returning c.id)
      select coalesce(array_agg(deleted.id order by deleted.id), '{}') into gone from deleted;
      if gone <> want then
        raise exception 'deleted rows %, planned %: refused, nothing of this call is written', gone, want;
      end if;
    exception when others then
      -- raised again naming the position, its original words, detail and code kept; the whole call is rolled back
      get stacked diagnostics m = message_text, d = pg_exception_detail, st = returned_sqlstate;
      raise exception 'empty_episode_chapters: position % (% episode %): %', at, s, e, m using errcode = st, detail = coalesce(d, '');
    end;

    answer := answer || jsonb_build_array(jsonb_build_object('series_id', s, 'episode', e, 'deleted', cardinality(gone), 'read_from_deleted', cardinality(sources_gone)));
  end loop;
  return answer;
end;
$$;

revoke all on function public.empty_episode_chapters(jsonb) from public, anon, authenticated;
grant execute on function public.empty_episode_chapters(jsonb) to service_role;
comment on function public.empty_episode_chapters(jsonb) is 'RM99, my call 97: a position''s episode_chapters rows and episode_chapters_read_from rows removed in one transaction, held to every row and source the caller read, never a derivation writer''s (P8) (lib/episode-chapters-write.ts#applyEmptyings)';
