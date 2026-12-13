-- G1 as amended (Sean, RM58 call 8, 2026-12-12): a flag whose own condition is tested again and no longer
-- holds is closed by code as `resolved`, a status of its own; `confirmed` and `dismissed` stay Sean's.
-- lib/anchors.ts#resolveAfgFlags is the first writer of it. Adds one allowed value; no row changes.
alter table public.ingest_flags drop constraint if exists ingest_flags_status_check;
alter table public.ingest_flags add constraint ingest_flags_status_check
  check (status in ('open', 'confirmed', 'dismissed', 'resolved'));
