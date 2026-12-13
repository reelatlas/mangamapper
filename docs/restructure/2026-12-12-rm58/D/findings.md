Your crons and pulls can overwrite or remove research values and my rulings by several paths, all in the code. The derived anchor writers yield to a manual or wiki anchor that sits on the same episode. The paths that get through are the continue fields carried on derived rows, `series` columns that no ruling map holds, episode rows that AFL takes over, and `latest_known_chapters`. On that last one the daily MU cron skips my ruled chapter space altogether.

**Schedules.** There are five jobs, one `cron.schedule` each and none restated later (d-1 to d-5). All five posted a run row every day or Sunday they were due between 2026-11-12 and 2026-12-12:
- **refresh-afl:** 749 runs, all ok (d-39).
- **refresh-anilist:** 31 days, 1 killed (d-40).
- **refresh-afg:** 31 days, 2 killed (d-41).
- **refresh-mu:** 31 days, 1 killed (d-42).
- **refresh-discovery:** all 4 Sundays ok (d-43).

Every failure is a run that never closed. `heal-stuck-runs` marked it killed later, up to 516 h after it started, so whatever a killed run wrote is not in its counters (d-44).

The run log is harder to read than it looks. refresh-mu logs as source `resolve` (d-7). refresh-discovery logs as `anilist`, the same as refresh-anilist (d-8). The hand-run healers also log as `resolve` (d-46). Only the note tells a cron run from a hand run. Two things only your dashboard shows: whether `cron.job` still holds these five as written (d-6), and which code the deployed functions run. The deploy route is unconfirmed (d-35), and P3 and P41 have no audit (d-30, d-31).

**What the crons can overwrite or remove**
1. **`latest_known_chapters`, daily.** refresh-mu writes it on every MU-backed series whenever MU's data changes, with no check of who set it (d-9). It calls `bestLatestKnown` without the series id (d-58). Without the id, the function never applies the ruled chapter space (N35) (d-57). Its own comment says the edge writes the ruled value (d-59), so the comment is wrong. mu-backfill and the coverage healer do pass the id and write the column without condition, null included (d-52, d-60). So the cron and the heal roster fight over this column. The runbook says "publishing only", and I found no such test at the call site (d-34).
2. **Continue points on derived anchor rows.**
   - `applyContinua` deletes the series' `afg-continua` anchor before any gate runs (d-10). A withheld parse therefore leaves no continua anchor, and the continue fields on it are restored only if the new pin lands on the same episode (d-11).
   - `syncAnchors` deletes every `afg` anchor and carries continue fields over by episode number only (d-16, d-17).
   - Either way, a `continue_source = 'manual'` value on a derived row is lost when the episode drops out. The continua sweep of 2026-12-12 withheld 4 series (d-64).
3. **`series.continue_from_chapter`.** refresh-afg overwrites it whenever the continua table has a continue chapter (d-14). That includes the branch where the continua end lands on a non-canon row, which never checks for a manual holder (d-13).
4. **AFG flags.** After a successful sync, every open `afg` flag for the slug is dismissed, whatever its kind (d-18).
5. **Episode rows and `series` columns.** `syncMintedRows` takes over any number another writer minted, manual grids included, and overwrites title, type and air date (d-21). Only values held in the ruling maps (T6, G53, title overrides) survive (d-22). The resolver also resets `manga_start_chapter` to null and `total_chapters` to AniList's figure, unless a curated scope or N35 sets them (d-24). This runs hourly through refresh-afl and daily through refresh-anilist, which calls the full `resolveSeries` for every AFL-mode series whose AniList data changed (d-23). Stitched series take the narrower paths (d-25, d-26).

**What holds**
- One anchor per (series, episode) (d-15). The derived writers yield to a manual or wiki holder (d-12, d-20). The MU pin is deleted and re-derived each pass (d-19), as P8 says (d-27).
- heal-coverage-continues never changes a curated continue (d-51).
- heal-volume-boundaries never deletes a research boundary (d-54).
- sync-watch-order deletes only its own rows (d-62).
- A1 and A44 are enforced in all three anchor writers (d-32, d-33). `assertAnchorSuppression` deletes manual anchors on position-less rows by ruling (d-49).
- No writer I read deletes a `series` row (d-28).

**Rosters and dry runs**
- Event entries never run through `run-roster` (d-36). `--dry-run` is passed through, but each script must honor it (d-37).
- Eleven standard pull and heal entries have no dry-run flag: scopes-apply, afg-continua-apply, audit-manga-coverage, heal-stuck-runs, sync-watch-order, relations, cleanup-flags, backfill, afg-backfill, afg-continua-backfill, mu-backfill. `npm run heal -- --dry-run` still writes through them (d-47).
- assert-overrides reads the flag, except at its G26 chart delete, which removes every `afg` anchor of a chart-suppressed series even on a dry run (d-48).
- A dry run still writes an `ingest_runs` row (d-45).
- The census `audit-ui-truth` writes `asterisk_review` (d-56).
- Other removal paths:
  - `relations` deletes the whole `series_relations` table, then re-inserts it with no transaction. A hand-entered relation outside RULED is removed (d-53).
  - `writeComponents` deletes all of a series' components before re-planning them (d-61).
  - assert-overrides can retype a research-set type to filler unless a T6 pin holds it (d-50).
  - The standard pulls reach every canonical writer above (d-63).

I wrote down `can_remove_confirmed` for each writer in `writers.jsonl` (32 lines) and each job in `schedule.jsonl` (5 lines). The `history/` and `research/batch*` one-shot scripts are one line, marked unknown, since I did not read their 400-odd call sites.

---
- **Answer:** the crons can overwrite or remove research and ruled values through continue fields on derived rows, unprotected `series` columns, AFL's takeover of episode rows, and `latest_known_chapters`; manual and wiki anchors on their own episode are protected.
- **Strongest 1 (d-58, d-57):** refresh-mu writes `latest_known_chapters` without the series id, so N35 is skipped daily and the healers re-clamp it.
- **Strongest 2 (d-10, d-11):** `applyContinua` deletes the continua anchor before its gates, so a withheld parse loses it and any manual continue on it.
- **Strongest 3 (d-47, d-48):** eleven standard roster entries ignore `--dry-run`, and assert-overrides' G26 delete runs on a dry run.
- **Not reached:** the `cron.job` table and deployed `CRON_SECRET` state, only your dashboard shows them (settle in the Supabase SQL editor and functions list); the deployed bundles' lib hash (`supabase functions list`); whether the 4 withheld series held a continua anchor (ingest_flags for run 4083, left out as one value's history); the `history/` and `research/` call sites. No web page was fetched, so nothing refused.
- **Surprise:** `audit-ui-truth`, the census, writes; and the lib comment says the edge writes the ruled value when it does not.
- **Tool calls:** 51.
- **Rowcheck:** `64 rows: 44 code, 9 doc, 11 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
- **Files:**
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/rows.jsonl`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/writers.jsonl`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/schedule.jsonl`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/data/ingest_runs_30d.jsonl`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/data/runs_summary.txt`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/data/cron_days.txt`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/data/script_writers.txt`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/scripts/runs.py`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/scripts/days.py`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/scripts/writers_scan.py`
  - `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/D/scripts/build_out.py`