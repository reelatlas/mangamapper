-- G58 amended 2026-12-19 (RM99): a resolve the resolver HOLDS by rule (a page the site serves under another show's
-- address, an empty page, a held adoption, a page under 60 % classified) was listed as anilist_resolve_debt every day.
-- A hold is a fact about one call of resolveSeries(slug), so it is recorded by that slug, in a table of its own: written
-- only by lib/resolve.ts#stampHeld, cleared only by lib/resolve.ts#clearHeld when a resolve of that slug runs to its end.
-- held_at is renewed by every held resolve; a hold not renewed in two days is debt again (lib/anilist-refresh.ts#holdStands).
create table public.ingest_resolve_holds (
  afl_slug text primary key,               -- the slug resolveSeries was called with
  reason text not null,                    -- lib/anilist-refresh.ts#RESOLVE_HOLDS
  held_at timestamptz not null default now()
);
alter table public.ingest_resolve_holds enable row level security;  -- service-role only
-- an internal pipeline table: no policy, and the default privileges' grants to the browser roles taken back (kit B11)
revoke all on public.ingest_resolve_holds from anon, authenticated;
