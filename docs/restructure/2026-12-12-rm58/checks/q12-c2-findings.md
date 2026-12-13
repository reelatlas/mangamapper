I gave all 90 claims a verdict: 70 confirmed, 18 corrected, 1 wrong, 1 not reached. `verdictcheck` ends `ok`. The table below lists every claim that is not confirmed, the most damaging first.

| id | verdict | what the source says |
|---|---|---|
| fA-28 | wrong | d-gray-man 66 is stored as filler. The display returns `noManga: true` for a filler row (`mapping.ts` 443-450), and `toEpisodes` gives it no mapping. So it shows no estimate, not an interpolated one. |
| fA-25 | corrected | x 16-18 are suppressed (`[9, 10, 16, 17, 18]`) and unanchored, as claimed. The end curve does give 44, 47, 50. But a row with no mapping shows `canonEpStartCh` (A15: the previous end + 1, clamped), which is 42, 45, 48. That is my arithmetic; I did not render the page. |
| t-29 | corrected | T8 says "It is mixed only when it ALSO contains new canon". New canon is needed for mixed but does not force it, so T8 does not make fist-of-the-north-star 130 mixed. The stored data is as claimed: canon with a divergence note. |
| cv-4 | corrected | The code computes coverage + 1, which is what A4 (live) says: "Continue-read after the finale is coverage + 1". C8's "never derived as frontier + 1" is about the AFG continua value. The real gap: the app uses coverage + 1 on every non-loose series, airing ones too. |
| cv-31 | corrected | C6 gives "its kind walk" only to a curated continue equal to END + 1. A curated continue equal to END is C1's open. |
| cv-55 | corrected | shugo-chara 65 is stored as claimed (manual, 28 = END, open). It does not break C6, for the reason in cv-31. |
| fA-6 | corrected | My parse finds 307 of 9,090 anchors with a parseable record whose END is below the record's highest chapter, all manual (316 if fractional chapters are kept). The count moves with the parsing rules. |
| cv-11 | corrected | My rebuild, using the claim's own words, gives 93 rows, not 79. The count moves with the list of qualifiers. |
| cv-5 | corrected | 2,668 rows have a continue equal to END, but only 2,636 of them are kind open. The rest: post_series 26, walk 3, parity 1, null 2. |
| fA-23 | corrected | `canonEpToCh` returns null (an honest hole) when the two points are not bridgeable. Otherwise the row shows the derived START, not the end estimate. |
| cv-13 | corrected | There are five kinds of note part, but no note holds more than three: the hole, open and finished-earlier parts exclude each other. |
| fA-22 | corrected | A44 says the display carries the previous position forward only for a row whose only source material is a weightless sliver, not for every position-less row. |
| fA-18 | corrected | `syncAnchors` filters on four things: type, ANCHOR_SUPPRESSED, protectedEps and curated consistency. None of them reads the adopted / side_source annotation. |
| cv-7 | corrected | The stored note says "open the book at vol 11", not ch 11. No app file reads the stored continue, so no reader is told this. |
| cv-36 | corrected | Ep 92's 185 is a curated (manual) post_series value, not the walk's. `series.continue_from_chapter` has no source column, so nothing shows it is AFG's. |
| fA-7 | corrected | inuyasha 170 is stored as claimed (END 411; last segment 410; highest 512). But "main content" is A8's own wording, so this is a reading of A8, not a third rule. |
| cv-44 | corrected | `boundaries_beyond_total` checks every boundary row. Only the classes keyed by page read Wikipedia rows with a page. |
| fA-43 | corrected | ANSWERS.md hedges it: "traced (likely, not proven: the writer itself was not run)". |
| cv-28 | corrected | C7 still carries the retired parity healer, but in its third sentence, not its opening. |
| fA-32 | could not reach | The record counts by source are confirmed: afg 4,519, manual 4,572. I did not rebuild the 298 records outside A30's grammar (not read: budget). |

For the `contradicts` rows, the "can both rules hold" sentence is in each row's `found`. Three cases where the two rules cannot both hold on stored data:
- **mashle 24:** A9's lift would land on the graft, 81, which A2 forbids as a position.
- **one-piece 214, 216, 319:** T28 says an unverified row is mixed with its anchor in place; the rows are stored as filler, where A1 forbids any anchor.
- **inuyasha 170:** A8 and A47 give it different END values.

The V5/V7 pair holds in words, but the continua boundary insert sets no source. The column default is `'wikipedia'` (`supabase/migrations/20260823100000_volume_boundaries.sql` line 22), so the next Wikipedia backfill deletes that row.

- **Counts:** 70 confirmed, 18 corrected, 1 could not reach, 1 wrong.
- **`verdictcheck`'s last two lines:** `90 claims: 70 confirmed, 18 corrected, 1 could not reach, 1 wrong` / `ok`.
- **Tool calls:** 27 of 45.
- **Read for yourself first:** fA-28, fA-25, t-29, cv-4, cv-31.
- **Beside the claims:** 59 anchors stand on episodes that have no episode row. A1 lets them pass, and the census's noncanon test skips them too.

Files:
- `/private/tmp/claude-501/s/012847902297/scratchpad/q12/checks/q12-c2/verdicts.jsonl`
- `/private/tmp/claude-501/s/012847902297/scratchpad/q12/checks/q12-c2/scripts/d1.py`
- `/private/tmp/claude-501/s/012847902297/scratchpad/q12/checks/q12-c2/scripts/d2.py`
- `/private/tmp/claude-501/s/012847902297/scratchpad/q12/checks/q12-c2/data/`