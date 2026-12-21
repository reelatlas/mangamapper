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
-- the ids of a position's stored sources, as a plan reads them
create function t.srcids(s text, e integer) returns jsonb language sql as $$
  select coalesce(jsonb_agg(id order by id), '[]') from public.episode_chapters_read_from where series_id = s and episode = e $$;
create function t.lr(s text, e integer, replaces jsonb, rows jsonb, sources jsonb) returns jsonb language sql as $$
  select t.l(s, e, replaces, rows) || jsonb_build_object('read_from', sources, 'read_from_replaces', t.srcids(s, e)) $$;
create function t.sources(s text, e integer) returns text language sql as $$
  select string_agg(kind || ':' || coalesce(url, '-') || case when archived then ':archived' else '' end, ',' order by id) from public.episode_chapters_read_from where series_id = s and episode = e $$;
-- the alone function, held to what is stored now (as a plan just read it)
create function t.alone(s text, e integer, rows jsonb) returns jsonb language sql as $$
  select public.replace_episode_chapters_read_from(s, e, null, rows, t.ids(s, e), t.srcids(s, e)) $$;
-- the alone function refused, with these words in its message
create function t.refused_alone(name text, s text, e integer, w numeric, rows jsonb, held jsonb, repl jsonb, words text) returns void language plpgsql as $$
begin
  begin
    perform public.replace_episode_chapters_read_from(s, e, w, rows, held, repl);
  exception when others then
    perform t.say(name || case when sqlerrm like '%' || words || '%' then '' else ' (it said: ' || sqlerrm || ')' end, sqlerrm like '%' || words || '%');
    return;
  end;
  perform t.say(name || ' (it was not refused)', false);
end $$;

