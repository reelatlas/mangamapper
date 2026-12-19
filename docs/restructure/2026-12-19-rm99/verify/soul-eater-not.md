# Verifier's report: soul-eater-not (RM99 wave 2, 2026-12-19; 40 tool calls, 174k tokens)

The agent's reply, whole, as it was returned (kept by the session; the agent writes no file).

# Soul Eater Not! — verification of the RM99 wave 1 verdict

**Answer: sound with fixes.** Every quote I could re-read is on its page and the figure 31 holds on two lineages. The proposals as written would not land: they move four of the values held in the 42-space and leave the rest behind.

## Recap baseline

| row | stored | verdict | verifier |
|---|---|---|---|
| `total_chapters` | 42, my ruling `N35` of 2026-08-28 | 31 | 31 holds under `N36`. It lands only as an edit of the `N35` map entry, never as a bare write. |
| `latest_known_chapters` | 41 | left as stored | No break at 31. It is also what makes today's display total 41, which the verdict does not say. |
| `total_volumes` | 5 | 5 | Holds: Square Enix, Yen Press, ja-WP. |
| ep 12 type | canon | same | Nothing to check; `A1`, `T26`, `T27`, `T28` not in play. |
| ep 12 `start_chapter` | 40 | 29, if I move spaces | Conversion holds: wiki 40 "Death Fest (Part 3)" is Yen Press "Chapter 29: Death Fest! (Part 3)". |
| ep 12 `end_chapter` | 42 | 31, if I move spaces | Holds: wiki 42 is the unnumbered chapter after Chapter 30, so 31 by `N36`. |
| ep 12 `chapters_adapted` | "40-42 (ch 40 from the Anya-vs-Meme fight onward; ep 11 already carried ch 40's opening arrival at the bell tower)" | "29 (from the Anya-vs-Meme fight onward; ep 11 carried its opening arrival at the bell tower), 30, 31 (the final chapter, printed unnumbered)" | A renumbering of my stored sentence. The ep 11 clause is carried over, not re-sourced. |
| ep 12 `continue_chapter` | 43, post_series, manual | not proposed | Missing. 43 against a total of 31 keeps the second census line red. It would be 32. |
| ep 12 `continue_note` | 600 characters, cut mid-list in the database ("…32, 33, "); names ch 42 and installments 19, 20, 25, 26, 28, 29, 32, 33 | not proposed | Missing. Every number in it is in the 42-space. |
| ep 12 anchor `note` | 600 characters, cut mid-sentence; "A4 END = 42 … A10 START = 40" | one parenthesis "should read…" | Wrong field: that parenthesis is in `continue_note`. The anchor note's 42 and 40 are not addressed. |
| ep 12 chapter rows | 40 partial, 41 whole, 42 whole (manual) | named inside a `why` only | Missing as proposals: 29, 30, 31, extents unchanged. |
| ep 12 divergence annotation | `chapters` "40-42", origin research | not mentioned | Missing: "29-31". |
| ep 11 | mixed, no anchor | no proposal; F4 says it holds "the opening of 40" | No row to change. That clause is on no cited page. |
| `N35` | `{chapters: 42}` | does_not_hold | Holds for the "(31, via the 35+36 merge)" detail. The magazine clause is `cannot_tell` by the verdict's own F1. |
| open flag `count_mismatch` | MU 19 vs AniList 41 | can close against F6 | Agreed: both figures re-read today. |

## Findings, by damage

