-- G58 amended 2026-12-19 (RM99): a resolve the resolver HOLDS by rule (no staged AFL page, an empty page, a held
-- adoption, a page under 60 % classified) left resolved_hash behind, so anilist_resolve_debt listed every hold as debt
-- (17 or 18 since 2026-12-12, none of them debt). The resolver now stamps the hold and the content it saw
-- (lib/resolve.ts#stampHeld); the census lists a hold on the staged content as anilist_resolve_held, never as debt.
alter table public.ingest_anilist_media
  add column if not exists held_reason text,
  add column if not exists held_hash text;
comment on column public.ingest_anilist_media.held_reason is 'G58: why the resolver last held its series by rule (page_not_staged, empty_page, adoption_held, sparse_classification) — written only by lib/resolve.ts#stampHeld, cleared by stampResolved';
comment on column public.ingest_anilist_media.held_hash is 'G58: the content_hash the resolver held — a hold of the content staged now when it equals content_hash; written only by lib/resolve.ts#stampHeld, cleared by stampResolved';