do $$
declare a jsonb; held jsonb; hs jsonb; m text := t.r(1, 'manual');
begin
  -- 10. the table: the thirteen words on episode_chapters.source_kind, RLS and its grants
  perform t.say('source_kind takes licensor since 20261217100000', (select pg_get_constraintdef(oid) like '%''licensor''%''stills''%' from pg_constraint where conname = 'episode_chapters_source_kind_check'));
  perform t.say('the read-from table has RLS on', (select relrowsecurity from pg_class where relname = 'episode_chapters_read_from'));
  perform t.say('the read-from table has its one policy, a public read', (select array_agg(polname::text) = array['public read episode_chapters_read_from'] and bool_and(polcmd = 'r') from pg_policy where polrelid = 'public.episode_chapters_read_from'::regclass));
  perform t.say('anon and authenticated read it and write nothing', has_table_privilege('anon', 'public.episode_chapters_read_from', 'select') and has_table_privilege('authenticated', 'public.episode_chapters_read_from', 'select')
    and not has_table_privilege('anon', 'public.episode_chapters_read_from', 'insert') and not has_table_privilege('authenticated', 'public.episode_chapters_read_from', 'delete'));
  perform t.say('service_role writes it', has_table_privilege('service_role', 'public.episode_chapters_read_from', 'insert'));
  perform t.say('chapter is the type episode_chapters.chapter is', (select format_type(atttypid, atttypmod) from pg_attribute where attrelid = 'public.episode_chapters_read_from'::regclass and attname = 'chapter')
    = (select format_type(atttypid, atttypmod) from pg_attribute where attrelid = 'public.episode_chapters'::regclass and attname = 'chapter'));

  -- 11. a list written with its sources: one call, the answer counts both
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 1, '[]', jsonb_build_array(t.r(1, 'manual'), t.r(2, 'manual')),
    jsonb_build_array(t.src('licensor', 'https://example.jp/1'), t.src('a_fan_wiki', 'https://w.example/1', '{"tells": "chapters", "archived": true, "chapter": 2}')))));
  perform t.say('a list with sources answers read_from_deleted 0, read_from_inserted 2', a = '[{"series_id": "u", "episode": 1, "watch_position": null, "deleted": 0, "inserted": 2, "read_from_deleted": 0, "read_from_inserted": 2}]'::jsonb);
  perform t.say('its sources stand in the order given', t.sources('u', 1) = 'licensor:https://example.jp/1,a_fan_wiki:https://w.example/1:archived');
  perform t.say('archived, read_on and the chapter are stored as given', (select bool_or(archived) and bool_and(read_on = date '2026-12-17') and max(chapter) = 2 from public.episode_chapters_read_from where series_id = 'u'));

  -- 12. the second blind read's case: a list of 2 and 3 with a source tied to chapter 2, rewritten as 50 and 51 with
  -- no read_from. The sources of a list that no longer stands do not survive it: they go in the same call, counted
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 2, '[]', jsonb_build_array(t.r(2, 'manual'), t.r(3, 'manual')), jsonb_build_array(t.src('stills', null, '{"chapter": 2}')))));
  perform t.refused('a list rewritten without read_from, its stored sources unread, is refused', jsonb_build_array(t.l('u', 2, t.ids('u', 2), jsonb_build_array(t.r(50, 'manual'), t.r(51, 'manual')))), 'list 1 (u episode 2): the sources stored were ids');
  a := public.replace_episode_chapters(jsonb_build_array(t.l('u', 2, t.ids('u', 2), jsonb_build_array(t.r(50, 'manual'), t.r(51, 'manual'))) || jsonb_build_object('read_from_replaces', t.srcids('u', 2))));
  perform t.say('a list rewritten without read_from takes its stored sources with it: read_from_deleted 1, inserted 0', a = '[{"series_id": "u", "episode": 2, "watch_position": null, "deleted": 2, "inserted": 2, "read_from_deleted": 1, "read_from_inserted": 0}]'::jsonb);
  perform t.say('and no chapter-2 source stands on the list of 50 and 51', t.sources('u', 2) is null);
  -- a position with no stored sources, its list giving neither key, is written and answered as before RM96
  a := public.replace_episode_chapters(jsonb_build_array(t.l('u', 2, t.ids('u', 2), jsonb_build_array(t.r(50, 'manual')))));
  perform t.say('with no stored sources, a list without read_from answers as before', a = '[{"series_id": "u", "episode": 2, "watch_position": null, "deleted": 2, "inserted": 1}]'::jsonb);
  perform t.refused('read_from_replaces not an array', jsonb_build_array(t.l('u', 2, t.ids('u', 2), jsonb_build_array(t.r(50, 'manual'))) || '{"read_from_replaces": 3}'), 'read_from_replaces not as an array of whole numbers');

  -- 13. given again, they are replaced whole, held to the ids the caller read
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 1, t.ids('u', 1), jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('subtitle_track', null, '{"tells": "episode"}')))));
  perform t.say('given again, the sources are replaced whole: deleted 2, inserted 1', (a->0->>'read_from_deleted')::int = 2 and (a->0->>'read_from_inserted')::int = 1 and t.sources('u', 1) = 'subtitle_track:-');

  -- 14. what is refused in a list's read_from, and that nothing of the call is written
  held := t.ids('u', 1);
  perform t.refused('read_from an empty array', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), '[]')), 'read_from, where given, is a json array of at least one source');
  perform t.refused('read_from an object', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), t.src('stills'))), 'read_from, where given, is a json array');
  perform t.refused('read_from a json null', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), 'null')), 'read_from, where given, is a json array');
  perform t.refused('read_from without read_from_replaces', jsonb_build_array(t.l('u', 1, held, jsonb_build_array(t.r(1, 'manual'))) || jsonb_build_object('read_from', jsonb_build_array(t.src('stills')))), 'gives read_from without the ids of the stored sources it replaces');
  perform t.refused('a stale read_from_replaces', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills'))) || '{"read_from_replaces": []}'), 'list 1 (u episode 1): the sources stored were ids');
  perform t.refused('a source naming its position', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"episode": 1}')))), 'list 1 (u episode 1): a read_from row is not an object of the read-from table''s own columns but its position');
  perform t.refused('a source naming a key the table lacks', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"host": "x"}')))), 'a read_from row is not an object');
  perform t.refused('a source that is not an object', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), '["licensor"]')), 'a read_from row is not an object');
  perform t.refused('a kind outside the thirteen', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('archive')))), 'list 1 (u episode 1): new row for relation "episode_chapters_read_from" violates check constraint "episode_chapters_read_from_kind_check"');
  perform t.refused('a tells outside the three', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"tells": "everything"}')))), 'episode_chapters_read_from_tells_check');
  perform t.refused('a writer outside the five', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"written_by": "agent"}')))), 'a source''s writer is not the writer of the list''s rows');
  perform t.refused('a source whose writer is not the rows'' writer (P8)', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"written_by": "afg"}')))), 'list 1 (u episode 1): a source''s writer is not the writer of the list''s rows (P8)');
  perform t.refused('a chapter that is not a chapter of the list''s rows', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"chapter": 99}')))), 'a source''s chapter is not a chapter of the list''s rows');
  perform t.refused('a chapter written as words', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"chapter": "1"}')))), 'a source''s chapter is not a number');
  perform t.refused('archived as a string', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"archived": "true"}')))), 'a source''s archived is not true or false');
  perform t.refused('archived absent', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills') - 'archived'))), 'a source''s archived is not true or false');
  perform t.refused('empty words in lineage', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"lineage": " "}')))), 'episode_chapters_read_from_words_check');
  perform t.refused('an empty url', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', '')))), 'episode_chapters_read_from_words_check');
  perform t.refused('a verdict from the root', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"verdict": "/private/tmp/v.json"}')))), 'episode_chapters_read_from_verdict_check');
  perform t.refused('a verdict that is a web address', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"verdict": "https://evil.example/x.json"}')))), 'episode_chapters_read_from_verdict_check');
  perform t.refused('a verdict that is a file address', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"verdict": "file:///etc/passwd"}')))), 'episode_chapters_read_from_verdict_check');
  perform t.refused('a verdict in a home folder', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"verdict": "~/x.json"}')))), 'episode_chapters_read_from_verdict_check');
  perform t.refused('a verdict that climbs out', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"verdict": "docs/../v.json"}')))), 'episode_chapters_read_from_verdict_check');
  perform t.refused('a day that is no day', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"read_on": "2026-02-30"}')))), 'list 1 (u episode 1)');
  perform t.refused('the same page twice, in other words', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('licensor', 'https://example.jp/1'), t.src('licensor', 'https://example.jp/1', '{"lineage": "again"}')))), 'episode_chapters_read_from_episode_page_key');
  perform t.refused('no page, the same words twice', jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')), jsonb_build_array(t.src('stills', null, '{"lineage": "0:40 to 6:40"}'), t.src('stills', null, '{"lineage": "0:40 to 6:40", "read_on": null}')))), 'episode_chapters_read_from_episode_words_key');
  perform t.say('no refused call wrote a row or a source', t.ids('u', 1) = held and t.sources('u', 1) = 'subtitle_track:-');
  -- one page live and archived, telling two things, tied to a chapter; and with no page, two windows told apart by their words
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 1, held, jsonb_build_array(t.r(1, 'manual')),
    jsonb_build_array(t.src('licensor', 'https://example.jp/1'), t.src('licensor', 'https://example.jp/1', '{"archived": true}'), t.src('licensor', 'https://example.jp/1', '{"tells": "episode"}'), t.src('licensor', 'https://example.jp/1', '{"chapter": 1}'),
      t.src('stills', null, '{"lineage": "0:40 to 6:40"}'), t.src('stills', null, '{"lineage": "12:00 to 18:00"}')))));
  perform t.say('a page live and archived, telling two things, tied to a chapter, and two windows by their words are six sources', (a->0->>'read_from_inserted')::int = 6);

  -- 15. the watch-position branch carries its own sources, apart from an episode's
  a := public.replace_episode_chapters(jsonb_build_array(t.w('u', 0.5, '[]', jsonb_build_array(t.r(9, 'manual'))) || jsonb_build_object('read_from', jsonb_build_array(t.src('my_viewing', null, '{"chapter": 9}')), 'read_from_replaces', '[]'::jsonb)));
  perform t.say('a watch position''s sources stand on it, the episode''s untouched', (a->0->>'read_from_inserted')::int = 1
    and (select count(*) from public.episode_chapters_read_from where series_id = 'u' and watch_position = 0.5) = 1
    and (select count(*) from public.episode_chapters_read_from where series_id = 'u' and episode = 1) = 6);

  -- 16. the alone function: a position's sources replaced whole, its chapter rows untouched
  held := t.ids('u', 1);
  a := t.alone('u', 1, jsonb_build_array(t.src('episode_writeup', 'https://blog.example/1', '{"tells": "episode"}'), t.src('stills', null, '{"tells": "episode", "chapter": 1}')));
  perform t.say('alone: it answers the position, deleted 6, inserted 2', a = '{"series_id": "u", "episode": 1, "watch_position": null, "deleted": 6, "inserted": 2}'::jsonb);
  perform t.say('alone: the sources are the new ones, the chapter rows the same ids', t.sources('u', 1) = 'episode_writeup:https://blog.example/1,stills:-' and t.ids('u', 1) = held);
  a := public.replace_episode_chapters_read_from('u', null, 0.5, jsonb_build_array(t.src('stills', null, '{"tells": "episode"}')), t.wids('u', 0.5),
    (select jsonb_agg(id) from public.episode_chapters_read_from where series_id = 'u' and watch_position = 0.5));
  perform t.say('alone: a watch position, deleted 1, inserted 1, the episode untouched', a = '{"series_id": "u", "episode": null, "watch_position": 0.5, "deleted": 1, "inserted": 1}'::jsonb and t.sources('u', 1) = 'episode_writeup:https://blog.example/1,stills:-');

  -- 17. what the alone function refuses, and that nothing is written
  hs := t.srcids('u', 1);
  perform t.refused_alone('alone: a position with no chapter rows', 'u', 7, null, jsonb_build_array(t.src('stills')), '[]', '[]', 'replace_episode_chapters_read_from (u episode 7): the position holds no row of episode_chapters');
  perform t.refused_alone('alone: a watch position with no chapter rows', 'u', null, 9.5, jsonb_build_array(t.src('stills')), '[]', '[]', '(u watch position 9.5): the position holds no row of episode_chapters');
  perform t.refused_alone('alone: an empty array', 'u', 1, null, '[]', held, hs, 'rows must be a json array of at least one source');
  perform t.refused_alone('alone: an object for the rows', 'u', 1, null, t.src('stills'), held, hs, 'rows must be a json array');
  perform t.refused_alone('alone: no rows', 'u', 1, null, null, held, hs, 'rows must be a json array');
  perform t.refused_alone('alone: both positions', 'u', 1, 0.5, jsonb_build_array(t.src('stills')), held, hs, 'sets both or neither');
  perform t.refused_alone('alone: neither position', 'u', null, null, jsonb_build_array(t.src('stills')), held, hs, 'sets both or neither');
  perform t.refused_alone('alone: no series', null, 1, null, jsonb_build_array(t.src('stills')), held, hs, 'no series');
  perform t.refused_alone('alone: no chapter_rows', 'u', 1, null, jsonb_build_array(t.src('stills')), null, hs, 'chapter_rows does not give the ids');
  perform t.refused_alone('alone: no replaces', 'u', 1, null, jsonb_build_array(t.src('stills')), held, '0', 'replaces does not give the ids');
  perform t.refused_alone('alone: a row naming its position', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"series_id": "u"}')), held, hs, '(u episode 1): a row is not an object of the table''s own columns but its position');
  perform t.refused_alone('alone: a row naming the key', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"id": 1}')), held, hs, 'a row is not an object');
  perform t.refused_alone('alone: a kind outside the thirteen', 'u', 1, null, jsonb_build_array(t.src('stills'), t.src('archive')), held, hs, 'replace_episode_chapters_read_from (u episode 1): new row for relation "episode_chapters_read_from" violates check constraint "episode_chapters_read_from_kind_check"');
  perform t.refused_alone('alone: the same page twice', 'u', 1, null, jsonb_build_array(t.src('licensor', 'https://a'), t.src('licensor', 'https://a', '{"lineage": "x"}')), held, hs, 'episode_chapters_read_from_episode_page_key');
  perform t.refused_alone('alone: a chapter that is not a chapter of the rows', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"chapter": 2}')), held, hs, '(u episode 1): a source''s chapter is not a chapter of the position''s rows');
  perform t.refused_alone('alone: archived as a number', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"archived": 1}')), held, hs, 'a source''s archived is not true or false');
  perform t.refused_alone('alone: an afg source over manual rows and a manual source (P8)', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"written_by": "afg"}')), held, hs, 'a source''s writer is not the writer of the position''s rows (P8)');
  perform t.refused_alone('alone: stale stored sources', 'u', 1, null, jsonb_build_array(t.src('stills')), held, '[]', '(u episode 1): the sources stored were ids');
  perform t.say('alone: no refused call changed a source or a row', t.sources('u', 1) = 'episode_writeup:https://blog.example/1,stills:-' and t.ids('u', 1) = held);
  -- the blind read's case: a dry run read the list (chapter 1) and its sources; the list is then rewritten as chapters
  -- 50 and 51; the call planned against the old rows is refused, and no chapter-1 source stands on the new list
  hs := t.srcids('u', 1);
  perform public.replace_episode_chapters(jsonb_build_array(t.l('u', 1, held, jsonb_build_array(t.r(50, 'manual'), t.r(51, 'manual'))) || jsonb_build_object('read_from_replaces', hs)));
  perform t.refused_alone('alone: a list rewritten since the plan read it', 'u', 1, null, jsonb_build_array(t.src('stills', null, '{"chapter": 1}')), held, hs, '(u episode 1): the rows stored were ids');
  perform t.say('alone: after it the rewritten list holds no source', t.sources('u', 1) is null);

  -- 18. who may call the alone function, and with what rights
  perform t.say('alone: anon cannot execute it', not has_function_privilege('anon', 'public.replace_episode_chapters_read_from(text, integer, numeric, jsonb, jsonb, jsonb)', 'execute'));
  perform t.say('alone: authenticated cannot execute it', not has_function_privilege('authenticated', 'public.replace_episode_chapters_read_from(text, integer, numeric, jsonb, jsonb, jsonb)', 'execute'));
  perform t.say('alone: service_role can execute it', has_function_privilege('service_role', 'public.replace_episode_chapters_read_from(text, integer, numeric, jsonb, jsonb, jsonb)', 'execute'));
  perform t.say('alone: public holds no execute', not exists (select 1 from pg_proc p, aclexplode(p.proacl) x where p.proname = 'replace_episode_chapters_read_from' and x.grantee = 0));
  perform t.say('alone: it runs with the caller''s rights and an empty search path', (select not prosecdef and proconfig = array['search_path=""'] from pg_proc where proname = 'replace_episode_chapters_read_from'));
  perform t.say('one replace_episode_chapters stands, of one argument', (select count(*) = 1 and bool_and(pg_get_function_identity_arguments(oid) = 'lists jsonb') from pg_proc where proname = 'replace_episode_chapters'));
  perform t.say('one replace_episode_chapters_read_from stands', (select count(*) = 1 from pg_proc where proname = 'replace_episode_chapters_read_from'));