**1. The proposals are half a cluster.**
- File: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json`, `proposals`.
- Four values move to the 31-space. Five stay in the 42-space: `continue_chapter`, `continue_note`, the anchor `note`, the three chapter rows and the annotation's `chapters`.
- Applied as written, the continue of 43 sits against a display total of 31. The brief's second census line stays red.
- The total is a ruled space: `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/chapter-spaces.ts` line 40 holds `{chapters: 42}`. By `N35` and `P8`, a stored 31 without that edit is a `ruling_violation`.
- What settles it: one package naming all nine values and the map entry's new reason.

**2. The scope call is put to me without two facts that bear on it.**
- The JOT sets are adapted. The wiki's own pages say:

  | wiki installment | adapted in |
  |---|---|
  | 21 | "Much of Chapter 21 was adapted as" Episode 4 |
  | 23 ("Bad at This") | Episode 7 |
  | 24 ("Bored") | Episode 7 |
  | 22 ("From Vegas with Love") | Episode 9 |

- In the 1-31 space that material has no chapter number. A later mapping of episodes 4, 7 and 9 would need the unnumbered-extra path (`N35`'s side_story clause, `A44`).
- Today's two census lines come from `latest_known_chapters` 41, not from 42. `displayTotal` in `/Users/sean/Projects/mangamapper/scripts/ingest/lib/continues.ts` line 133 picks 41 because it is within 80% of 42.
- So keeping 42 does not clear the census unless the 41 is dealt with too. The verdict leaves 41 "as stored" without saying this.

**3. F4 is `high` on one lineage.**
- The verdict says "Only souleater.fandom says chapter by chapter what eps 11 and 12 adapt." The protocol's rule is two independent lineages that each state the chapters. This is `medium`.
- "The opening of 40" in episode 11 is on no cited page. The wiki's Chapter 40 page names Episode 12 alone. The clause is my stored sentence, restated as a finding.
- What settles it: an episode 11 summary read against the Chapter 40 page, or the clause marked as carried over.

**4. `N35` `does_not_hold` outruns F1.**
- F1 could not settle whether the magazine printed numbers to 42. Proposal 1 is unconditional while proposals 2 to 4 say "only if Sean moves".
- The damage is small: `N35` follows the printed reading edition, and that is the volumes. Proposal 1 should still carry the same condition.

**5. Routes the verdict does not record trying.**

| route | what the verifier found |
|---|---|
| Media Arts Database (the record names it "the base chapter list … by printed number") | Two queries, zero contents entries for either Soul Eater work. Closed. |
| Gangan Online, Square Enix's own reader | Carries the series as title 685, but lists only 「第1話-1」 and 「第1話-2」 入学!. The Japanese numbering is 第N話; the late chapters are not shown. |
| Manga UP! (record: chapter listing only; robots allow all) | Not reached. My guessed search address answered 404, a guess and not a refusal. A lead. |
| Single-chapter digital editions | The wiki's Chapter 16 page records "2014, April 8th (iTunes)". Yen Press's series page lists only five volumes today. Their numbering is unread; if they ran to 42 it would be a second publisher numbering. A lead, not a finding. |

**6. Citation form.**
- F3's URL is the category listing; the four quotes are on the chapter pages (19, 36, 28, 31).
- F4's quote is a table assembled from four infoboxes, not the pages' own words. Each field is on its page.
- The wiki's infoboxes are wrong in places: Chapter 11 says number 10, Chapter 28 says 25, Chapter 34 says 24 and volume 3. Its Chapter 19 says "Volume 4" in the lead and "Volume 3" in the trivia. Page titles and prose carry the numbering.

## Lineages and confidence

| fact | lineages found | verdict | holds? |
|---|---|---|---|
| F1 end date 2014-11-12 | 2 (ja-WP, wiki); ANN not re-read | could_not_settle overall | Yes. The installment count is one lineage. |
| F2 volume numbering 1-30 plus unnumbered final | 1, the publisher read directly; the wiki's Chapters page lists the same 1-31 but reads the Yen Press e-book | medium | Yes. |
| F2/F5 the figure 31 | 2: Yen Press contents, ja-WP 全31話 (uncited) | medium | Yes. Not high: Japanese labels unread. |
| F3 the conversion table | Installment side 1 (wiki), volume side Yen Press, matched by title | medium | Yes. All 42 installments and all 31 numbers are accounted for once. |
| F4 | 1 for the episode side | high | No: medium. |
| F6 | AniList and MU each re-read by API | medium, reason inferred | Yes. |

## Checked and found sound

- All four proposals' `old` values match the context and the database, character for character.
- Arithmetic: 43 installments less 10 JOT less 2 merges is 31; contents entries 6 + 9 + 11 + 9 + 6 are 41.
- All five Yen Press contents quotes are in the fetched pages, the "Iit's" typo included.
- All eight wiki quotes are in the API bytes, verbatim.
- ja-WP: 全5巻, 全31話, 2014年12月号 and 終了日 11月12日 are there, with no reference beside 話数.
- Square Enix's volume 5 page carries 堂々完結ガガントス♪ and prints no contents.
- AniList 53661 reads chapters 41, volumes 5, FINISHED. MU reads "5 Volumes (Complete)", latest_chapter 19, anime end "Vol 5, Chap 41".
- The verdict's correction of my `N35` reason is right: the gap is ten JOT installments plus one merge, not the merge alone.
- No anchor on a filler row, no type change, no scope leakage from Soul Eater's own 113.

## Ten lines

1. Answer: sound with fixes.
2. Strongest: the proposals leave `continue_chapter` 43, both notes, three chapter rows and the annotation in the 42-space, and name no `N35` map edit.
3. Second: the JOT sets are adapted in episodes 4, 7 and 9 by the wiki's own pages, and the census lines come from `latest_known_chapters` 41; neither is in the flags.
4. Third: F4 is `high` on one lineage, and its "opening of 40" clause for episode 11 is on no cited page.
5. The figure 31 and the 40/41/42 to 29/30/31 conversion both hold.
6. Not settled by anyone: what the magazine printed, and the Japanese volumes' own labels.
7. Refused: nothing. No page answered a challenge, a sign-in or a block.
8. Not re-read: the ANN article and the MangaDex record. Neither decides a proposal.
9. Not checked: how the MU writer treats MU's "Chap 41" above a ruled total of 31.
10. Tool calls: 40 of 40. Downloads are in `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/verify-soul-eater-not/dl/`; nothing in the repo was written.
