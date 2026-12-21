-- The cases of empty_episode_chapters (RM99, migration 20261219200000), run by supabase/tests/replace-episode-chapters.sh
-- against a throwaway local Postgres (never a remote: read that script's header), after replace-episode-chapters.sql,
-- whose helpers (t.say, t.r, t.src) it uses. Each case says "held: <case>" or "MISS: <case>" as a notice. Series 'e' is
-- this file's own.
insert into public.series values ('e');
-- a position's stored rows and sources as a plan holds them: each by its id and every column but the position's
create function t.held(s text, e integer) returns jsonb language sql as $$
  select jsonb_build_object('series_id', s, 'episode', e,
    'rows', coalesce((select jsonb_agg(to_jsonb(c) - 'series_id' - 'episode' - 'watch_position' - 'created_at' - 'updated_at' order by c.seq) from public.episode_chapters c where c.series_id = s and c.episode = e), '[]'),
    'read_from', coalesce((select jsonb_agg(to_jsonb(f) - 'series_id' - 'episode' - 'watch_position' - 'created_at' - 'updated_at' order by f.id) from public.episode_chapters_read_from f where f.series_id = s and f.episode = e), '[]')) $$;
-- rows put at a position after its last, as a writer of lists would number them: seq 1, 2, 3 ...
create function t.put(s text, e integer, writer text, variadic chapters numeric[]) returns void language sql as $$
  insert into public.episode_chapters (series_id, episode, seq, work, volume, chapter, extent, pages_from, pages_to, reshown, first_episode, note, written_by, source_kind, certainty, verdict)
    select s, e, (select coalesce(max(c.seq), 0) from public.episode_chapters c where c.series_id = s and c.episode = e) + x.n::integer, r.work, r.volume, r.chapter, r.extent, r.pages_from, r.pages_to, r.reshown, r.first_episode, r.note, r.written_by, r.source_kind, r.certainty, r.verdict
    from unnest(chapters) with ordinality as x(c, n) cross join lateral jsonb_populate_record(null::public.episode_chapters, t.r(x.c, writer)) as r $$;
create function t.putsrc(s text, e integer, source jsonb) returns void language sql as $$
  insert into public.episode_chapters_read_from (series_id, episode, chapter, tells, kind, site, url, archived, read_on, lineage, verdict, written_by)
    select s, e, r.chapter, r.tells, r.kind, r.site, r.url, r.archived, r.read_on, r.lineage, r.verdict, r.written_by
    from jsonb_populate_record(null::public.episode_chapters_read_from, source) as r $$;
create function t.count(s text, e integer) returns text language sql as $$
  select (select count(*) from public.episode_chapters c where c.series_id = s and c.episode = e) || ' rows, '
    || (select count(*) from public.episode_chapters_read_from f where f.series_id = s and f.episode = e) || ' sources' $$;
create function t.refused_empty(name text, call jsonb, words text) returns void language plpgsql as $$
begin
  begin
    perform public.empty_episode_chapters(call);
  exception when others then
    perform t.say(name || case when sqlerrm like '%' || words || '%' then '' else ' (it said: ' || sqlerrm || ')' end, sqlerrm like '%' || words || '%');
    return;
  end;
  perform t.say(name || ' (it was not refused)', false);
end $$;
-- what the trigger below does inside the call, once the position's sources are deleted: nothing, write a row at the
-- position (another writer's, landed after the lock), or delete one of the held rows (taken from under the call)
create table t.late (what text);
insert into t.late values ('nothing');
create function t.late_act() returns trigger language plpgsql as $$
begin
  if (select what from t.late) = 'write' then
    perform t.put('e', 9, 'manual', 99);
  elsif (select what from t.late) = 'take' then
    delete from public.episode_chapters where id = (select min(id) from public.episode_chapters where series_id = 'e' and episode = 9);
  end if;
  update t.late set what = 'nothing';
  return null;
end $$;
create trigger late after delete on public.episode_chapters_read_from for each statement execute function t.late_act();

do $$
declare a jsonb; held jsonb;
begin
  -- 1. the witness's shape: three manual rows and no source emptied; a manual row and source; the answer per position
  perform t.put('e', 26, 'manual', 34, 35, 36);
  perform t.put('e', 4, 'manual', 7);
  perform t.putsrc('e', 4, t.src('wikipedia', 'https://en.wikipedia.org/wiki/E', '{"chapter": 7}'));
  perform t.put('e', 25, 'manual', 33);
  a := public.empty_episode_chapters(jsonb_build_array(t.held('e', 26), t.held('e', 4)));
  perform t.say('empty: answers each position, its rows and its sources deleted', a = '[{"series_id": "e", "episode": 26, "deleted": 3, "read_from_deleted": 0}, {"series_id": "e", "episode": 4, "deleted": 1, "read_from_deleted": 1}]'::jsonb);
  perform t.say('empty: the two positions hold nothing, the episode beside them stands', t.count('e', 26) = '0 rows, 0 sources' and t.count('e', 4) = '0 rows, 0 sources' and t.count('e', 25) = '1 rows, 0 sources');

  -- 2. the call's shape
  perform t.refused_empty('empty: an empty batch', '[]', 'an empty batch is refused');
  perform t.refused_empty('empty: a watch position key, even null', jsonb_build_array(t.held('e', 25) || '{"watch_position": null}'), 'names a key but series_id, episode, rows and read_from');
  perform t.refused_empty('empty: an episode as words', jsonb_build_array(t.held('e', 25) || '{"episode": "25"}'), 'is not a whole number from 0 up');
  perform t.refused_empty('empty: an episode of 25.5', jsonb_build_array(t.held('e', 25) || '{"episode": 25.5}'), 'is not a whole number from 0 up');
  perform t.refused_empty('empty: an episode below 0', jsonb_build_array(t.held('e', 25) || '{"episode": -1}'), 'is not a whole number from 0 up');
  perform t.refused_empty('empty: an emptying of nothing', jsonb_build_array(t.held('e', 26)), 'an emptying of nothing is refused');
  perform t.refused_empty('empty: a held row without a column', jsonb_build_array(jsonb_set(t.held('e', 25), '{rows,0}', (t.held('e', 25)->'rows'->0) - 'note')), 'a row read is not an object of its id and every column');
  perform t.refused_empty('empty: a held row with a column of its position', jsonb_build_array(jsonb_set(t.held('e', 25), '{rows,0}', (t.held('e', 25)->'rows'->0) || '{"episode": 25}')), 'a row read is not an object of its id and every column');
  perform t.refused_empty('empty: a position given twice', jsonb_build_array(t.held('e', 25), t.held('e', 25)), 'a position is given twice');

  -- 3. held to what was read: the ids, and every column of every row and source
  held := t.held('e', 25);
  perform t.put('e', 25, 'manual', 34);
  perform t.refused_empty('empty: a row written since the read', jsonb_build_array(held), 'the rows stored were ids');
  perform t.refused_empty('empty: a held row of another note', jsonb_build_array(jsonb_set(t.held('e', 25), '{rows,0,note}', '"read otherwise"')), 'a row stored is not the row the caller read');
  perform t.refused_empty('empty: a held row of another chapter', jsonb_build_array(jsonb_set(t.held('e', 25), '{rows,1,chapter}', '35')), 'a row stored is not the row the caller read');
  perform t.putsrc('e', 25, t.src('wikipedia', 'https://en.wikipedia.org/wiki/E25'));
  perform t.refused_empty('empty: a source written since the read', jsonb_build_array(held || jsonb_build_object('rows', t.held('e', 25)->'rows')), 'the sources stored were ids');
  perform t.refused_empty('empty: a held source of another url', jsonb_build_array(jsonb_set(t.held('e', 25), '{read_from,0,url}', '"https://x"')), 'a source stored is not the source the caller read');
  perform t.refused_empty('empty: a held source of another lineage', jsonb_build_array(jsonb_set(t.held('e', 25), '{read_from,0,lineage}', '"other words"')), 'a source stored is not the source the caller read');
  perform t.say('empty: no refused call removed a row or a source', t.count('e', 25) = '2 rows, 1 sources');

  -- 4. P8 and one writer: a derivation writer's row, its source alone, two writers
  perform t.put('e', 5, 'afg', 1);
  perform t.refused_empty('empty: an afg row', jsonb_build_array(t.held('e', 5)), 'a derivation writer''s');
  perform t.put('e', 6, 'mu', 1);
  perform t.refused_empty('empty: a mu row', jsonb_build_array(t.held('e', 6)), 'a derivation writer''s');
  perform t.put('e', 7, 'afg-continua', 1);
  perform t.refused_empty('empty: an afg-continua row', jsonb_build_array(t.held('e', 7)), 'a derivation writer''s');
  perform t.putsrc('e', 8, t.src('anime_filler_guide', 'https://afg', '{"written_by": "afg"}'));
  perform t.refused_empty('empty: an afg source with no rows', jsonb_build_array(t.held('e', 8)), 'a derivation writer''s');
  perform t.put('e', 10, 'manual', 1);
  perform t.put('e', 10, 'wiki', 2);
  perform t.refused_empty('empty: a manual and a wiki row', jsonb_build_array(t.held('e', 10)), 'more than one writer');
  perform t.refused_empty('empty: one refused position refuses the call', jsonb_build_array(t.held('e', 25), t.held('e', 5)), 'position 2 (e episode 5)');
  perform t.say('empty: the position before the refused one is not emptied', t.count('e', 25) = '2 rows, 1 sources' and t.count('e', 5) = '1 rows, 0 sources' and t.count('e', 8) = '0 rows, 1 sources');

  -- 5. inside the call, after the lock: a row another writer lands at the position is not deleted (the delete is held
  -- to the ids read); a held row taken from under the call refuses it
  perform t.put('e', 9, 'manual', 1, 2);
  perform t.putsrc('e', 9, t.src('wikipedia', 'https://en.wikipedia.org/wiki/E9'));
  update t.late set what = 'write';
  begin
    a := public.empty_episode_chapters(jsonb_build_array(t.held('e', 9)));
    perform t.say('empty: a row landed after the lock is not deleted with the rows read', a->0->>'deleted' = '2' and (select array_agg(chapter) from public.episode_chapters where series_id = 'e' and episode = 9) = array[99::numeric]);
  exception when others then
    perform t.say('empty: a row landed after the lock is not deleted with the rows read (it said: ' || sqlerrm || ')', false);
  end;
  update t.late set what = 'nothing';
  delete from public.episode_chapters where series_id = 'e' and episode = 9;
  delete from public.episode_chapters_read_from where series_id = 'e' and episode = 9;
  update t.late set what = 'nothing';
  perform t.put('e', 9, 'manual', 1, 2);
  perform t.putsrc('e', 9, t.src('wikipedia', 'https://en.wikipedia.org/wiki/E9'));
  held := t.held('e', 9);
  update t.late set what = 'take';
  perform t.refused_empty('empty: a held row taken from under the call', jsonb_build_array(held), 'deleted rows');
  update t.late set what = 'nothing';
  perform t.say('empty: after the refusal the position holds its rows and its source', t.count('e', 9) = '2 rows, 1 sources');

  -- 6. the caller's rights and the grants
  perform t.say('empty: security invoker, an empty search path', (select not prosecdef and proconfig = array['search_path=""'] from pg_proc where proname = 'empty_episode_chapters'));
  perform t.say('empty: only the service role may call it', has_function_privilege('service_role', 'public.empty_episode_chapters(jsonb)', 'execute')
    and not has_function_privilege('anon', 'public.empty_episode_chapters(jsonb)', 'execute') and not has_function_privilege('authenticated', 'public.empty_episode_chapters(jsonb)', 'execute'));
end $$;

-- RM78 step 4, piece 2 (20261220200000): placement is among the columns a held row names and is compared by
do $$
declare held jsonb;
begin
  perform t.put('e', 70, 'manual', 1, 2);
  update public.episode_chapters set placement = 'out_of_order' where series_id = 'e' and episode = 70 and seq = 2;
  held := t.held('e', 70);
  perform t.say('empty: a held row names placement', (held->'rows'->1) ? 'placement' and held->'rows'->1->>'placement' = 'out_of_order' and (held->'rows'->0->'placement') = 'null'::jsonb);
  perform t.refused_empty('empty: a held row without placement', jsonb_build_array(jsonb_set(held, '{rows,0}', (held->'rows'->0) - 'placement')), 'a row read is not an object of its id and every column');
  perform t.refused_empty('empty: a held row of another placement', jsonb_build_array(jsonb_set(held, '{rows,1,placement}', '"in_order"')), 'a row stored is not the row the caller read');
  perform t.refused_empty('empty: a held row read empty where placement is set', jsonb_build_array(jsonb_set(held, '{rows,1,placement}', 'null')), 'a row stored is not the row the caller read');
  perform t.say('empty: after the refusals the position holds its rows', t.count('e', 70) = '2 rows, 0 sources');
  perform public.empty_episode_chapters(jsonb_build_array(held));
  perform t.say('empty: a position whose rows carry placement, emptied as read', t.count('e', 70) = '0 rows, 0 sources');
end $$;
