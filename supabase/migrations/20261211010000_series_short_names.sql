-- RM60, my yes of 2026-12-10: the short forms fans use for a series ("JJK", "HxH"), stored alone so the app reads 72
-- short names instead of every synonym in every language (21 KB gzip a visit). Derived from series.synonyms by
-- lib/names.ts#shortNamesOf, the one formula every source's synonyms pass through (RM58); written by the resolvers
-- and re-applied by heal-names-origins.ts; the audit's names_origins_drift lists a row that differs.
alter table public.series
  add column if not exists short_names text[] not null default '{}';
comment on column public.series.short_names is 'RM60: the synonyms of two to six letters or digits (lib/names.ts#shortNamesOf), searched as abbreviations';
