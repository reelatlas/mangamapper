# RM105: a new season that airs moves its series (the record)

Opened 2026-12-21, found at the deep consolidate of that day (`docs/changelog.md` §12.206; `docs/PLAN.md` RM105).
Nothing is built. This file holds what exists today, then the plan card put to me. The code read behind it, every
claim with its file and line, by a read-only worker that was not told a cause: `SURVEY.md` beside this file.

## What exists today

Seven series store an airing state behind what their staged seasons say. Read from the database 2026-12-21 about
09:50 UTC (the staged AniList rows; "next" is the episode AniList says airs next, so one less has aired):

| series | status stored | aired stored | our last episode row | the season we hold with no range |
|---|---|---|---|---|
| Black Clover (`black-clover`) | upcoming | 170 | 176 | 195604, airing, 13 episodes, next 13 |
| Tokyo Revengers (`tokyo-revengers`) | finished | 50 | 50 | 178083, airing, 13 episodes, next 13 |
| Ace of the Diamond act II (`ace-of-the-diamond-act-ii`) | finished | 65 | 65 | 213658, airing, next 12 |
| Blue Box (`blue-box`) | finished | 25 | 25 | 189123, airing, 12 episodes, next 12 |
| Magic Knight Rayearth, 2026 (`magic-knight-rayearth-2026`) | upcoming | 0 | none | 178868, airing, next 11 |
| Toaru Anbu no Item (`toaru-anbu-no-item`) | upcoming | 0 | none | 186742, airing, 11 episodes, next 11 |
| Aoashi (`aoashi`) | upcoming | 24 | 24 | 191788, finished 2026-12-20, 12 episodes |

So it is more than the status word: about seventy aired episodes of seven seasons are not in the catalog, and the
aired counts stand where they stood in September.

How it comes about, from the code (`SURVEY.md`):

- A season joined before it airs is stored with no episode range (`lib/structure-plan.ts`), on my rulings of
  2026-09-07 (`lib/rulings/override-chains.ts`: "joins now — the series flips to 'upcoming'").
- The daily refresh never reads a season with no range. A series with an AFL page and one ranged season is refreshed
  from its head alone, and that path writes the episode rows and the source status, never the airing status
  (`lib/resolve.ts`, the stitched branch). A series with several ranged seasons has its status worked out from
  those alone, so it can only say finished. A series whose one season has no range is skipped outright.
- A range is gained only when the planner runs again, and every caller of it is an event script run by hand.
- No census class compares a stored status with its seasons' staged status, so nothing listed these.
- The event script whose trigger this is, `reconcile-structure.ts` (Black Clover: episode rows to 176 against a
  structure of 170, `integrity_eps_beyond_total`), was read whole and not run: it has no preview of its own, cannot
  be limited to one series, and sets open flags to dismissed, against G1 as amended 2026-12-12. It would also act
  on Fist of the Blue Sky, where my call 62 is open.

## The plan card (put to me 2026-12-21; no go yet)

Depth: standard (code every cron runs).

**The pieces**
1. One derivation of a series' airing state
   - status and next airing from every season it holds
   - aired and total from its ranged seasons, as today
   - both refresh paths read it
   - a season's media queues its series when it changes
2. A season that starts airing gains its range
   - through the one planner (I39)
   - on a scheduled path, not an event script
3. A class for a stored status that is not what staging derives
   - a violation, as `source_status_drift` is for the source
   - a class for a season that has aired with no episode rows
4. `reconcile-structure.ts` brought to the rules
   - a dry run of its own, one series at a time
   - no flag dismissed by a writer (G1)
   - or retired, where piece 2 does its work
5. The dry run of the seven, each stored value first
   - on a side branch: a merge is the apply (the crons write it)
   - merged on my yes

**Who**
- pieces 1 to 4: builders in worktrees, cases written first
- a blind read of pieces 1 and 2 by a checker on another model
- piece 5: the session, a script

**Estimate**
- about 4 hours
- about 1.2M agent tokens

**Not in this piece**
- the episode rows themselves (about seventy): AFL where it charts them, else the wiki writer on its event (G59 A); piece 3 lists what is missing

| my call | the recommendation first, then the other choice | where it stands |
|---|---|---|
| 1. What a series says while a new season airs and its episodes are not all in yet | Airing, from the day the season airs. The other choice: it stays as it was until the episodes are in | open |
| 2. The aired count while those episodes are not in | It counts them once the season has its range (48 of 48 for Aoashi), and a row that is missing shows as an honest gap (P6). The other choice: it counts only the episodes we hold rows for | open |
| 3. When | Before RM81 wave 3b: these are shows airing now. The other choice: after wave 3 | open |