end $$;

-- 19. RM96 piece 3 (20261217100400): `tells` may be not said. A null is taken by both functions; a word is still one of
-- the three; a null is one value in the unique indexes, so the same page twice with nothing said is still refused, and
-- the same page said and not said are two sources. Series 'u' episode 3 is new here
do $$
declare a jsonb; held jsonb;
begin
  perform t.say('tells may be empty since 20261217100400', (select not attnotnull from pg_attribute where attrelid = 'public.episode_chapters_read_from'::regclass and attname = 'tells'));
  a := public.replace_episode_chapters(jsonb_build_array(t.lr('u', 3, '[]', jsonb_build_array(t.r(3, 'manual')),
    jsonb_build_array(t.src('wikipedia', 'https://en.wikipedia.org/wiki/X', '{"tells": null}'), t.src('wikipedia', 'https://en.wikipedia.org/wiki/X', '{"tells": "episode"}')))));
  perform t.say('with its rows: a null tells and a word on one page are two sources', (a->0->>'read_from_inserted')::int = 2
    and (select count(*) filter (where tells is null) = 1 and count(*) = 2 from public.episode_chapters_read_from where series_id = 'u' and episode = 3));
  held := t.ids('u', 3);
  perform t.refused('with its rows: the same page twice, nothing said either time', jsonb_build_array(t.lr('u', 3, held, jsonb_build_array(t.r(3, 'manual')),
    jsonb_build_array(t.src('wikipedia', 'https://en.wikipedia.org/wiki/X', '{"tells": null}'), t.src('wikipedia', 'https://en.wikipedia.org/wiki/X', '{"tells": null, "lineage": "again"}')))), 'episode_chapters_read_from_episode_page_key');
  perform t.refused('with its rows: a tells outside the three, beside a null', jsonb_build_array(t.lr('u', 3, held, jsonb_build_array(t.r(3, 'manual')),
    jsonb_build_array(t.src('wikipedia', 'https://a', '{"tells": null}'), t.src('wikipedia', 'https://b', '{"tells": "link"}')))), 'episode_chapters_read_from_tells_check');
  perform t.refused('with its rows: a source that names no tells (an absent key, not a null)', jsonb_build_array(t.lr('u', 3, held, jsonb_build_array(t.r(3, 'manual')),
    jsonb_build_array(t.src('wikipedia', 'https://a') - 'tells'))), 'list 1 (u episode 3): a read_from row names no tells (null where it says none)');
  perform t.refused_alone('alone: a source that names no tells (an absent key, not a null)', 'u', 3, null, jsonb_build_array(t.src('stills', null, '{"tells": null}'), t.src('a_fan_wiki', 'https://w.example/3') - 'tells'), t.ids('u', 3), t.srcids('u', 3), '(u episode 3): a row names no tells (null where it says none)');
  a := t.alone('u', 3, jsonb_build_array(t.src('stills', null, '{"tells": null, "lineage": "0:40 to 6:40"}'), t.src('a_fan_wiki', 'https://w.example/3', '{"tells": null}')));
  perform t.say('alone: two sources that say nothing are taken as not said', a = '{"series_id": "u", "episode": 3, "watch_position": null, "deleted": 2, "inserted": 2}'::jsonb
    and (select bool_and(tells is null) from public.episode_chapters_read_from where series_id = 'u' and episode = 3));
  perform t.refused_alone('alone: no page, the same words twice, nothing said', 'u', 3, null, jsonb_build_array(t.src('stills', null, '{"tells": null, "lineage": "w"}'), t.src('stills', null, '{"tells": null, "lineage": "w"}')), t.ids('u', 3), t.srcids('u', 3), 'episode_chapters_read_from_episode_words_key');
  perform t.refused_alone('alone: a tells outside the three', 'u', 3, null, jsonb_build_array(t.src('stills', null, '{"tells": "everything"}')), t.ids('u', 3), t.srcids('u', 3), 'episode_chapters_read_from_tells_check');
  perform t.say('alone: no refused call changed a source', (select count(*) = 2 and bool_and(tells is null) from public.episode_chapters_read_from where series_id = 'u' and episode = 3));
