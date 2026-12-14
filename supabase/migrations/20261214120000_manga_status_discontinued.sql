-- RM79 (my word of 2026-12-14): "Discontinued" joins the source status
-- vocabulary: a source that stopped without an ending, not Finished and not on
-- Hiatus. The list mirrors MANGA_STATUS_VALUES in
-- scripts/ingest/lib/rulings/source-kinds.ts (T22), which is canonical. Only the
-- check is widened: no row changes here. A value is stored only through the
-- ruling map (SOURCE_STATUS_ENTRIES), on the resolve path, after a dry run.

alter table public.series drop constraint if exists series_manga_status_check;
alter table public.series add constraint series_manga_status_check check (
  manga_status in ('publishing', 'finished', 'hiatus', 'discontinued', 'none')
);
