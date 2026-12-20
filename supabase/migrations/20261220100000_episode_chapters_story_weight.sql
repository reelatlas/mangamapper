-- RM101's first case (my call 5 of RM81 wave 2, 2026-12-20: START and END are decided by story order and a first
-- showing, never by pages; A10's and A47's five pages retired). Two changes to episode_chapters, one transaction:
--
-- 1. story_weight, a column of its own (my yes of 2026-12-20: "glimpse storing it as data ... let's definitely do
--    that"): what the piece is to the story, the labels registry's Story weight values (lib/labels/episode-parts.ts),
--    with `glimpse` added: a piece that carries no story (a panel, a reaction shot), which never sets an episode's START
--    or END (lib/episode-edges.ts). Empty where it is not said. The two rows whose notes say so are marked: 15531
--    (a-certain-scientific-railgun 62, ch 68, "glimpsed only") and 16482 (d-gray-man 98, ch 144, "a 1-page glimpse").
-- 2. few_pages retires: "five pages or fewer at an episode's edge, owned by the neighboring episode" was A10 and A47's
--    size, and a piece of story is a part at any size. Its 512 rows (79 series, read 2026-12-20) become
--    partially_adapted, each keeping its pages, its re-shown flag and its note; the extent check loses the word.
--
-- The two functions that write and empty the rows name every column (20261217100400, 20261219200000), so both are
-- made again below, word for word but story_weight among the columns, last, as the table holds it. replace_episode_chapters_read_from names no
-- column of the rows and is unchanged. lib/episode-chapters.ts (EPISODE_CHAPTER_EXTENTS, EPISODE_CHAPTER_STORY_WEIGHTS)
-- is held to this by episode-chapters.test.ts.

alter table public.episode_chapters add column story_weight text;
alter table public.episode_chapters add constraint episode_chapters_story_weight_check
  check (story_weight in ('turning_point', 'main_story', 'side_story', 'glimpse'));
comment on column public.episode_chapters.story_weight is 'what the piece is to the story (the labels registry''s Story weight); glimpse: carries no story and never sets START or END; empty where not said';

update public.episode_chapters set story_weight = 'glimpse', updated_at = now() where id in (15531, 16482);
do $$
declare n integer;
begin
  update public.episode_chapters set extent = 'partially_adapted', updated_at = now() where extent = 'few_pages';
  get diagnostics n = row_count;
  raise notice 'few_pages rows moved to partially_adapted: %', n;
end $$;

alter table public.episode_chapters drop constraint episode_chapters_extent_check;
alter table public.episode_chapters add constraint episode_chapters_extent_check
  check (extent in ('whole', 'shortened', 'partially_adapted', 'moved_scene'));

-- replace_episode_chapters, as 20261217100400 made it, story_weight among the row's columns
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
        where k not in ('work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict', 'story_weight')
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
      -- 20261217100400: a source says what it tells, null where it says none; an absent key is refused, as the lib does
      if l ? 'read_from' and exists (select 1 from jsonb_array_elements(l->'read_from') r where not (r ? 'tells')) then
        raise exception 'a read_from row names no tells (null where it says none)';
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

      insert into public.episode_chapters (series_id, episode, watch_position, seq, work, volume, chapter, extent, pages_from, pages_to, reshown, first_episode, note, written_by, source_kind, certainty, verdict, story_weight)
        select s, e, w, x.n::integer, r.work, r.volume, r.chapter, r.extent, r.pages_from, r.pages_to, r.reshown, r.first_episode, r.note, r.written_by, r.source_kind, r.certainty, r.verdict, r.story_weight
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
comment on function public.replace_episode_chapters(jsonb) is 'RM78 step 3, RM96, RM101: a position''s episode_chapters rows replaced whole in one transaction, held to the ids of the rows the caller read, and its episode_chapters_read_from rows with them where the list gives them (lib/episode-chapters-write.ts)';

-- empty_episode_chapters, as 20261219200000 made it, story_weight among the row's columns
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
        not (r ?& array['id', 'seq', 'work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict', 'story_weight'])
        or exists (select 1 from jsonb_object_keys(r) k where k not in ('id', 'seq', 'work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict', 'story_weight'))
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
        where (c.seq, c.work, c.volume, c.chapter, c.extent, c.pages_from, c.pages_to, c.reshown, c.first_episode, c.note, c.written_by, c.source_kind, c.certainty, c.verdict, c.story_weight)
          is distinct from (r.seq, r.work, r.volume, r.chapter, r.extent, r.pages_from, r.pages_to, r.reshown, r.first_episode, r.note, r.written_by, r.source_kind, r.certainty, r.verdict, r.story_weight)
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
