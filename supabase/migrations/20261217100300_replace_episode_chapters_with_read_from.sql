-- RM96 (my rulings of 2026-12-17, calls 76, 77 and 80 in docs/FINDINGS.md ▸ Tenth pass): replace_episode_chapters
-- (20261216100000) replaced, so a list written through it carries the sources it was read from in the same
-- transaction. Each list may now carry `read_from`, an optional json array: GIVEN, the position's rows of
-- episode_chapters_read_from (20261217100100) are deleted and these inserted in the order given, after its chapter
-- rows, and the list's answer adds `read_from_deleted` and `read_from_inserted`; NOT GIVEN, the sources of the list
-- the call replaces do not survive it (the second blind read, 2026-12-17: a source tied to chapter 2 must not stand on
-- a list of 50 and 51): the position's stored sources are deleted with its rows, held to `read_from_replaces` (the
-- list gives it where the caller read stored sources), and the answer counts them. A position with no stored sources,
-- whose list gives neither key, is written and answered exactly as before, so every caller of today keeps working. The
-- function's signature is kept (one argument, the lists): a call writes up to a hundred positions, and the key that
-- says whose sources these are is the list's own position, so the new argument is a key of each list, not a second
-- argument of the call that would have to name every position again (and a new signature would leave the old one
-- beside it, an overload PostgREST cannot choose between). Given, `read_from` is an array of at least one source (this
-- writer never empties a position's sources), each an object naming only the table's own columns but the position's,
-- its key and its times, and the list gives `read_from_replaces`, the ids of the stored sources it replaces: the ids
-- deleted must be exactly these, as `replaces` holds the rows. A source's `archived` is true or false, its `chapter` a
-- number that is a chapter of the list's rows, and its writer the rows' writer (P8); every other value is judged by
-- the table's own checks (a word outside its vocabulary, empty words, a verdict outside the repo, the same page twice),
-- and a failure is raised naming the list, as a chapter row's is. Everything else is as 20261216100000
-- says, word for word: the ids guard, the shape read first, a failing list named, an empty list refused, the caller's
-- rights, the service role alone. A position's read-from rows alone, without its chapter rows, are written by
-- replace_episode_chapters_read_from (20261217100200). This migration only replaces the function: no table, column,
-- row, check or grant on a table changes. The gate never executes it: its cases run by hand against a throwaway local
-- Postgres, supabase/tests/replace-episode-chapters.sh.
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
  sources_want bigint[];
  sources_gone bigint[];
  sources_made integer;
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
    -- RM96: read_from is optional; given, it is an array of at least one source
    if l ? 'read_from' and (jsonb_typeof(l->'read_from') <> 'array' or jsonb_array_length(l->'read_from') = 0) then
      raise exception 'replace_episode_chapters: list % (%): read_from, where given, is a json array of at least one source; this writer never empties a position''s sources', at, l->>'series_id';
    end if;
    if (l ? 'read_from' or l ? 'read_from_replaces') and (jsonb_typeof(l->'read_from_replaces') is distinct from 'array' or exists (
      select 1 from jsonb_array_elements(l->'read_from_replaces') v
      where case jsonb_typeof(v) when 'number' then v::text::numeric <> trunc(v::text::numeric) else true end
    )) then
      raise exception 'replace_episode_chapters: list % (%) gives read_from without the ids of the stored sources it replaces, or read_from_replaces not as an array of whole numbers', at, l->>'series_id';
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
      -- a source names only its own columns: the position comes from its list, never from the source
      if l ? 'read_from' and (exists (select 1 from jsonb_array_elements(l->'read_from') r where jsonb_typeof(r) <> 'object') or exists (
        select 1 from jsonb_array_elements(l->'read_from') r, jsonb_object_keys(r) f
        where f not in ('chapter', 'tells', 'kind', 'site', 'url', 'archived', 'read_on', 'lineage', 'verdict', 'written_by')
      )) then
        raise exception 'a read_from row is not an object of the read-from table''s own columns but its position';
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

      -- RM96: given, the position's sources are replaced whole, after its rows, each held to the rows just written
      if l ? 'read_from' then
        if exists (select 1 from jsonb_array_elements(l->'read_from') r where jsonb_typeof(r->'archived') is distinct from 'boolean') then
          raise exception 'a source''s archived is not true or false';
        end if;
        if exists (select 1 from jsonb_array_elements(l->'read_from') r where coalesce(jsonb_typeof(r->'chapter'), 'null') not in ('null', 'number')) then
          raise exception 'a source''s chapter is not a number';
        end if;
        if exists (
          select 1 from jsonb_array_elements(l->'read_from') r
          where jsonb_typeof(r->'chapter') = 'number' and not exists (
            select 1 from public.episode_chapters c
            where c.series_id = s and c.episode is not distinct from e and c.watch_position is not distinct from w and c.chapter = (r->>'chapter')::numeric
          )
        ) then
          raise exception 'a source''s chapter is not a chapter of the list''s rows';
        end if;
        if exists (
          select 1 from jsonb_array_elements(l->'read_from') r, public.episode_chapters c
          where c.series_id = s and c.episode is not distinct from e and c.watch_position is not distinct from w and c.written_by is distinct from r->>'written_by'
        ) then
          raise exception 'a source''s writer is not the writer of the list''s rows (P8)';
        end if;
      end if;
      -- the position's stored sources go with the list they were read for, given read_from or not, held to the ids the
      -- caller read (none given: none stored)
      if e is not null then
        with deleted as (delete from public.episode_chapters_read_from x where x.series_id = s and x.episode = e returning x.id)
        select coalesce(array_agg(deleted.id order by deleted.id), '{}') into sources_gone from deleted;
      else
        with deleted as (delete from public.episode_chapters_read_from x where x.series_id = s and x.watch_position = w returning x.id)
        select coalesce(array_agg(deleted.id order by deleted.id), '{}') into sources_gone from deleted;
      end if;
      select coalesce(array_agg(v::text::bigint order by v::text::bigint), '{}') into sources_want from jsonb_array_elements(coalesce(l->'read_from_replaces', '[]'::jsonb)) v;
      if sources_gone <> sources_want then
        raise exception 'the sources stored were ids %, the caller planned against ids %: a source was written or removed since its read; refused, nothing of this call is written', sources_gone, sources_want;
      end if;
      sources_made := 0;
      if l ? 'read_from' then
        insert into public.episode_chapters_read_from (series_id, episode, watch_position, chapter, tells, kind, site, url, archived, read_on, lineage, verdict, written_by)
          select s, e, w, r.chapter, r.tells, r.kind, r.site, r.url, r.archived, r.read_on, r.lineage, r.verdict, r.written_by
          from jsonb_array_elements(l->'read_from') with ordinality as x(value, n)
          cross join lateral jsonb_populate_record(null::public.episode_chapters_read_from, x.value) as r
          order by x.n;
        get diagnostics sources_made = row_count;
      end if;
    exception when others then
      -- raised again naming the list, its original words, detail and code kept; the whole call is rolled back
      get stacked diagnostics m = message_text, d = pg_exception_detail, st = returned_sqlstate;
      raise exception 'replace_episode_chapters: list % (% %): %', at, s, pos, m using errcode = st, detail = coalesce(d, '');
    end;

    answer := answer || jsonb_build_array(
      jsonb_build_object('series_id', s, 'episode', e, 'watch_position', w, 'deleted', cardinality(gone), 'inserted', made)
      || case when l ? 'read_from' or l ? 'read_from_replaces' then jsonb_build_object('read_from_deleted', cardinality(sources_gone), 'read_from_inserted', sources_made) else '{}'::jsonb end
    );
  end loop;
  return answer;
end;
$$;

revoke all on function public.replace_episode_chapters(jsonb) from public, anon, authenticated;
grant execute on function public.replace_episode_chapters(jsonb) to service_role;
comment on function public.replace_episode_chapters(jsonb) is 'RM78 step 3, RM96: a position''s episode_chapters rows replaced whole in one transaction, held to the ids of the rows the caller read, and its episode_chapters_read_from rows with them where the list gives them (lib/episode-chapters-write.ts)';
