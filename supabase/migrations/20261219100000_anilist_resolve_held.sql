-- G58 amended 2026-12-19 (RM99): a resolve the resolver HOLDS by rule (a page the site serves under another show's
-- address, an empty page, a held adoption, a page under 60 % classified) was listed as anilist_resolve_debt every day.
-- A hold is a fact about one call of resolveSeries(slug), so it is recorded by that slug, in a table of its own: written
-- only by lib/resolve.ts#stampHeld, cleared only by lib/resolve.ts#clearHeld when a resolve of that slug runs to its end.
-- held_at is renewed by every held resolve; a hold not renewed in two days is debt again (lib/anilist-refresh.ts#holdStands).
-- first_held_at is set when the row is made and never written again: the day the hold began, which the census prints.
create table public.ingest_resolve_holds (
  afl_slug text primary key,               -- the slug resolveSeries was called with
  reason text not null,                    -- lib/anilist-refresh.ts#RESOLVE_HOLDS
  held_at timestamptz not null default now(),        -- the last held resolve (renewed by each)
  first_held_at timestamptz not null default now(),  -- when the hold began (never written by stampHeld)
  constraint ingest_resolve_holds_reason_check check (reason in ('page_alias', 'empty_page', 'adoption_held', 'sparse_classification'))
);
alter table public.ingest_resolve_holds enable row level security;  -- service-role only
-- an internal pipeline table: no policy, and the default privileges' grants to the browser roles taken back (kit B11)
revoke all on public.ingest_resolve_holds from anon, authenticated;
grant select, insert, update, delete on table public.ingest_resolve_holds to service_role;
