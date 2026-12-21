# RM105 survey: how a series' airing status is written, refreshed and read

Read-only, from the working tree at main dfd11750 (2026-12-21). No script run, no database read. The database facts in the brief are taken as given and are not re-checked here. Paths are relative to `/Users/sean/Projects/mangamapper`.

## 1. Every code path that writes status, aired_episodes, total_episodes, next_airing_at, start_date, end_date

### a. `chainStatus` (the one status rule for chains)
- RELEASING anywhere → `airing`, else NOT_YET_RELEASED → `upcoming`, else HIATUS → `hiatus`, else `finished`, over whatever set of statuses it is handed. `scripts/ingest/lib/resolve.ts:274-275`
- Two callers: `chain.ts#aggregate` (the whole chain) and `stitchedVolatileUpdate` (the ranged components only). `scripts/ingest/lib/chain.ts:193-194`, `scripts/ingest/lib/resolve.ts:287,296`

### b. `aggregate(chain, …)` (pure; builds a full series row)
- status = `chainStatus` over every media in `chain`, ranged or not. `scripts/ingest/lib/chain.ts:193-194,233`
- aired_episodes = the sum of `aired(m)` over the chain; `aired` = `nextAiringEpisode.episode - 1`, else `episodes ?? 0`. `scripts/ingest/lib/chain.ts:57-58,250`
- total_episodes = the sum of `episodes` only if every member has one, else null. `scripts/ingest/lib/chain.ts:196,249`
- next_airing_at = the first RELEASING member's `nextAiringEpisode.airingAt`. `scripts/ingest/lib/chain.ts:192,251-253`
- start_date = the head's (chain[0]) start; end_date = the tail's end only when status is `finished`, through `windowedEnd`. `scripts/ingest/lib/chain.ts:237-246`
- It writes nothing itself. The callers that upsert its row: stitch.ts, reconcile-structure.ts, afg-extend.ts, afg-expansion.ts, lib/seed.ts. `scripts/ingest/stitch.ts:156,190`, `scripts/ingest/reconcile-structure.ts:95,108`, `scripts/ingest/afg-extend.ts:138,151`, `scripts/ingest/afg-expansion.ts:170,194`, `scripts/ingest/lib/seed.ts:118,127`
- Every one of those callers is an EVENT roster entry, run by hand on a trigger: afg-expansion `scripts/ingest/rosters.ts:66`, reconcile-structure `:103`, stitch `:104`, seed `:105`, afg-extend `:106`.

### c. `stitchedVolatileUpdate` / `planStitchedVolatile` / `refreshStitchedVolatile`
- `planStitchedVolatile` reads only components whose `episode_start` is not null: `.not('episode_start', 'is', null)`; the comment says order-only components "NEVER count toward aired/totals". `scripts/ingest/lib/resolve.ts:325-329`
- No ranged component → returns null and nothing is written. `scripts/ingest/lib/resolve.ts:330,359`
- The media are each ranged component's staged raw (`ingest_anilist_media`). `scripts/ingest/lib/resolve.ts:334-338`
- `stitchedVolatileUpdate`: status = `chainStatus` of those media's statuses (so an unranged component's status is not in the set). `scripts/ingest/lib/resolve.ts:287,296`
- aired/total summed over the same media, then episode floor and community cap. `scripts/ingest/lib/resolve.ts:290-295`
- start_date from the row's head media (`i.head`), else media[0]; end_date from the last ranged media only when status is `finished`. `scripts/ingest/lib/resolve.ts:303-304`
- next_airing_at from the first RELEASING media among the ranged ones. `scripts/ingest/lib/resolve.ts:288,310-312`
- `refreshStitchedVolatile` updates the series row with the whole patch, then stamps the ranged components resolved. `scripts/ingest/lib/resolve.ts:357-363`
- Its one caller: the AniList refresh loop, for a series in `volatile` mode. `scripts/ingest/lib/anilist-refresh.ts:159`

