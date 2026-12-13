1. R11 against T27 **holds.** R11 (r.ts:205) still allows `anime-only-canon`, and validate.ts:83 from batch 20 on refuses any verdict that names it. I found the eleven type corrections whose type is exactly `anime-only-canon`: 2 in batch 14, 2 in batch 15, 7 in batch 17. They sit in research verdict files, not in the database. T27 is the later rule, but its record does not name R11.
2. `divergence` with two meanings **holds.** It is on 430 canon rows, 133 mixed and 282 filler, and 28 series carry it on both canon and filler rows. T28's clause (2026-09-02) is the later one, and no record narrows the word.
3. 70 mixed rows on six studio originals **holds in part.** The count holds (yu-gi-oh-gx has 32), but no T rule forbids mixed on an original: T18 even says an original can carry filler. What the registry does not record is what "canon" means on such a row.
4. The 258 staged rows all canon by default **holds.** They span 34 series, minted by wiki 181, manual 59 and anilist 18, and none has an AFL page. Only the census list `type_default_unclassified` tells a default canon from a classified one; nothing stored does. T31 is later than T17 and does not say it replaces it.
5. The hidden anchor on rurouni-kenshin-2023 episode 34 **holds.** The episode is canon with an author adoption, a graft at chapter 81 and an afg anchor at chapter 81. assemble.ts:99–106 drops the chapter for any adopted row, so the anchor is never drawn. T28 reads it a third way: a graft is a sliver and earns no anchor. T26 is later than T14, and neither record says which governs.
6. The overturned count **holds in part.** Of 1517 staged AFL anime-only-canon rows, 887 join to one stored series: on originals and games 531 are canon; on adapted series 222 are filler, 23 mixed and 111 canon. The canon figure matches T27's own design (387 original + 131 game = 518), so it is T27 working as written, not drift. I did not separate ruled from unruled rows, so the 460, 232 and 13 are not re-counted. Settling them needs the overrides map read out as JSON.
7. **Sketch: six facts per episode** (106 words in the file).
   - What it adapts: the series' source, a work on its reading chain, another work, or nothing.
   - How much: whole, substantial, a sliver, or none, plus how much is recap.
   - How faithfully: faithful, altered, or departs.
   - Whose standing: the author made or adopted it, the studio, the community, or none.
   - Dropped from canon later: yes or no.
   - Format: tv, ova, special, movie or recap.
   - Canon, mixed and filler would then be worked out from these, and each annotation kind is one value of one fact.
8. **First-round verdicts I would change:**
   - T14: from `sound` to `contradicts` with T26, because of rurouni-kenshin-2023 episode 34.
   - T27: from `sound` to `unclear`, for what the canon half of a mixed row means on an original.
   - T17: add claim 4 to its `stale` verdict.
9. **Tool calls:** 14 of 20.
10. **Files I wrote:**
    - The answers: `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/crossing.jsonl`
    - The scripts: `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/scripts/cross.py` and `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/scripts/afl.py`
    - The data: `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/cross.txt`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/afl.txt`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/afl-raw.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/series-vis.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/eps-minted.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/rk34-anchor.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/rk34-annos.jsonl`