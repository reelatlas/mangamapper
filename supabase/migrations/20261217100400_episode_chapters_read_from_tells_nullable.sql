-- RM96 piece 3 (my call 79, 2026-12-17; the blind read of the back-fill): what a source tells may be NOT SAID. A
-- verdict rarely says whether a page states the episode-to-chapter link, what the pages hold or what the episode
-- shows; the back-fill set `mapping` by default on 11,678 of its 12,023 `mapping` rows, 3,380 of them Wikipedia pages,
-- and an honest gap beats a plausible guess (P6). So `tells` may be empty: null is "not said", and a word, where given,
-- is still one of the three (episode_chapters_read_from_tells_check is unchanged: a null passes a check, a word
-- outside the three does not). The four unique indexes are made again with `coalesce(tells, '')`, so a null is one
-- value there, as an empty chapter, site or lineage already is: the same page twice with nothing said is still refused.
-- The two functions (20261217100200, 20261217100300) are unchanged: they copy `tells` through jsonb_populate_record,
-- which gives a null for a null or an absent key, and the table's check judges a word. No row changes; the table holds
-- none yet. lib/episode-chapters.ts (READ_FROM_COLUMN_KINDS: tells nullable) is held to this by episode-chapters.test.ts.

alter table public.episode_chapters_read_from alter column tells drop not null;

drop index public.episode_chapters_read_from_episode_page_key;
drop index public.episode_chapters_read_from_episode_words_key;
drop index public.episode_chapters_read_from_watch_page_key;
drop index public.episode_chapters_read_from_watch_words_key;

create unique index episode_chapters_read_from_episode_page_key on public.episode_chapters_read_from
  (series_id, episode, coalesce(chapter, 'NaN'), coalesce(tells, ''), kind, coalesce(site, ''), url, archived) where episode is not null and url is not null;
create unique index episode_chapters_read_from_episode_words_key on public.episode_chapters_read_from
  (series_id, episode, coalesce(chapter, 'NaN'), coalesce(tells, ''), kind, coalesce(site, ''), archived, coalesce(lineage, '')) where episode is not null and url is null;
create unique index episode_chapters_read_from_watch_page_key on public.episode_chapters_read_from
  (series_id, watch_position, coalesce(chapter, 'NaN'), coalesce(tells, ''), kind, coalesce(site, ''), url, archived) where watch_position is not null and url is not null;
create unique index episode_chapters_read_from_watch_words_key on public.episode_chapters_read_from
  (series_id, watch_position, coalesce(chapter, 'NaN'), coalesce(tells, ''), kind, coalesce(site, ''), archived, coalesce(lineage, '')) where watch_position is not null and url is null;