end $$;

-- RM101 (2026-12-20, 20261220100000): story_weight is one of the row's columns, its words held by the table's check;
-- few_pages is no extent any more
do $$
declare a jsonb;
begin
  a := public.replace_episode_chapters(jsonb_build_array(t.l('u', 91, '[]', jsonb_build_array(t.r(7, 'manual'), t.r(8, 'manual', '{"extent": "partially_adapted", "pages_from": 1, "pages_to": 1, "story_weight": "glimpse"}')))));
  perform t.say('a row carries story_weight glimpse, written and read back', (select string_agg(coalesce(story_weight, '-'), ',' order by seq) from public.episode_chapters where series_id = 'u' and episode = 91) = '-,glimpse');
  perform t.refused('a story_weight outside the list is refused by the table', jsonb_build_array(t.l('u', 92, '[]', jsonb_build_array(t.r(7, 'manual', '{"story_weight": "sliver"}')))), 'episode_chapters_story_weight_check');
  perform t.refused('few_pages is refused as an extent', jsonb_build_array(t.l('u', 93, '[]', jsonb_build_array(t.r(7, 'manual', '{"extent": "few_pages", "pages_from": 1, "pages_to": 3}')))), 'episode_chapters_extent_check');
end $$;

-- RM78 step 4, piece 2 (my ruling of 2026-12-20, RULES.md line 23; 20261220200000): placement is one of the row's columns,
-- its two words held by the table's check; a row that leaves it out is written empty, never a default
do $$
declare a jsonb;
begin
  a := public.replace_episode_chapters(jsonb_build_array(t.l('u', 94, '[]', jsonb_build_array(t.r(7, 'manual'), t.r(8, 'manual', '{"placement": "in_order"}'), t.r(9, 'manual', '{"extent": "moved_scene", "placement": "out_of_order"}'), t.r(10, 'manual', '{"placement": null}')))));
  perform t.say('placement: a row carries in_order or out_of_order, written and read back; left out or null is empty', (select string_agg(coalesce(placement, '-'), ',' order by seq) from public.episode_chapters where series_id = 'u' and episode = 94) = '-,in_order,out_of_order,-');
  perform t.refused('placement: a word outside the two is refused by the table', jsonb_build_array(t.l('u', 95, '[]', jsonb_build_array(t.r(7, 'manual', '{"placement": "out_of_place"}')))), 'episode_chapters_placement_check');
  perform t.refused('placement: a row naming a column the table lacks is still refused', jsonb_build_array(t.l('u', 95, '[]', jsonb_build_array(t.r(7, 'manual', '{"placement_note": "x"}')))), 'a row is not an object of the table''s own columns');
  -- the contradiction (moved_scene in_order) is the writer's to refuse (lib/episode-chapters-write.ts#tableFaults), not the table's
  a := public.replace_episode_chapters(jsonb_build_array(t.l('u', 95, '[]', jsonb_build_array(t.r(7, 'manual', '{"extent": "moved_scene", "placement": "in_order"}')))));
  perform t.say('placement: the table itself takes moved_scene in_order (the lib refuses it before any call)', (select placement from public.episode_chapters where series_id = 'u' and episode = 95) = 'in_order');
  a := public.replace_episode_chapters(jsonb_build_array(t.l('u', 94, t.ids('u', 94), jsonb_build_array(t.r(7, 'manual', '{"placement": "out_of_order"}')))));
  perform t.say('placement: a list replaced whole takes its rows'' placement', (select string_agg(coalesce(placement, '-'), ',' order by seq) from public.episode_chapters where series_id = 'u' and episode = 94) = 'out_of_order');
end $$;
