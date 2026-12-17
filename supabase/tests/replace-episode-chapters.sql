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

-- RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): a position's sources, episode_chapters_read_from. Series 'u'
-- is new to these cases. A source as the lib sends it: every key, null where it has no value
create function t.src(kind text, url text default null, extra jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('chapter', null, 'tells', 'mapping', 'kind', kind, 'site', null, 'url', url, 'archived', false,
    'read_on', '2026-12-17', 'lineage', null, 'verdict', 'scripts/ingest/research/batch26/out/u.json', 'written_by', 'manual') || extra $$;
create function t.lr(s text, e integer, replaces jsonb, rows jsonb, sources jsonb) returns jsonb language sql as $$
  select t.l(s, e, replaces, rows) || jsonb_build_object('read_from', sources) $$;
create function t.sources(s text, e integer) returns text language sql as $$
  select string_agg(kind || ':' || coalesce(url, '-') || case when archived then ':archived' else '' end, ',' order by id) from public.episode_chapters_read_from where series_id = s and episode = e $$;
-- the alone function refused, with these words in its message
create function t.refused_alone(name text, s text, e integer, w numeric, rows jsonb, words text) returns void language plpgsql as $$
begin
  begin
    perform public.replace_episode_chapters_read_from(s, e, w, rows);
  exception when others then
    perform t.say(name || case when sqlerrm like '%' || words || '%' then '' else ' (it said: ' || sqlerrm || ')' end, sqlerrm like '%' || words || '%');
    return;
  end;
  perform t.say(name || ' (it was not refused)', false);
end $$;

do $$
declare a jsonb; held jsonb; m text := t.r(1, 'manual');
begin
  -- 10. the table: the thirteen words on episode_chapters.source_kind, the words check, RLS and its grants
  perform t.say('source_kind takes licensor since 20261217100000', (select pg_get_constraintdef(oid) like '%''licensor''%''stills''%' from pg_constraint where conname = 'episode_chapters_source_kind_check'));
  perform t.say('the read-from table has RLS on', (select relrowsecurity from pg_class where relname = 'episode_chapters_read_from'));
  perform t.say('the read-from table has its one policy, a public read', (select array_agg(polname::text) = array['public read episode_chapters_read_from'] and bool_and(polcmd = 'r') from pg_policy where polrelid = 'public.episode_chapters_read_from'::regclass));
  perform t.say('anon and authenticated read it and write nothing', has_table_privilege('anon', 'public.episode_chapters_read_from', 'select') and has_table_privilege('authenticated', 'public.episode_chapters_read_from', 'select')
    and not has_table_privilege('anon', 'public.episode_chapters_read_from', 'insert') and not has_table_privilege('authenticated', 'public.episode_chapters_read_from', 'delete'));
  perform t.say('service_role writes it', has_table_privilege('service_role', 'public.episode_chapters_read_from', 'insert'));

  -- 11. a list written with its sources: one call, the answer counts both
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 1, '[]', jsonb_build_array(t.r(1, 'manual'), t.r(2, 'manual')),
    jsonb_build_array(t.src('licensor', 'https://example.jp/1'), t.src('a_fan_wiki', 'https://w.example/1', '{"tells": "chapters", "archived": true}')))));
  perform t.say('a list with sources answers read_from_deleted 0, read_from_inserted 2', a = '[{"series_id": "u", "episode": 1, "watch_position": null, "deleted": 0, "inserted": 2, "read_from_deleted": 0, "read_from_inserted": 2}]'::jsonb);
  perform t.say('its sources stand in the order given', t.sources('u', 1) = 'licensor:https://example.jp/1,a_fan_wiki:https://w.example/1:archived');
  perform t.say('archived and read_on are stored as given', (select bool_or(archived) and bool_and(read_on = date '2026-12-17') from public.episode_chapters_read_from where series_id = 'u'));

  -- 12. a list without read_from leaves the position's sources as they are, and answers as before
  a := public.replace_episode_chapters(jsonb_build_array(t.l('u', 1, t.ids('u', 1), jsonb_build_array(t.r(1, 'manual')))));
  perform t.say('a list without read_from answers without the read_from keys', a = '[{"series_id": "u", "episode": 1, "watch_position": null, "deleted": 2, "inserted": 1}]'::jsonb);
  perform t.say('and leaves the sources as they were', t.sources('u', 1) = 'licensor:https://example.jp/1,a_fan_wiki:https://w.example/1:archived');

  -- 13. given again, they are replaced whole
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 1, t.ids('u', 1), jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('subtitle_track', null, '{"tells": "episode"}')))));
  perform t.say('given again, the sources are replaced whole: deleted 2, inserted 1', (a->0->>'read_from_deleted')::int = 2 and (a->0->>'read_from_inserted')::int = 1 and t.sources('u', 1) = 'subtitle_track:-');

  -- 14. what is refused in a list's read_from, and that nothing of the call is written
  held := t.ids('u', 1);
  perform t.refused('read_from an empty array', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), '[]')), 'read_from, where given, is a json array of at least one source');
  perform t.refused('read_from an object', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), t.src('stills'))), 'read_from, where given, is a json array');
  perform t.refused('read_from a json null', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), 'null')), 'read_from, where given, is a json array');
  perform t.refused('a source naming its position', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"episode": 1}')))), 'list 1 (u episode 1): a read_from row is not an object of the read-from table''s own columns but its position');
  perform t.refused('a source naming a key the table lacks', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"host": "x"}')))), 'a read_from row is not an object');
  perform t.refused('a source that is not an object', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), '["licensor"]')), 'a read_from row is not an object');
  perform t.refused('a kind outside the thirteen', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('archive')))), 'list 1 (u episode 1): new row for relation "episode_chapters_read_from" violates check constraint "episode_chapters_read_from_kind_check"');
  perform t.refused('a tells outside the three', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"tells": "everything"}')))), 'episode_chapters_read_from_tells_check');
  perform t.refused('a writer outside the five', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"written_by": "agent"}')))), 'episode_chapters_read_from_written_by_check');
  perform t.refused('an empty chapter', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"chapter": ""}')))), 'episode_chapters_read_from_words_check');
  perform t.refused('archived absent', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills') - 'archived'))), 'null value in column "archived"');
  perform t.refused('a day that is no day', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"read_on": "2026-02-30"}')))), 'list 1 (u episode 1)');
  perform t.refused('the same source twice', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('licensor', 'https://example.jp/1'), t.src('licensor', 'https://example.jp/1', '{"lineage": "again"}')))), 'episode_chapters_read_from_episode_key');
  perform t.say('no refused call wrote a row or a source', t.ids('u', 1) = held and t.sources('u', 1) = 'subtitle_track:-');
  -- the same page as a live page and as an archive's copy, or telling two things, is two sources
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')),
    jsonb_build_array(t.src('licensor', 'https://example.jp/1'), t.src('licensor', 'https://example.jp/1', '{"archived": true}'), t.src('licensor', 'https://example.jp/1', '{"tells": "episode"}'), t.src('licensor', 'https://example.jp/1', '{"chapter": "1"}')))));
  perform t.say('one page live and archived, telling two things, or tied to a chapter is four sources', (a->0->>'read_from_inserted')::int = 4);

  -- 15. the watch-position branch carries its own sources, apart from an episode's
  a := public.replace_episode_chapters(jsonb_build_array(t.w('u', 0.5, '[]', jsonb_build_array(t.r(9, 'manual'))) || jsonb_build_object('read_from', jsonb_build_array(t.src('my_viewing')))));
  perform t.say('a watch position''s sources stand on it, the episode''s untouched', (a->0->>'read_from_inserted')::int = 1
    and (select count(*) from public.episode_chapters_read_from where series_id = 'u' and watch_position = 0.5) = 1
    and (select count(*) from public.episode_chapters_read_from where series_id = 'u' and episode = 1) = 4);

  -- 16. the alone function: a position's sources replaced whole, its chapter rows untouched
  held := t.ids('u', 1);
  a := public.replace_episode_chapters_read_from('u', 1, null, jsonb_build_array(t.src('episode_writeup', 'https://blog.example/1', '{"tells": "episode"}'), t.src('stills', null, '{"tells": "episode", "chapter": "1"}')));
  perform t.say('alone: it answers the position, deleted 4, inserted 2', a = '{"series_id": "u", "episode": 1, "watch_position": null, "deleted": 4, "inserted": 2}'::jsonb);
  perform t.say('alone: the sources are the new ones, the chapter rows the same ids', t.sources('u', 1) = 'episode_writeup:https://blog.example/1,stills:-' and t.ids('u', 1) = held);
  a := public.replace_episode_chapters_read_from('u', null, 0.5, jsonb_build_array(t.src('stills', null, '{"tells": "episode"}')));
  perform t.say('alone: a watch position, deleted 1, inserted 1, the episode untouched', a = '{"series_id": "u", "episode": null, "watch_position": 0.5, "deleted": 1, "inserted": 1}'::jsonb and t.sources('u', 1) = 'episode_writeup:https://blog.example/1,stills:-');

  -- 17. what the alone function refuses, and that nothing is written
  perform t.refused_alone('alone: a position with no chapter rows', 'u', 7, null, jsonb_build_array(t.src('stills')), 'replace_episode_chapters_read_from (u episode 7): the position holds no row of episode_chapters');
  perform t.refused_alone('alone: a watch position with no chapter rows', 'u', null, 9.5, jsonb_build_array(t.src('stills')), '(u watch position 9.5): the position holds no row of episode_chapters');
  perform t.refused_alone('alone: an empty array', 'u', 1, null, '[]', 'rows must be a json array of at least one source');
  perform t.refused_alone('alone: an object for the rows', 'u', 1, null, t.src('stills'), 'rows must be a json array');
  perform t.refused_alone('alone: no rows', 'u', 1, null, null, 'rows must be a json array');
  perform t.refused_alone('alone: both positions', 'u', 1, 0.5, jsonb_build_array(t.src('stills')), 'sets both or neither');
  perform t.refused_alone('alone: neither position', 'u', null, null, jsonb_build_array(t.src('stills')), 'sets both or neither');
  perform t.refused_alone('alone: no series', null, 1, null, jsonb_build_array(t.src('stills')), 'no series');
  perform t.refused_alone('alone: a row naming its position', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"series_id": "u"}')), '(u episode 1): a row is not an object of the table''s own columns but its position');
  perform t.refused_alone('alone: a row naming the key', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"id": 1}')), 'a row is not an object');
  perform t.refused_alone('alone: a kind outside the thirteen', 'u', 1, null, jsonb_build_array(t.src('stills'), t.src('archive')), 'replace_episode_chapters_read_from (u episode 1): new row for relation "episode_chapters_read_from" violates check constraint "episode_chapters_read_from_kind_check"');
  perform t.refused_alone('alone: the same source twice', 'u', 1, null, jsonb_build_array(t.src('stills'), t.src('stills')), 'episode_chapters_read_from_episode_key');
  perform t.say('alone: no refused call changed a source or a row', t.sources('u', 1) = 'episode_writeup:https://blog.example/1,stills:-' and t.ids('u', 1) = held);

  -- 18. who may call the alone function, and with what rights
  perform t.say('alone: anon cannot execute it', not has_function_privilege('anon', 'public.replace_episode_chapters_read_from(text, integer, numeric, jsonb)', 'execute'));
  perform t.say('alone: authenticated cannot execute it', not has_function_privilege('authenticated', 'public.replace_episode_chapters_read_from(text, integer, numeric, jsonb)', 'execute'));
  perform t.say('alone: service_role can execute it', has_function_privilege('service_role', 'public.replace_episode_chapters_read_from(text, integer, numeric, jsonb)', 'execute'));
  perform t.say('alone: public holds no execute', not exists (select 1 from pg_proc p, aclexplode(p.proacl) x where p.proname = 'replace_episode_chapters_read_from' and x.grantee = 0));
  perform t.say('alone: it runs with the caller''s rights and an empty search path', (select not prosecdef and proconfig = array['search_path=""'] from pg_proc where proname = 'replace_episode_chapters_read_from'));
  perform t.say('one replace_episode_chapters stands, of one argument', (select count(*) = 1 and bool_and(pg_get_function_identity_arguments(oid) = 'lists jsonb') from pg_proc where proname = 'replace_episode_chapters'));
end $$;
