Six series store `publishing` while the manga node staged for them reads finished, and the cause is the same for all six. The daily AniList refresh puts every one of them on the "volatile" path. That path never writes `manga_status`, yet it marks the series as resolved, so the change it skipped never comes back as debt. If `CANCELLED` read as `discontinued`, only one stored row would change, High School of the Dead, and no scheduled job would write it. It would move only when someone runs the stitch or reconcile script by hand.

## The cause (found in the code)

1. **The path is chosen in `anilist-refresh.ts:32-33`.**
   - Line 32: `if (s.aflSlug && ranged.length <= 1) return ... mode: 'afl'`.
   - Line 33: everything else gets `mode: ranged.length ? 'volatile' : 'none'`.
   - So a series with no AnimeFillerList (AFL) page, or with more than one component that has an episode range, goes to volatile. The six split this way:
     - **No AFL page (`afl_slug` null):** Witch Watch, The Summer Hikaru Died and In the Clear Moonlit Dusk (one ranged component each), and Sakamoto Days (two).
     - **Stitched (two ranged components):** High School of the Dead (8074 from ep 1, 9515 from ep 13) and Seraph of the End (20829 from ep 1, 20993 from ep 13).
2. **Volatile writes no source status.** `anilist-refresh.ts:105` runs `else await refreshStitchedVolatile(q.seriesId);`. Its `.update({` at `resolve.ts:261-272` writes aired and total episodes, dates, status, `next_airing_at`, popularity, score, trending and `updated_at`. It writes no `manga_status`, `total_chapters` or `total_volumes`.
3. **The debt is still marked paid.** `resolve.ts:275` runs `await stampResolved(comps.map((c) => c.anilist_id))`, which copies `content_hash` into `resolved_hash`. The status change on the manga node did change the hash: `aniListStructural` (`anilist.ts:182-188`) drops only popularity from relation nodes. But once the stamp is written, `anilist-refresh.ts:87` sees no debt and never queues the series again.
   - Computed: each head row now has `resolved_hash == content_hash`.
   - The stamps match three refresh runs, all `ok`: run 4093 (local catch-up, 2026-12-12 22:34, "163 series re-resolved of 166") for the four series without an AFL page, run 4005 (2026-12-10 08:10) for High School of the Dead, and run 3842 (2026-12-04 08:10) for Seraph.
4. **The hourly AFL job skips the two stitched series.** `refresh-afl.ts:73` runs `resolveSeries` only on an AFL page change. For a stitched series it takes the branch at `resolve.ts:546` (`if ((compCount ?? 0) > 1) {`), which writes only episode rows and `updated_at` (`resolve.ts:578`). The four series without an AFL page are never reached by that job.
5. **The only writers that store `manga_status` run on events.** They are `resolveSeries` on its full path (`resolve.ts:688`), `aggregate` (`chain.ts:256`) and `rekeySeries` (`chain.ts:168`). The callers of `aggregate` are `seed.ts`, `stitch.ts`, `reconcile-structure.ts`, `afg-extend.ts`, `afg-expansion.ts` and history scripts. None of the five edge functions imports them: `refresh-anilist` imports only `refreshAniList`, and `refresh-afl` imports `resolveSeries`. The runbook lists the stitcher as event-triggered ("the stitcher on flags after refreshes (weekly manual or watcher…)", `docs/runbook.md:47-48`).
6. **Inferred: the stored `publishing` is the reading taken when each series was created or last stitched.**
   - The `series_ledger` rows were created on 2026-09-05, and on 2026-09-03 for High School of the Dead.
   - For four series, other staged copies fetched on 2026-09-05 still read `RELEASING`.
   - The head rows' `changed_at` is 2026-11-28 to 2026-12-07, after which nothing rewrote the status.
   - I cannot show the status as staged in September, because staging keeps only the latest payload.
   - `updated_at` does not date the status write. `refreshStitchedVolatile` sets it, and the code comment says "the healers bump every day."

## The series that differ

All found by `compare.mjs`, 280 series with a manga id checked. The writer reads the head row's copy (`resolve.ts:512-516`, `chain.ts:37`, `pickMangaNode`). The other copies are 2026-09-05 rows with `resolved_at` null that no writer reads.

| Series | Stored | Head copy (fetched 2026-12-15) | Other copies | Would store today | `updated_at` |
|---|---|---|---|---|---|
| witch-watch | publishing | 180367: FINISHED | 199793: RELEASING (09-05) | finished | 2026-12-12 |
| the-summer-hikaru-died | publishing | 177689: FINISHED | 199342: RELEASING (09-05) | finished | 2026-12-12 |
| high-school-of-the-dead | publishing | 8074: **CANCELLED** | none | finished (discontinued if the map changed) | 2026-12-10 |
| sakamoto-days | publishing | 177709: FINISHED (component 184237 also FINISHED) | 204363: RELEASING (09-05) | finished | 2026-12-12 |
| seraph-of-the-end-vampire-reign | publishing | 20829: FINISHED (component 20993 also FINISHED) | 21483, 21586: RELEASING (09-05) | finished | 2026-12-14 |
| in-the-clear-moonlit-dusk | publishing | 192507: FINISHED | none | finished | 2026-12-12 |

