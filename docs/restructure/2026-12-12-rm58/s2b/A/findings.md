I read 16 records about the continue point, and the registry is out of step with the build and the rulings on 11 of them: 6 differ, 4 are missing, 1 has no rows, and 5 hold. Every line of `rows.jsonl` parses and has every field of the brief, every verdict is one of the five words, and every quote is found verbatim at the file and line it names.

The live counts, read today with GET only: 9,415 anchors. By `continue_kind`: null 5,533, open 2,719, walk 946, post_series 206, parity 11, hole 0. By `continue_source`: null 5,529, healer 2,987, manual 899, source 0.

## The rows that are not `holds`, worst first

**1. differs: `outside.ts:9`, a null `continue_kind`**
- **Stored words:** `how: 'No continue point on that position'`
- **Code:** `scripts/ingest/lib/ledger/c.ts:139` (C6), "elsewhere the display derives it". The healer clears a row to null when the point is the plain end + 1 with nothing to note (`heal-coverage-continues.ts`, the CLEARED branch). The W1 card says the same: "The plain next-chapter case, 5,792 points, stores no word at all" (`page5/words.py:226`).
- **Ruling:** `wave4b.md:865`, "**The point flows forward on every row.**"
- **Rows today:** 5,533. Of these, 5,529 hold no point and no source. The other 4 hold a point and a source but no kind: to-love-ru 32, we-never-learn-bokuben 26, blood-blockade-battlefront 12, ouran 26, all on loosely mapped series.
- **Which side:** both the code and the ruling. A null kind means "next chapter, worked out by the display", not "no continue point".
- **Edit:** empty, since no ruling gives the words.

**2. differs: `chapter-position.ts:24`, Next chapter (stored `walk`)**
- **Stored words:** `label: 'Next chapter', means: 'The episode ended on a chapter\'s last page'`
- **Code:** `coverage.ts:411`, `facts.value > Math.floor(end) + 1 ? 'walk' : 'default'`, plus `kindFor` at `coverage.ts:445`, which also stores an end + 1 point with a note as `walk`.
- **Ruling:** `page5/words.py:228` (W1, which my rulings closed at `wave4b.md:1372`), "The label is worked out from the two numbers, not read off the stored word."
- **Rows today:** 946. 728 sit on end + 1, 215 further on, and 3 on the end chapter itself.
- **Which side:** both. The registry maps every `walk` to Next chapter, which is wrong on 218 rows. Its "last page" line is also narrower than the code's `FINISHED = substantively adapted (T28)` (`coverage.ts:14`) and the ruling at `wave4b.md:1291`, "whole or in substance".
- **Edit:** empty.

**3. differs: `chapter-position.ts:34`, After the finale (stored `post_series`)**
- **Stored words:** `label: 'After the finale', means: 'The anime is over, and the source goes on from here'`
- **Code:** `coverage.ts:412`, `if (opts.finale) kind = 'post_series';`
- **Ruling:** `wave4b.md:500`, `ends here or not": the flag reads "Last episode"; "Manga fully adapted" is a case of its own`. Line 499 adds "as we dont know if anime ends here", which contradicts "The anime is over". W16, also closed, makes the finale a yes or no beside the case (`page5/words.py:168`).
- **Rows today:** 206, which hide their case: 170 on end + 1, 27 on the end chapter, 9 further on.
- **Which side:** the ruling. The stored word itself is kept by C6.
- **Edit:** `label: 'Last episode'`. W16 also changes the record's shape, not only its words.

**4 and 5. differs: `any-value.ts:80` and `any-value.ts:88`, `continue_source` manual filed under Certainty**
- **Stored words:** `how: 'Hand-set and frozen: no healer may overwrite it. Not counted yet'`, landing on both Researched and Ruled.
- **Code:** `continues.ts:9`, "manual — an apply / ruling (never overwritten; the healer may stamp a".
- **Ruling:** `page5/words.py:151` (W6, ruled as recommended at `wave4b.md:1387`), `What the word says is "frozen", a right. It stays as "Written by"; the split is not in anything stored`
- **Rows today:** 899.
- **Which side:** the ruling. "Hand-set and frozen" holds against `wave4b.md:1428`. "Not counted yet" is stale: 899 today, and the W6 card counted 899 too.
- **Edit:** `Written by: hand, frozen` (`page5/words.py:214`). The registry has no "Written by" question to hold it yet; the W6 card puts that in stage 3.

