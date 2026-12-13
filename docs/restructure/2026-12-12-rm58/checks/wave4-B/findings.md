**Safe to merge and deploy: no, not as it stands.** The rewritten function is sound on its main path, but the branch ships the old edge bundle, so the daily cron would keep running the writer that caused the loss.

Before deploy:
- Rebuild and deploy every edge bundle (`P3`).
- Apply the migration before the new code runs.
- Stop passing "tested" for gates that were skipped (sentence 7a).
- File the held flag before the writes, not after (sentence 2).

## The ten sentences

1. **Partly.** For `afg` rows it holds: both deletes follow a flag that throws on failure. The upsert still replaces an `afg-continua` or `mu` row at a charted episode with the chart row, continue fields nulled, no flag. This was the same before the change.
2. **Partly.** The held flag is filed last, so three cases leave held rows unflagged or double-flagged:
   - A page that derives zero anchors returns early with no flag.
   - A throw after the plan (upsert, annotation, `registerIds`) skips the flag, and the edge has already saved the page hash, so nothing retries.
   - Held 5, 6 then 5, 6, 7 leaves two open flags (ran).
3. **Partly.** Deletes fail closed: every compared set comes through `selectAll`. Three reads ignore their error (episode maximum, chapter space, manga id). One failed episodes read skips the alignment gate and upserts a misaligned page over stored rows.
4. **Partly.** The mark is stored data and names no series. But any graft counts, including the ones this function writes itself from AFG's bonus chapters, which are stored with origin `research`. An in-order curated anchor with a graft naming its chapter also stops being a limit (ran: rows 9 and 11 written, both dropped without the mark).
5. **Holds on the fixture** (ran): episodes 1 to 7, 9 to 27, 29 to 31 are written. The same run also writes 17 rows never stored before (33-34, 36-42, 44-45, 47-52). The live annotation's chapters text was not read back, and nothing re-derives the page on deploy.
6. **Partly.** The main path files the flag, then deletes by named episode. Gaps:
   - The early returns remove nothing.
   - A row on an episode typed null, empty or `anime-only-canon` is removed and labelled `A1` (ran).
   - The flag keeps episode and chapter only, so a removed row's curated continue fields are gone.
   - `assert-overrides.ts` removes `A44` rows and chart-suppressed rows with a console line and no flag.
7. **Partly.**
   - (a) The sync passes "not misaligned" and "in chapter space" as constants, though both gates are skipped when the episode maximum or the chapter space reads as 0. One failed read closes an open flag as `resolved`, untested.
   - (b) `afg-extend.ts` dismisses every open `count_mismatch` flag on the slug straight after calling `syncAnchors`. Six other writers still write `dismissed`, while `G1` now says none does.
8. **Holds.** The only way through is a manual anchor written between the curated read and the upsert.
9. **Partly.** New rows are stored as `afg-continua` and the backfill keeps them. Gaps:
   - Rows already stored under the default name are not relabelled and are still deleted.
   - Continua rows now close Wikipedia's last volume with no guard: Wikipedia volume 29 from 270 and AFG volume 30 from 265 writes volume 29 as 270 to 264.
   - The disagreement flag shares key and kind with the staleness flag that asks for the backfill, so it is not filed while that one is open.
10. **Holds.** No series is named in code and the rules are in `lib/`. `A48` is recorded with no audit class (`P5`).

## Extras, most severe first

- **Data loss, blocks deploy.** None of the five edge bundles was rebuilt; each last changed 2026-12-10. `supabase/functions/refresh-afg/index.ts` still deletes every `afg` row (line 39418) and dismisses every open flag (line 39471). The migration is also unapplied, so the new code would throw at its last step, after its writes.
- **Data loss: `applyContinua` confirmed outside sentence 1.** It deletes the series' `afg-continua` row before any gate, then returns without rewriting it on seven paths. What goes is the end-frontier anchor and its curated continue fields. Those flags name the reason, not the row. Its upsert also takes over an `afg` or `mu` row at the pin episode, which the next run deletes as its own.
- **Wrong data: a held row has no way out.** Nothing reads a closed held flag. A stale derived row stays live until deleted by hand, and a held flag I close is filed again at the next sync.
- **Missed flag.** With the blanket dismissal gone, old open flags suppress new ones: `fileFlagOnce` files nothing while any open flag of that key and kind exists. An open continua flag blocks a later misalignment flag.
- **Wrong data, low odds.** The continue-field carry-over now reads every `afg` row, paged by 1,000 with no order. Past 1,000 rows (One Piece, 1,029) a skipped row gets its continue fields nulled.
- **Tests.** Nothing runs `syncAnchors`, `resolveAfgFlags` or `applyContinua`; ten untested cases are named in the file.

## Not reached

- The live database: the stored chapters text on episodes 119 and 120, whether Boruto 219's limiting anchor carries a graft, and how many continua rows hold continue fields.
- Whether any audit script mentions `A48`: my grep aborted, and the ledger record's empty audit class is the evidence I have.

Tool calls: 20.

File: `/private/tmp/claude-501/s/012847902297/scratchpad/wave4/check-B/verdicts.jsonl` (my run output is `/private/tmp/claude-501/s/012847902297/scratchpad/wave4/check-B/vitest-run.txt`).