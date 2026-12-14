Seven of the eight figures hold or come within 2%. One is wrong: claim 1's series count is 211, not 223. I wrote my own counting code for every row. For claims 2, 4 and 5 I also imported the repo's own `allSegments` and `spanContributions` (read only) and got the same counts.

| # | Claim's figure | My figure | Verdict | Why |
|---|---|---|---|---|
| 1 | 9,091 of 9,415 rows have a list, on 223 series | 9,091 of 9,415, on **211** series | **differs** (series count off by 12) | 223 is the number of series with any row in `chapter_anchors`. Only 211 of them have a non-empty `chapters_adapted`. Twelve series have rows but no list at all, for example `berserk-2016`, `bungo-stray-dogs` and `city-hunter`. The B and D copies of the table are identical, so this is not a data-pull difference. |
| 2 | 12,508 entries | 12,508 | holds | Same split rule as `allSegments`. The same count comes out in both Python and JS. |
| 3 | 3,786 bare, 5,827 plain range | 3,786 bare, 5,827 range | holds | That leaves 2,895 entries that are neither. No range uses another kind of dash. |
| 4 | 1,924 lists | 1,925 | close (0.05%) | I get 1,925 in both Python and JS, through the repo's own `allSegments`. No (series, episode) is duplicated, and there are no non-ASCII digits or odd dashes. Two of the 1,925 lists repeat a string another list has (1,923 distinct), so that does not explain it either. I could not find the single row the author's count leaves out. |
| 5 | 879 read as whole | 879 | holds | I passed each entry alone as the function's one string argument. A single entry is never split again (0 re-splits), so "one at a time" is not ambiguous. The count is the same whether at least one chapter or every chapter comes back `whole`. 666 entries map to exactly one whole chapter, and 65 contribute nothing. Ten examples, as stored: `1-16 (Level Upper main story)`, `86 (part)`, `20 (bulk)`, `44 (tail)`, `366(2/4)`, `145 (tail)`, `10 - 11 (partial)`, `9 (part)`, `1-7 (7 partial, concluded in ep 2)`, `60 (part: the bushcraft trip begins)`. |
| 6 | manual 4,819, afg 4,519, afg-continua 54, mu 18, wiki 5 | the same | holds | Counted over all 9,415 rows. Among the 9,091 rows with a list, it is only manual 4,572 and afg 4,519. |
| 7 | 3,950 verified rows | 3,950 | holds, on one reading | I matched on the `series_id` field inside each file. All 431 files have one, and every filename starts with it; 33 of those ids have no rows in the table. "Latest verdict" here is the last file, by batch then path, whose `anchors[]` or `repairs[]` names the episode, with that file's repair (`end_chapter` or `chapter`) taking precedence over its anchor entry. The stricter reading, the last file with an `anchors[]` entry and only its own repairs, gives **3,934**. Counting `anchor.end_chapter` as a repair field too still gives 3,950. |
| 8 | 486 covered, 425 equal, 346 name animefillerguide | 486, 425, 346 | holds | I rebuilt the join myself (below). The 61 that differ include `my-hero-academia` episodes 137 (guide 326, verdict 325), 113 (258 vs 257) and 121 (282 vs 281). One of the 425 has no anchor entry, only a repair. Under claim 7's stricter reading this becomes 484 covered and 424 equal. |

**How I did the claim 8 join:** guide pages keyed by `series_external_ids` with source `afg`, then the numbering shifts applied for the `afg` space. For the shifts I used the author's `D/data/numbering_shifts.json`, after checking it is identical to the repo's `SOURCE_NUMBERING_SHIFTS` (15 entries). One gap: the guide's rows have no air date, so the "resort" shift keeps the page's own order.

**Damage, ranked:** claim 1's "223 series" is the only figure that would mislead a reader; the true count is 211. Claim 7 needs its reading said beside the number. On the stricter reading it is 3,934, and claim 8 moves slightly with it.

**Could not reach:** the cause of claim 4's one extra list. I had no access to the author's counting method.

**Disclosure:** while listing the D folder, after computing claim 7 but before claim 8, I opened the author's output files `D/data/compare_meta.json` and `D/data/log_compare.txt`. They show 3,950 and 486/425. I opened no `findings.md` and none of the author's scripts. I did read the repo's own `numbering-shifts.ts`, since claim 8 points to it.

Five lines:
- Confirmed (holds): 6 (claims 2, 3, 5, 6, 7, 8). Close: 1 (claim 4). Differs: 1 (claim 1, the series count).
- Corrected: claim 1, the series count 223 becomes 211.
- Could not reach: none in full; only the cause of claim 4's off-by-one.
- Tool calls: 18.
- Rows for the orchestrator to read itself: claim 1 (the series count) and claim 7 (which reading of "latest verdict" the doc means).

Files written, all in `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/`:
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c1234_6.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c1b.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c4b.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c4c.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c4js.ts`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c5.ts`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c5_whole_entries.json`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/survey.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/survey2.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c7.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c7_verified.json`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/c8.py`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/shifts_cmp.ts`
- `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/F/other_entries.json`