### d. `resolveSeries(runId, slug)`
- Holds return before any series write: no staged page with an alias flag, an empty page, a held adoption, a sparse page. `scripts/ingest/lib/resolve.ts:668-672,687-691,698-702,801-813`
- Stitched branch: a series found by `afl_slug` with more than one component (`compCount > 1`). `scripts/ingest/lib/resolve.ts:707-713`
- The stitched branch's series write is `standingSourceWrite(...)` plus `updated_at`, nothing else. `scripts/ingest/lib/resolve.ts:754-757`
- `standingSourceWrite` holds the source (manga) status and the chapter and volume totals only. `scripts/ingest/lib/resolve.ts:381-386`
- So the stitched branch writes none of status, aired, total, next_airing_at, start_date, end_date, and then stamps the head media resolved. `scripts/ingest/lib/resolve.ts:754-759`
- The comment above the branch says it leaves "the aggregate to the next stitch run". `scripts/ingest/lib/resolve.ts:704-706`
- Single-component branch: status = `STATUS_MAP[media.status] ?? 'finished'` of the AFL page's one AniList media. `scripts/ingest/lib/resolve.ts:617-623,845`
- Same branch: start/end from that media (end windowed), total = `media.episodes`, aired = `nextAiringEpisode.episode - 1` else `episodes ?? aflMax`, next_airing_at from `nextAiringEpisode`, then floor, cap and upsert. `scripts/ingest/lib/resolve.ts:793-795,848-856,886-889`
- Same branch: upserts the season_order 1 component with its span from `planComponents`. `scripts/ingest/lib/resolve.ts:920-929`
- Callers: the hourly AFL edge, when a page's content changed. `supabase/functions/_src/refresh-afl.ts:73`
- Callers: the daily AniList loop in `afl` mode. `scripts/ingest/lib/anilist-refresh.ts:159`
- Callers: backfill.ts (PULL standard) `scripts/ingest/backfill.ts:115`, refix.ts (event) `scripts/ingest/refix.ts:96`, rebuild.ts (event) `scripts/ingest/rebuild.ts:31`.
- Callers: heal-source-kinds.ts (HEAL standard), only when a ruled manga link differs. `scripts/ingest/heal-source-kinds.ts:63-67`

### e. The schedules
- `refresh-anilist-daily` '10 8 * * *' and `refresh-afl-hourly` '40 * * * *'. `supabase/migrations/20260823150000_refresh_cron.sql:40,46`
- No `unschedule` in any migration (grep of `supabase/migrations/*.sql` returned nothing).
- The AniList edge runs `refreshAniList` with a budget of 40 resolves and 110 s. `supabase/functions/_src/refresh-anilist.ts:24-25,33`
- refresh-mu writes only `latest_known_chapters` and `updated_at` to series. `supabase/functions/_src/refresh-mu.ts:75-81`
- refresh-afg and refresh-discovery: a grep for the six fields found no series write in them (`supabase/functions/_src/refresh-afg.ts`, `refresh-discovery.ts`).