**6. differs: `chapter-position.ts:19`, Mid-chapter (stored `open`)**
- **Stored words:** `label: 'Mid-chapter', means: 'The episode stopped partway through: start that chapter again'`
- **Code:** `coverage.ts:411`, `let kind: ContinueKind = facts.partial != null ? 'open'`
- **Ruling:** `wave4b.md:544`, `one word, "Partially adapted", for the label, the case and the note`, answered yes at `wave4b.md:585`.
- **Rows today:** 2,719, all pointing at their end chapter, so the meaning holds against the code.
- **Which side:** the ruling, on the label only.
- **Edit:** `label: 'Partially adapted'`. The W1 card's "Mid-chapter" came earlier and is overtaken.

**7. no_rows: `chapter-position.ts:29`, Skipped chapter (stored `hole`)**
- **Stored words:** `label: 'Skipped chapter', means: 'The anime jumped over a chapter: read it first', status: 'in_use'`
- **Code:** `continues.ts:37`, "'hole' retired 2026-12-13, read on a stored row, never written".
- **Ruling:** `wave4b.md:879`, the C6 "after" column: `open`, `walk`, `post_series`.
- **Rows today:** 0.
- **Edit:** `status: 'retired'`. No meaning line is ruled for a retired word.

**8. missing: the case "past adapted chapters"**
- **Code:** `coverage.ts:411` (and `steppedOver`, `coverage.ts:273`).
- **Ruling:** `page5/words.py:228`, "Further on: Past adapted chapters." The tenth note's "Previously adapted" (`wave4b.md:933`) is the word for the note.
- **Rows today:** 215 `walk` and 9 `post_series` points sit further on.
- **Edit:** empty. Which of the two words names the case is not ruled.

**9. missing: "Manga fully adapted"**
- **Code:** not built. `wave4b.md:1129` says "**Not built:** the last episode's line".
- **Ruling:** `wave4b.md:1057`, `**"Manga fully adapted" only where no chapter was left out**`
- **Edit:** `Manga fully adapted`.

**10. missing: "Out of order" as a tag on the series**
- **Code:** none found in `scripts/ingest/lib` or `src/lib`. The registry has "Out of order" only as an episode part (`episode-parts.ts:92`).
- **Ruling:** `wave4b.md:869`, `**"Out of order" is a tag on the series**, never a note on a row`
- **Edit:** `Out of order`.
- The row's code quote is the build record's "Not built" line, which names the last episode's line rather than this tag. That quote is the weakest in the file.

**11. missing: `continue_source` value `source`**
- **Code:** `continues.ts:12`, "source — afg-continua's parsed continue-from (re-derived by the source)". It is typed at line 17 and read by the healer at line 49.
- **Ruling:** none.
- **Rows today:** 0.
- **Edit:** empty. A row written with it would fail `label_outside_list`.

## The rows that hold

- The question itself: "Where does the reader pick up the source?"
- `parity`: 11 rows, all hand-set on Rosario + Vampire; its healer is written and not yet run.
- A null `continue_source`: 5,529 rows, none holding a point.
- `healer` filed as Worked out (W5): 2,987 rows.
- "Loosely mapped": 16 hand-set points are left over on those 10 series, which the healer skips.

## Summary

1. **Strongest finding:** `outside.ts:9` tells 5,529 rows they have no continue point, when C6 and the healer mean "next chapter, worked out by the display".
2. **Second:** Next chapter is stamped on every `walk`, and 215 of the 946 are past-adapted cases. The registry lacks the case the code computes.
3. **Third:** After the finale contradicts the "Last episode" ruling ("we dont know if anime ends here") and hides the case on 206 rows.
4. **Not read:** I read the ledger's `C2`, `C3`, `C5`, `C7` and `A44` only by title and the parts that touch the display. `census-checks.ts` and `audit-ui-truth.ts` I read only where they name a continue.
5. **Not reconciled:** the census note at `wave4b.md:1196`, "44 still carry hole", was not compared row by row with today's 0. The conversion of 2026-12-14 explains it.
6. **No outside sources were needed.** The database was read through `q.mjs` only.
7. **The orchestrator should read for itself:** row 6 (Mid-chapter). It rests on reading "the case" at `wave4b.md:544` as the continue case. Row 3 (W16): the edit gives the words, and the record's shape still needs a decision. Rows 4 and 5 (W6): the ruled words have no home in the registry yet.
8. **Tool calls:** 28 of the 60 budgeted.
9. **Files written:** `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/rows.jsonl`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/anchors.jsonl`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/anchors-wide.jsonl`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/anchors-end.jsonl`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/loose.jsonl`
10. **Scripts:** `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/scripts/count.py`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/scripts/cases.py`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/scripts/loose.py`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/scripts/build_rows.py`, `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/scripts/check.py`. Nothing in the repo was changed.