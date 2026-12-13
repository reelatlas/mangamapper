Of the 83 claims, 70 are confirmed, 12 corrected, 1 I could not reach and none wrong. `verdictcheck` ends `ok`. Every claim has its own verdict line in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c1/verdicts.jsonl`.

The rows that are not confirmed, worst damage first:

| id | verdict | what the source says |
|---|---|---|
| d-21 | corrected | `syncMintedRows` does upsert by number, re-stamp `minted_by` and delete only its own stale rows (`minted.ts:35-49`). But not every episode writer goes through it. Four insert episode rows directly: `afg-extend.ts:164`, `wiki-episodes-backfill.ts:515`, `mint-grids.ts:32`, `lib/seed.ts:137`. Only `resolve.ts`, `stitch.ts` and `afg-expansion.ts` call it. |
| d-58 | corrected | `refresh-mu` does call `bestLatestKnown` with no series id, and the healers do pass it. But it does not write "every day". It writes only when an MU payload changes, for at most 20 rows older than 7 days per run (`refresh-mu.ts:21-50`). Only series with a ruled shift or cap get a different value. |
| d-16 | corrected | `syncAnchors` re-inserts less than "derived minus manual/wiki episodes". It also drops non-canon/mixed rows, A44-suppressed rows, and rows that break the order around a curated anchor (`anchors.ts:369-389`). An `AFG_CHART_SUPPRESSED` series has its afg rows deleted before any gate (279-282). |
| d-10 | corrected | The continua delete at line 97 comes after the suppressed, parallel and no-data gates (67-77). It comes before only the three withhold gates (106, 121, 130). A continua with no end chapter keeps its row. |
| e-35 | corrected | The fix commit `eda11b37` (2026-09-03 21:13 -0700) did change `lib/afg.ts` and the edge bundles. But the edge only compares hashes on an HTTP 200. A 304 marks the page unchanged without parsing it (`refresh-afg.ts:55-58`). |
| e-32 | corrected | `C5-QUEUE.md` line 50 is cut after "chs 421-424, 440-496, 50". The label for that list is lost. The queue tool would print it as either "are adapted later" or "not adapted by any anchored row" (`c3.ts` at `a2f8a22c`, lines 73-75), and the file doesn't say which. Nothing in it covers eps 105-121. |
| e-19 | corrected | The changelog (891-897) describes the misread rows. It names no episodes. The link to eps 33-42 lacking anchors on 09-04 is not in it, and I could not prove it (that needs a re-parse in a copy). |
| d-24 | corrected | The curated scope is the `series_scopes` table (`resolve.ts:52`), not a typed map. Only `ruledChapterSpace` reads a map (`CHAPTER_SPACE_OVERRIDES`). |
| g-28 | corrected | It holds for visual_novel, video_game and original. A series with source_type `other` fails the lock test at once on its source kind (`audit-ui-truth.ts:1219`). |
| g-19 | corrected | The conclusion holds: no `count_mismatch` flag blocks a candidate. But two open classes read flags, not one. `identity_registry_gap` also reads open `parse_integrity` flags (1150, 1158). |
| e-28 | corrected | Staged Kowloon ep 11 charts ch 77, 78, 80 and 82, not "77-82". The rest holds: 82 is above ep 12's manual 81, and ep 11 has no anchor now. |
| h-13 | corrected | The permanence block writes nothing. The census run as a whole does write: it sets `series.asterisk_review` to pending (632-636). |
| g-26 | could not reach | Rebuilding the 52 needs `ok_full` (anchor volumes, `volume_boundaries`, `volumeFor`) and about 48 open classes approximated. That needs a port of `audit-ui-truth` 960-1000 or a census run on a copy, which didn't fit the budget. |

- **Counts:** 70 confirmed, 12 corrected, 1 could not reach, 0 wrong.
- **verdictcheck's last two lines:** `83 claims: 70 confirmed, 12 corrected, 1 could not reach, 0 wrong` / `ok`.
- **Tool calls:** 40.
- **Read for yourself first:** d-21, d-58, d-16, then e-32.
- **Noticed beside the claims:** `refresh-afg` hashes the parsed page with its continua (`refresh-afg.ts:66-67`), while `afg-restage` stores a hash of the page without it (`afg-restage.ts:34-35`). If `contentHash` covers the whole object, every restaged page reads as changed at its next 200 fetch. I did not read `contentHash`, so this is unverified.

My scripts are in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c1/scripts/` and the saved query results in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c1/data/`.