### f. The other writers of the six fields
- reconcile-structure.ts writes aired/total floors (lines 51, 67) and the full `aggregate` row (line 108); see §4. `scripts/ingest/reconcile-structure.ts:51,67,108`
- stitch.ts upserts the `aggregate` row (status from the whole override or walked chain) and rewrites the components. `scripts/ingest/stitch.ts:156,190,213`
- stitch.ts deletes the old series row when its id differs from the new one. `scripts/ingest/stitch.ts:189`
- seed (script → `lib/seed.ts#seedSeries`) upserts the `aggregate` row of the ruled chain, visibility `staged`, then `writeComponents`. `scripts/ingest/seed.ts:25`, `scripts/ingest/lib/seed.ts:114-130`
- A history/research one-off writes aired/total by hand (Yu-Gi-Oh 5D's 154); it is outside the rosters. `scripts/ingest/research/batch19/apply-5ds.ts:45`
- No SQL migration updates `series.status`; the one series `update` found in SQL sets `manga_status`. `supabase/migrations/20260826000000_source_kinds.sql:21`

## 2. How an unranged `season` component comes to exist, and how it gains a range

- Components are written in only two places: `writeComponents` (delete all of the series' rows, then insert the plan) and `resolveSeries`' season_order 1 upsert. `scripts/ingest/lib/chain.ts:301-304`, `scripts/ingest/lib/resolve.ts:921-929`
- `writeComponents` builds members with `aired(m)` and `kind = KIND_BY_FORMAT[format] ?? 'season'` (TV → `season`). `scripts/ingest/lib/chain.ts:27-31,292`
- The planner gives `episode_start` null when `m.aired > 0` is false. `scripts/ingest/lib/structure-plan.ts:41`
- It gives `episode_end` null unless aired > 0 and `closed`. `scripts/ingest/lib/structure-plan.ts:42`
- So a TV season with nothing aired at write time (aired = `nextAiringEpisode.episode - 1` = 0, or no next episode and `episodes` null) is stored as an unranged `season` row. `scripts/ingest/lib/chain.ts:57-58`, `scripts/ingest/lib/structure-plan.ts:41-42`
- A second way: order-only extras are planned with null start and end and `kind: 'season'`. `writeComponents` replaces the kind with the media's format kind only when the label is null and the id is an extra. `scripts/ingest/lib/structure-plan.ts:48-50`, `scripts/ingest/lib/chain.ts:295-299`
- None of the four override entries among the seven carries `extras`: blue-box `scripts/ingest/lib/rulings/override-chains.ts:426`, aoashi `:436`, black-clover `:456`, ace-diamond-act-ii `:466`.
- The override entries list the future season and say "the series flips to 'upcoming'": blue-box [170942, 189123] `override-chains.ts:426`, aoashi [134732, 191788] `:436`, black-clover [97940, 195604] `:456`, ace-diamond-act-ii [105749, 177634, 213658] `:466`.
- Consumer: stitch.ts takes every entry with `ruledExtent` as a standing candidate unless `structureMatches`. `scripts/ingest/stitch.ts:87-94`
- `structureMatches` wants every `ids` member numbered (`orderOnly: false`), and reads a stored row with `episode_start == null` as order-only. `scripts/ingest/stitch.ts:53-59`
- So, read from the code, a ruled chain whose last season is stored unranged does not match, and is a candidate on every stitch run. `scripts/ingest/stitch.ts:58-59,89-93`
- A stitch of a candidate takes the chain from `override.ids` through `getMedia` (staging first), upserts `aggregate`'s row and calls `writeComponents`, which re-plans the spans from the aired counts at that moment. `scripts/ingest/stitch.ts:120-122,156,190,213`, `scripts/ingest/lib/chain.ts:37-43`
- The no-AFL key: an override keyed by a series id with no staged AFL page takes the `noAfl` path. `scripts/ingest/stitch.ts:108-117,161-163`
- magic-knight-rayearth-2026 and toaru-anbu-no-item are `series` rulings with a one-id chain (178868; 186742). `scripts/ingest/lib/rulings/discovery.ts:595,604`
- seed plans those from `ruling.chain` and writes `writeComponents(p.slug, p.media, null)`; a not-yet-aired TV entry plans unranged by the rule above. `scripts/ingest/lib/seed.ts:63-64,130`
- What gives a stored unranged season a range later: only a caller of `writeComponents` or `planComponents` re-planning it.
- Those callers: stitch, reconcile-structure, afg-extend, afg-expansion, seed (all event entries) `scripts/ingest/rosters.ts:66,103-106`.
- Those callers also include heal-structure (a standard HEAL entry) `scripts/ingest/rosters.ts:90`, but it loops over `RULED_STRUCTURE` entries only (`scripts/ingest/heal-structure.ts:24`); none of the seven ids appears in `scripts/ingest/lib/rulings/structure.ts` (grep, no match).
- `resolveSeries`' component upsert runs only on the single-component branch, and only for season_order 1. `scripts/ingest/lib/resolve.ts:713,920-929`
- The daily loop and the volatile refresh write no component row (none of the component write sites is in `anilist-refresh.ts` or `resolve.ts:284-363`).

## 3. The four shapes through resolveInputsOf and the daily refresh

The rule that decides the mode:
```
const ranged = s.comps.filter((c) => c.ranged).map((c) => c.anilistId);
if (s.aflSlug && ranged.length <= 1) return s.headId != null ? { …, inputs: [s.headId], mode: 'afl' } : { …, inputs: [], mode: 'none' };
return { …, inputs: ranged, mode: ranged.length ? 'volatile' : 'none' };
```
`scripts/ingest/lib/anilist-refresh.ts:35-37`; ranged = `episode_start != null` `scripts/ingest/lib/anilist-refresh.ts:126`.

- Every component's media is fetched and staged daily (`allIds` takes every component), so staging stays current for unranged seasons. `scripts/ingest/lib/anilist-refresh.ts:129,131,149`
- A series is queued only if one of its inputs' fresh structural hash differs from its `resolved_hash` (or `--all`, the local script only). `scripts/ingest/lib/anilist-refresh.ts:140`
- The structural hash keeps `status` and `nextAiringEpisode`; it drops only scores, popularity, favourites, trending and a part of tags and relations. `scripts/ingest/lib/anilist.ts:182-188`
- `none` series are skipped before the queue. `scripts/ingest/lib/anilist-refresh.ts:137`
- Dispatch: `afl` → `resolveSeries(slug)`, else `refreshStitchedVolatile(id)`. `scripts/ingest/lib/anilist-refresh.ts:159`

**Shape A: an AFL slug, one ranged and one unranged season (black-clover, aoashi)**
- ranged.length = 1 and aflSlug set → mode `afl`, inputs `[headId]` (series.anilist_id). `scripts/ingest/lib/anilist-refresh.ts:36`
- The unranged season is not an input, so its change does not queue the series; only the head's change does. `scripts/ingest/lib/anilist-refresh.ts:138-140`
- When queued (head change, or an AFL page change hourly), `resolveSeries` finds 2 components and takes the stitched branch, which writes no status. `scripts/ingest/lib/resolve.ts:713,754-757`
- No scheduled path moves status for this shape. Nor aired, total, next_airing_at, start or end.

**Shape B: an AFL slug, several ranged and one unranged (ace-of-the-diamond-act-ii, tokyo-revengers)**
- ranged.length ≥ 2 → falls to line 37 → mode `volatile`, inputs = the ranged ids only. `scripts/ingest/lib/anilist-refresh.ts:37`
- A ranged input's hash change queues it; the unranged season's does not. `scripts/ingest/lib/anilist-refresh.ts:138-140`
- `refreshStitchedVolatile` computes status from the ranged media only. All FINISHED here (per the brief), so it writes `finished`. `scripts/ingest/lib/resolve.ts:327-328,296`
- The hourly AFL path → `resolveSeries` → stitched branch → no status. `scripts/ingest/lib/resolve.ts:713,754-757`
- A scheduled path does write status for this shape, but cannot read the unranged season, so it can only write `finished` while that season stays unranged.

**Shape C: no AFL slug, one ranged and one unranged (blue-box)**
- aflSlug null → line 37 → mode `volatile`, inputs = [the one ranged id]. `scripts/ingest/lib/anilist-refresh.ts:37`
- A test pins this mode for a seeded one-ranged series. `scripts/ingest/lib/anilist-refresh.test.ts:31-33`
- Status written = `chainStatus` of the ranged season alone (FINISHED → `finished`). `scripts/ingest/lib/resolve.ts:296`
- The unranged season's change does not queue it. No AFL path exists for it.
- A scheduled path writes status, and cannot reach the RELEASING season while it is unranged.

**Shape D: no AFL slug, a single unranged season (magic-knight-rayearth-2026, toaru-anbu-no-item)**
- ranged = [] and aflSlug null → mode `none`. `scripts/ingest/lib/anilist-refresh.ts:37`
- A test pins `none` for exactly this shape. `scripts/ingest/lib/anilist-refresh.test.ts:34-37`
- Skipped at `if (inp.mode === 'none') continue;`. `scripts/ingest/lib/anilist-refresh.ts:137`
- Even if called, `planStitchedVolatile` returns null with no ranged component. `scripts/ingest/lib/resolve.ts:330`
- No scheduled path writes anything to these rows; the stored `upcoming` is what `aggregate` gave at seed time (NOT_YET_RELEASED → `upcoming`). `scripts/ingest/lib/resolve.ts:275`, `scripts/ingest/lib/seed.ts:118`
- The census's resolve-debt list builds its inputs with the same `resolveInputsOf`, so these rows can never be debt. `scripts/ingest/audit-discovery.ts:158,163-166`

**The event paths that would move status for shapes A-C (read, not run)**
- stitch.ts on a candidate writes `aggregate`'s status over the whole chain, the RELEASING season included → `airing`, and re-plans the spans. `scripts/ingest/stitch.ts:156,190,213`, `scripts/ingest/lib/chain.ts:193-194`
- reconcile-structure does the same, but only for a series whose top episode number outruns max(component end, total, aired). `scripts/ingest/reconcile-structure.ts:43-44,95,108,110`

## 4. scripts/ingest/reconcile-structure.ts, whole

### Writes, in order
1. `startRun('resolve')`, an `ingest_runs` row. `scripts/ingest/reconcile-structure.ts:18`, `scripts/ingest/lib/db.ts:60`
2. For each series with episode rows, an anilist_id, and `epMax > max(compEnd, total, aired)`. `scripts/ingest/reconcile-structure.ts:40-44`
3. If `EXTRAS_ADOPTED` has it: `series.update` of the floored aired/total and updated_at, no walk. `scripts/ingest/reconcile-structure.ts:48-54`
4. Else `walkChain` (its `getMedia` fetches from AniList and stages on a staging miss). `scripts/ingest/reconcile-structure.ts:57-58`, `scripts/ingest/lib/chain.ts:37-48`
5. No progress (`chainAired <= covered`) and overshoot ≤ 2: `series.update` of the floor, then `ingest_flags.update({status:'dismissed', resolved_at})` on every open `count_mismatch` keyed by the series id. `scripts/ingest/reconcile-structure.ts:63-75`
6. No progress and overshoot > 2: nothing. `scripts/ingest/reconcile-structure.ts:77`
7. Chain empty, ambiguous or off by more than 2 (and not lag): `fileFlagOnce(... 'count_mismatch')`, nothing else written. `scripts/ingest/reconcile-structure.ts:80-91`
8. Rebuild: `stageAniList` for every chain media. `scripts/ingest/reconcile-structure.ts:94`
9. Rebuild: `series.upsert` of the full `aggregate` row (id re-keyed to the stored id, title kept, scope, floor). `scripts/ingest/reconcile-structure.ts:95-109`
10. Rebuild: `writeComponents`, which deletes all of the series' components and inserts the new plan. `scripts/ingest/reconcile-structure.ts:110`, `scripts/ingest/lib/chain.ts:301-304`
11. Rebuild: `ingest_flags.update({status:'dismissed'})` on open `count_mismatch` keyed by the id or the afl_slug. `scripts/ingest/reconcile-structure.ts:111-116`
12. `finishRun`. `scripts/ingest/reconcile-structure.ts:126`

- An error in one series is caught and listed; the loop goes on. `scripts/ingest/reconcile-structure.ts:121-123`
- Scope is read by `s.afl_slug ?? s.id`, while `readScope` is keyed by series id "since 2026-09-03". `scripts/ingest/reconcile-structure.ts:100`, `scripts/ingest/lib/resolve.ts:57-61`

### Preview, scope, flags
- The script never reads `--dry-run` and prints no plan of its own; the roster entry has no `dryRun` field. `scripts/ingest/reconcile-structure.ts:1-135`, `scripts/ingest/rosters.ts:103`
- `--dry-run` on argv does set `DRY_RUN` in lib/db. The client then refuses every non-GET (`readOnlyFetch`), `startRun` returns id 0 and `fileFlag` prints. `scripts/ingest/lib/db.ts:20,24,61-63,97-99`, `scripts/ingest/lib/dry-run.ts:19-33`
- Under that client, the writes at lines 51, 67 and 68-73 do not check `error` and their "ADOPTED" / "FLOORED" lines still print. Line 108 checks and throws, which lands as an ERROR line. `scripts/ingest/reconcile-structure.ts:51-53,67-75,108-109,121-122`
- How supabase-js reports a rejected fetch (a returned error or a throw) is not read here (see Not established).
- There is no `--only` or series argument: the loop takes every series. `scripts/ingest/reconcile-structure.ts:30-40`
- The flags it dismisses are matched by kind, series key and status only, not by source. Other writers file `count_mismatch` under the series id too: audit-manga-coverage (sources `resolve`, `mangaupdates`) and scopes-apply. `scripts/ingest/reconcile-structure.ts:68-73,111-116`, `scripts/ingest/audit-manga-coverage.ts:91,118,169,180`, `scripts/ingest/scopes-apply.ts:29`

### Against the ledger as it reads today
- G1 says a flagged change is HELD. Write 7 files the flag and writes nothing else for that series, which agrees. G1: "is written to ingest_flags and the associated change is HELD". `docs/rules.md:2775`, `scripts/ingest/reconcile-structure.ts:80-91`
- G1 forbids a writer to dismiss. Writes 5 and 11 set `status: 'dismissed'`, which disagrees. G1: "A writer never dismisses a flag: a flag whose own condition is tested again and no longer holds is closed by code as `resolved`, a status of its own … confirmed and dismissed are Sean's alone." `docs/rules.md:2775`, `scripts/ingest/reconcile-structure.ts:70,113`
- Writes 5 and 11 also close flags whose own condition the run did not test (other sources' `count_mismatch`). G1: "only when that condition was truly tested in the run". `docs/rules.md:2775`
- P40 on deleting a series: reconcile-structure deletes no series row (re-key to the stored id, then upsert), which agrees. P40: "A `series` row is deleted by exactly one path — rebuild.ts … and by no audit, healer or puller". `docs/rules.md:4538`, `scripts/ingest/reconcile-structure.ts:96,108`
- P40 on event scripts: "An EVENT roster script runs only on its trigger, after it has been read, dry-run first where it has one — and a script with no dry-run is never assumed to have one". The script has no dry run of its own, so P40 reads it as one to run only after reading it, with no dry-run assumed. `docs/rules.md:4538`, `scripts/ingest/rosters.ts:103`
- P40 says nothing on component rows; write 10 deletes and reinserts `series_components`. `docs/rules.md:4538`, `scripts/ingest/lib/chain.ts:301`
- A48: reconcile-structure writes no `chapter_anchors` row and calls no anchor sync, so A48 ("A re-derive never removes a stored anchor without a flag that names it … syncAnchors compares …") is not engaged by any of its writes. `docs/rules.md:981`, `scripts/ingest/reconcile-structure.ts:13-15`
- No migration declares a foreign key onto `series_components` (grep of `supabase/migrations/*.sql` for "references.*series_components": none), so the component delete cascades to nothing found.
- Seen in passing, not asked: stitch.ts also sets flags `dismissed` and deletes a series row when the id changes. `scripts/ingest/stitch.ts:189,215-220`

## 5. What the app shows

- The list query selects `SERIES_COLS`, which holds `status`, `aired_episodes`, `total_episodes` but not `next_airing_at`, `start_date` or `end_date`. `src/data/catalog/assemble.ts:56-57`
- The list can filter on status and sort on `start_date` desc (server side). `src/data/catalog/supabaseSource.ts:134-137`
- The homepage calls it with `status: 'all'` and `sortBy: 'popularity'`, so neither is used there. `src/pages/Index.tsx:65`
- `next_airing_at`, `start_date` and `end_date` appear nowhere else in src but the generated types. `src/integrations/supabase/types.ts:857,874,885`; grep of `src/`
- The row is mapped to `currentEpisode = aired_episodes`, `totalEpisodes = total_episodes`, `status`. `src/data/catalog/assemble.ts:206-208`
- The mapping summary takes `aired = max(aired_episodes, top episode row)`. `src/data/catalog/assemble.ts:288`
- Anchors past `aired_episodes` get no synthesized row. `src/data/catalog/assemble.ts:141`
- Only a `finished` series without anchors gets a position from its totals; any other status stays pending. `src/data/catalog/assemble.ts:330-335`
- `StatusChip` prints the status word itself, colored: airing green, hiatus amber, upcoming its own hue, finished muted. `src/components/StatusChip.tsx:15-34`
- Seat: the catalog field's row, wide screens only. A non-finished status gets `data-news` and `status-glow` and stays brighter. `src/interfaces/field/CatalogField.tsx:613,692-700,260-268`
- Seat: the expanded card. `src/components/AnimeCard.tsx:186`, opened from `src/interfaces/field/CatalogField.tsx:999`
- Seat: the detail page at `/anime/:id`. `src/pages/AnimeDetail.tsx:107`, `src/App.tsx:45`
- The card's years: `airing` prints "first–" (open range); other statuses print first–last from episode air dates. `src/components/AnimeCard.tsx:29-38`
- The detail page's "episodes" stat is `currentEpisode` (aired), and the episode list counts to it. `src/pages/AnimeDetail.tsx:156,224,266`
- The position row prints `ep:` and the total from `totalEpisodes`. `src/components/InlinePositionRow.tsx:118-120`
- The lookup's episode field is editable only when `airedEpisodes > 0`, and starts at it. `src/hooks/usePositionLookup.ts:83-87`, `src/components/AnimeCard.tsx:64-78`

## 6. Tests and census classes

### Tests
- `resolveInputsOf (G58 — exactly what the resolvers read)` covers: an AFL slug with one ranged → afl; stitched → ranged only; no AFL with one ranged → volatile; one unranged with no slug → none. No case has an AFL slug with one ranged plus one unranged. `scripts/ingest/lib/anilist-refresh.test.ts:23-38`
- `refreshAniList: the loop counts a hold apart…` `scripts/ingest/lib/anilist-refresh.test.ts:103`
- `stitchedVolatileUpdate: the patch carries the source status and the totals (G61)`; one case expects `status: 'finished'`. `scripts/ingest/lib/resolve-volatile.test.ts:39,42`
- `refreshStitchedVolatile: the writer, over an in-memory database (G61)` `scripts/ingest/lib/resolve-volatile.test.ts:149`
- `resolveSeries' stitched branch: the writer, over an in-memory database (G61)` `scripts/ingest/lib/resolve-volatile.test.ts:196`
- `a failed scope read is not "no scope"…` `scripts/ingest/lib/resolve-volatile.test.ts:241`
- `resolveSeries records each hold by its slug (RM99)` and two more hold blocks. `scripts/ingest/lib/resolve-holds.test.ts:49,88,116`
- `planComponents (I39)`; one case has an unclosed member and an aired-0 member. `scripts/ingest/lib/structure.test.ts:9,28`
- `walkChain: the same chain from any entry` `scripts/ingest/lib/chain-walk.test.ts:69`
- No test file names `chainStatus`, and no describe block is about `aggregate`, `writeComponents`, stitch.ts or reconcile-structure.ts (grep of describe lines in the test files that mention these functions).

### Census classes that read status or airing state
- `anilist_resolve_debt` (violation): a resolve input from `resolveInputsOf` whose staged hash is not its resolved hash past a day. Unranged components are never inputs. `scripts/ingest/lib/census-kinds.ts:14`, `scripts/ingest/audit-discovery.ts:158-166,200`
- `anilist_resolve_held` (listing): the resolver's hold rows. `scripts/ingest/lib/census-kinds.ts:16`, `scripts/ingest/audit-discovery.ts:201`
- `halo_airing` / `seed_airing` (queue): unowned or seed candidates by their staged AniList status (RELEASING first). They are not about stored rows. `scripts/ingest/lib/census-kinds.ts:14`, `scripts/ingest/audit-discovery.ts:169-171,203-204`
- `integrity_eps_beyond_total`: the top episode number above max(total, component end, aired). It is reconcile-structure's trigger. `scripts/ingest/audit-ui-truth.ts:1030-1035`, `scripts/ingest/rosters.ts:103`
- `integrity_total_beyond_eps`: `status === 'finished'` and aired above the row count. `scripts/ingest/audit-ui-truth.ts:1040-1042`
- `pending_airing_no_anchor` (listing): no anchor, canon rows, status not finished. `scripts/ingest/audit-ui-truth.ts:1107`, `scripts/ingest/lib/census-kinds.ts:63`
- `pending_finished_no_totals` (listing): finished, no anchor, no total chapters. `scripts/ingest/audit-ui-truth.ts:1111`, `scripts/ingest/lib/census-kinds.ts:63`
- `permanence_candidate` / `permanence_violation`: the verdict returns "anime <status>" for any non-finished row. `scripts/ingest/audit-ui-truth.ts:1295,1306-1310`
- No census class compares `series.status` with the staged status of every component. A grep for `chainStatus` / `STATUS_MAP` in audit-ui-truth.ts, audit-discovery.ts, census-kinds.ts and census-checks.ts found none.

## Not established
- Each of the seven's stored `afl_slug` and `anilist_id` values, and whether the override keys (`black-clover`, `aoashi`, `ace-diamond-act-ii`) equal the stored slugs. stitch.ts finds by `afl_slug = key`, then by `id = key` (`scripts/ingest/stitch.ts:44-45,161-163`). A read of `series` settles it.
- Which writer and run made tokyo-revengers' unranged component. It has no override entry; a walk stops once the target is covered (`scripts/ingest/lib/chain.ts:93`). `ingest_runs` and the git history settle it.
- Which run gave black-clover, aoashi and ace their stored status: the stitch of 2026-09-07 is the reading the override text suggests (`override-chains.ts:456,436,466`), unverified. ingest_runs for that day settles it.
- Why ace and tokyo-revengers store `finished`, as written by the volatile path from ranged media, or by a stitch at a time all were FINISHED. Unverified; `series.updated_at` against ingest_runs settles it.
- Whether stitch.ts has run since 2026-09-07; if it had, `structureMatches` would have re-planned the four override series (§2). ingest_runs (source `resolve`, note `stitcher`) settles it.
- Whether black-clover (episode rows to 176) is listed by `integrity_eps_beyond_total` today. It depends on its stored aired and total, which the brief does not give. A census run or a series read settles it.
- How supabase-js reports a fetch that `readOnlyFetch` rejects (a returned `error` or a throw). That decides what a `--dry-run` of reconcile-structure prints. The installed `@supabase/postgrest-js` source settles it.
- Whether the deployed edge bundles match this tree (P3). The bundle hash against `lib-hash.ts` settles it.
- Whether AniList's staged value for black-clover's 195604 still has `nextAiringEpisode.episode = 1` (so `aired = 0`) or not. A stitch would plan its span from that (`scripts/ingest/lib/structure-plan.ts:41-42`). A staging read settles it.
