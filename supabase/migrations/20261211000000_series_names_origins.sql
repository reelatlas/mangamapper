-- RM59, my yes of 2026-12-10: every series carries its romanized title and both its origins, under source-neutral
-- names (RM58, my note the same day: one shape for every source, so the UI reads a value the same way whatever
-- source it came from). title_romanized is the title in Latin letters (romaji for Japanese, pinyin for Chinese);
-- the countries are ISO 3166-1 alpha-2 codes, the anime's own and its source work's (a manga, a manhwa), null where
-- the source is unknown or there is none. Written by the resolvers through lib/names.ts#namesAndOrigins and
-- re-applied from staging by heal-names-origins.ts; the audit's names_origins_drift lists a row that differs.
alter table public.series
  add column if not exists title_romanized text,
  add column if not exists origin_country text,
  add column if not exists source_origin_country text;
alter table public.series
  add constraint series_origin_country_iso check (origin_country is null or origin_country ~ '^[A-Z]{2}$'),
  add constraint series_source_origin_country_iso check (source_origin_country is null or source_origin_country ~ '^[A-Z]{2}$');
comment on column public.series.title_romanized is 'RM59: the title in Latin letters (romaji, pinyin); from AniList title.romaji via lib/names.ts';
comment on column public.series.origin_country is 'RM59: the anime''s country of origin, ISO 3166-1 alpha-2';
comment on column public.series.source_origin_country is 'RM59: the source work''s country of origin, ISO 3166-1 alpha-2; null when unknown or none';