Both cases you named (High School of the Dead and In the Clear Moonlit Dusk) are in the list.

## Fields beyond status

The same writer gap covers chapter and volume totals. None of the six has a chapter-space ruling (`chapter-spaces.ts:150`).

- **witch-watch:** chapters null vs 270 staged; volumes null vs 30.
- **the-summer-hikaru-died:** chapters null vs 160; volumes null vs 10.
- **sakamoto-days:** chapters null vs 284; volumes null vs 31.
- **in-the-clear-moonlit-dusk:** chapters null vs 45; volumes null vs 12.
- **seraph-of-the-end-vampire-reign:** chapters null vs 163; volumes match (37).
- **high-school-of-the-dead:** both match (30 and 7). Only its status differs.

## The `CANCELLED` question

`cancelled.mjs` found five staged manga nodes with status `CANCELLED`, all as edges inside anime rows. No manga is staged as a row of its own.

1. **30669, Highschool of the Dead** (the ADAPTATION edge in head row 8074). This is the attached manga of high-school-of-the-dead, which stores `publishing`.
   - With the map changed it would read `discontinued`, but no scheduled writer would store it: the volatile path writes no status, and the AFL job takes the stitched branch.
   - Only a manual run of `stitch.ts` or `reconcile-structure.ts` (`aggregate`, then `rekeySeries`) would store it. There is no next run on any schedule.
   - The map is not part of the structural hash, so changing it creates no resolve debt for any series, even one on the AFL path. Such a series would wait for a refresh run with `--all` (`anilist-refresh.ts:87`) or for its AFL page to change.
2. **101606 and 128949** (86: Eighty Six manga, ALTERNATIVE edges): `86-eighty-six` is a light novel, with `manga_anilist_id` null and status `none`.
3. **85161** (DanMachi manga, ALTERNATIVE): `is-it-wrong-to-try-to-pick-up-girls-in-a-dungeon`, same situation, stores `none`.
4. **78397** (No Game No Life manga, ALTERNATIVE): `no-game-no-life`, same situation, stores `none`.

For the last four no writer would act. `pickMangaNode` picks only `ADAPTATION` edges with format `MANGA` (`source-relations.ts:104-106`), and `chain.ts:199` drops the manga for a novel source unless a `MANGA_LINK_OVERRIDES` entry exists.

**Only `series` rows store a value read through the map.** A grep over `scripts`, `src` and the edge sources finds `mangaStatusFor` stored only in `resolve.ts:688`, `chain.ts:168` and `chain.ts:256`, plus `heal-source-status.ts:28`, which writes ruled ids only (the rulings list is empty today). No candidates table exists. `franchises` has no status column, and `watch_order_entries` and `related_work_external_ids` store none either (schema read).

---

- Answer: all six series sit on the volatile refresh path, which stamps them resolved without ever writing `manga_status`, so `publishing` from creation or the last stitch stands; a `CANCELLED` mapping change would move only High School of the Dead, and only on a manual stitch.
- Finding 1 (read): `anilist-refresh.ts:32-33` sends no-AFL-page and stitched series to volatile, and its update at `resolve.ts:261-272` has no `manga_status`.
- Finding 2 (read): `resolve.ts:275` `stampResolved` sets `resolved_hash = content_hash`, so `anilist-refresh.ts:87` never queues them again; each head row has matching hashes (computed by `compare.mjs`).
- Finding 3 (computed by `cancelled.mjs`): five staged `CANCELLED` nodes, only 30669 attached to a series; the other four are ALTERNATIVE edges of light-novel series storing `none`.
- Could not determine: the status staged when each row was written in September, because staging keeps only the latest payload and `updated_at` is bumped by healers. A run's raw history or the mint script's log would settle it.
- Could not reach: nothing refused. No web request, no hook refusal.
- Tool calls: 28.
- Files: /private/tmp/claude-501/s/500411379476/scratchpad/rm79b/F14/rows.jsonl, /private/tmp/claude-501/s/500411379476/scratchpad/rm79b/F14/cancelled.jsonl
- Scripts: /private/tmp/claude-501/s/500411379476/scratchpad/rm79b/F14/scripts/compare.mjs, /private/tmp/claude-501/s/500411379476/scratchpad/rm79b/F14/scripts/cancelled.mjs, /private/tmp/claude-501/s/500411379476/scratchpad/rm79b/F14/scripts/write-out.mjs
- Data: /private/tmp/claude-501/s/500411379476/scratchpad/rm79b/F14/data/ (`series.jsonl`, `media.jsonl`, `components.jsonl`, `runs.jsonl`, `woe.jsonl`, `rwe.jsonl`, `ledger6.jsonl`, `flags6.jsonl`, `schema.jsonl`, `diff.json`, `cancelled-raw.txt`)