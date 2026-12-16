-- The cases of replace_episode_chapters, run by supabase/tests/replace-episode-chapters.sh against a throwaway local
-- Postgres (never a remote: read that script's header). Each case says "held: <case>" or "MISS: <case>" as a notice.
create schema t;
create function t.say(name text, ok boolean) returns void language plpgsql as $$
begin raise notice '%: %', case when ok then 'held' else 'MISS' end, name; end $$;
-- the call is refused, with these words in its message
create function t.refused(name text, call jsonb, words text) returns void language plpgsql as $$
begin
  begin
    perform public.replace_episode_chapters(call);
  exception when others then
    perform t.say(name || case when sqlerrm like '%' || words || '%' then '' else ' (it said: ' || sqlerrm || ')' end, sqlerrm like '%' || words || '%');
    return;
  end;
  perform t.say(name || ' (it was not refused)', false);
end $$;
create function t.r(chapter numeric, writer text default 'afg', extra jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('work', null, 'volume', null, 'chapter', chapter, 'extent', 'whole', 'pages_from', null, 'pages_to', null,
    'reshown', false, 'first_episode', null, 'note', null, 'written_by', writer,
    'source_kind', case writer when 'manual' then null when 'wiki' then 'a_fan_wiki' when 'mu' then 'mangaupdates' else 'anime_filler_guide' end,
    'certainty', case when writer in ('manual', 'wiki') then 'researched' else 'derived' end, 'verdict', null) || extra $$;
create function t.ids(s text, e integer) returns jsonb language sql as $$
  select coalesce(jsonb_agg(id order by id), '[]') from public.episode_chapters where series_id = s and episode = e $$;
create function t.l(s text, e integer, replaces jsonb, rows jsonb) returns jsonb language sql as $$
  select jsonb_build_object('series_id', s, 'episode', e, 'watch_position', null, 'replaces', replaces, 'rows', rows) $$;
create function t.wids(s text, w numeric) returns jsonb language sql as $$
  select coalesce(jsonb_agg(id order by id), '[]') from public.episode_chapters where series_id = s and watch_position = w $$;
create function t.w(s text, w numeric, replaces jsonb, rows jsonb) returns jsonb language sql as $$
  select jsonb_build_object('series_id', s, 'episode', null, 'watch_position', w, 'replaces', replaces, 'rows', rows) $$;
create function t.writers(s text, e integer) returns text language sql as $$
  select string_agg(written_by || ':' || chapter, ',' order by seq) from public.episode_chapters where series_id = s and episode = e $$;

do $$
declare a jsonb; held jsonb;
begin
  -- 1. new positions: an episode and a watch position, seq from the order given
  a := public.replace_episode_chapters(jsonb_build_array(
    t.l('s', 1, '[]', jsonb_build_array(t.r(12), t.r(13.5, 'afg', '{"extent": "partially_adapted", "pages_from": 1, "pages_to": 6}'))),
    jsonb_build_object('series_id', 's', 'episode', null, 'watch_position', 2.5, 'replaces', '[]'::jsonb, 'rows', jsonb_build_array(t.r(4)))));
  perform t.say('new lists answered deleted 0, inserted 2 and 1', a = '[{"series_id": "s", "episode": 1, "watch_position": null, "deleted": 0, "inserted": 2}, {"series_id": "s", "episode": null, "watch_position": 2.5, "deleted": 0, "inserted": 1}]'::jsonb);
  perform t.say('seq is 1, 2 in the order given', (select array_agg(seq || ':' || chapter order by seq) from public.episode_chapters where series_id = 's' and episode = 1) = array['1:12', '2:13.5']);

  -- 2. a replacement planned against the right ids
  a := public.replace_episode_chapters(jsonb_build_array(t.l('s', 1, t.ids('s', 1), jsonb_build_array(t.r(12), t.r(13)))));
  perform t.say('a replacement against the ids read answers deleted 2', (a->0->>'deleted')::int = 2 and t.writers('s', 1) = 'afg:12,afg:13');

  -- 3. the stale plan: a derivation writer reads two afg rows; a manual writer replaces them with two of its own; the
  -- derivation call, of equal count, is refused by the ids, and the table ends manual (P8 holds through the race)
  held := t.ids('s', 1);
  perform public.replace_episode_chapters(jsonb_build_array(t.l('s', 1, held, jsonb_build_array(t.r(12, 'manual'), t.r(13, 'manual')))));
  perform t.refused('a stale plan of equal count is refused by the ids', jsonb_build_array(t.l('s', 1, held, jsonb_build_array(t.r(12), t.r(13)))), 'the caller planned against ids');
  perform t.say('after the stale plan the table still holds the manual rows', t.writers('s', 1) = 'manual:12,manual:13');

  -- 4. one stale list refuses the whole call: the list before it is not written either
  perform t.refused('a stale list refuses the whole call', jsonb_build_array(t.l('t', 1, '[]', jsonb_build_array(t.r(1))), t.l('s', 1, '[1, 2]', jsonb_build_array(t.r(12)))), 'list 2 (s episode 1)');
  perform t.say('the list before the stale one is not written', not exists (select 1 from public.episode_chapters where series_id = 't'));

  -- 5. a failing list is named: a table check failing on the second of three lists
  perform t.refused('a table check on list 2 of 3 names list 2 and the check', jsonb_build_array(
    t.l('t', 4, '[]', jsonb_build_array(t.r(1))), t.l('t', 5, '[]', jsonb_build_array(t.r(2, 'afg', '{"extent": "sliver"}'))), t.l('t', 6, '[]', jsonb_build_array(t.r(3)))),
    'list 2 (t episode 5): new row for relation "episode_chapters" violates check constraint "episode_chapters_extent_check"');
  perform t.say('nothing of that call is written', not exists (select 1 from public.episode_chapters where series_id = 't'));

  -- 6. a malformed position is refused by name, never as a bare cast error
  perform t.refused('episode "abc" is refused by name', jsonb_build_array(t.l('t', 1, '[]', jsonb_build_array(t.r(1))), jsonb_build_object('series_id', 't', 'episode', 'abc', 'replaces', '[]'::jsonb, 'rows', jsonb_build_array(t.r(1)))), 'list 2 (t): episode "abc" is not a whole number');
  perform t.refused('episode 1.5 is refused by name', jsonb_build_array(jsonb_build_object('series_id', 't', 'episode', 1.5, 'replaces', '[]'::jsonb, 'rows', jsonb_build_array(t.r(1)))), 'list 1 (t): episode 1.5 is not a whole number');
  perform t.refused('watch_position "x" is refused by name', jsonb_build_array(jsonb_build_object('series_id', 't', 'watch_position', 'x', 'replaces', '[]'::jsonb, 'rows', jsonb_build_array(t.r(1)))), 'list 1 (t): watch_position "x" is not a number');

  -- 7. the rest of the shape
  perform t.refused('an empty list of rows', jsonb_build_array(t.l('t', 3, '[]', '[]')), 'this writer never empties a position');
  perform t.refused('both positions', jsonb_build_array(jsonb_build_object('series_id', 't', 'episode', 3, 'watch_position', 3, 'replaces', '[]'::jsonb, 'rows', jsonb_build_array(t.r(1)))), 'sets both or neither');
  perform t.refused('a position twice', jsonb_build_array(t.l('t', 3, '[]', jsonb_build_array(t.r(1))), t.l('t', 3, '[]', jsonb_build_array(t.r(1)))), 'a position is given twice');
  perform t.refused('a row naming seq', jsonb_build_array(t.l('t', 3, '[]', jsonb_build_array(t.r(1, 'afg', '{"seq": 9}')))), 'list 1 (t episode 3): a row is not an object of the table''s own columns');
  perform t.refused('no replaces', jsonb_build_array(jsonb_build_object('series_id', 't', 'episode', 3, 'rows', jsonb_build_array(t.r(1)))), 'does not give the ids');
  perform t.refused('replaces as a count', jsonb_build_array(jsonb_build_object('series_id', 't', 'episode', 3, 'replaces', 0, 'rows', jsonb_build_array(t.r(1)))), 'does not give the ids');
  perform t.refused('an empty batch', '[]', 'an empty batch is refused');
  perform t.refused('an object for the batch', '{}', 'lists must be a json array');
  perform t.say('no refused call wrote a row', (select count(*) from public.episode_chapters where series_id = 't') = 0);

  -- 9. the watch-position branch (builder Y, decision 14): a film's list is replaced through its own delete, against its
  -- own ids; the episodes of the series and another watch position are untouched, and a stale plan is refused there too
  held := t.ids('s', 1);
  perform public.replace_episode_chapters(jsonb_build_array(t.w('s', 3.5, '[]', jsonb_build_array(t.r(40)))));
  a := public.replace_episode_chapters(jsonb_build_array(t.w('s', 2.5, t.wids('s', 2.5), jsonb_build_array(t.r(4), t.r(5)))));
  perform t.say('a watch position replaced against its ids answers deleted 1, inserted 2', a = '[{"series_id": "s", "episode": null, "watch_position": 2.5, "deleted": 1, "inserted": 2}]'::jsonb);
  perform t.say('the watch position holds the new rows in order', (select array_agg(seq || ':' || chapter order by seq) from public.episode_chapters where series_id = 's' and watch_position = 2.5) = array['1:4', '2:5']);
  perform t.say('the episode and the other watch position are untouched', t.ids('s', 1) = held and t.writers('s', 1) = 'manual:12,manual:13' and (select count(*) from public.episode_chapters where series_id = 's' and watch_position = 3.5) = 1);
  perform t.refused('a stale plan of a watch position is refused by the ids', jsonb_build_array(t.w('s', 2.5, '[1]', jsonb_build_array(t.r(4)))), 'the caller planned against ids');
  perform t.say('after it the watch position still holds its two rows', (select count(*) from public.episode_chapters where series_id = 's' and watch_position = 2.5) = 2);

  -- 8. who may call it, and with what rights
  perform t.say('anon cannot execute it', not has_function_privilege('anon', 'public.replace_episode_chapters(jsonb)', 'execute'));
  perform t.say('authenticated cannot execute it', not has_function_privilege('authenticated', 'public.replace_episode_chapters(jsonb)', 'execute'));
  perform t.say('service_role can execute it', has_function_privilege('service_role', 'public.replace_episode_chapters(jsonb)', 'execute'));
  perform t.say('public holds no execute', not exists (select 1 from pg_proc p, aclexplode(p.proacl) x where p.proname = 'replace_episode_chapters' and x.grantee = 0));
  perform t.say('it runs with the caller''s rights and an empty search path', (select not prosecdef and proconfig = array['search_path=""'] from pg_proc where proname = 'replace_episode_chapters'));
end $$;
