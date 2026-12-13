-- Each cron opens its run under its own name (RM58 fix 7, 2026-12-12): the
-- refresh-mu function ran as 'resolve' and refresh-discovery as 'anilist', so
-- the MU job was counted with every healer and the discovery job shared a
-- source with refresh-anilist, told apart only by the note (rows d-7, d-8).
-- 'mu' and 'discovery' join the vocabulary; no existing row changes (the old
-- rows keep the name they ran under, their note says which job they were).
alter table public.ingest_runs drop constraint ingest_runs_source_check;
alter table public.ingest_runs add constraint ingest_runs_source_check
  check (source in ('afl', 'afg', 'anilist', 'resolve', 'mu', 'discovery'));
