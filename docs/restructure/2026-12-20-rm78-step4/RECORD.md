# RM78 step 4: the walk and the note read the rows (the workshop)

Opened 2026-12-20, the twelfth sitting, on my yes of that day. The plan and my words: `docs/FINDINGS.md` ▸ Thirteenth
pass ▸ "The workshop". What is agreed before any page: the rows are the truth; the chapters list, START, END, the
continue point and the note are worked out from them; every note is generated; the continue point is the earliest
chapter an episode leaves open; a glimpse is shown in the note.

| step | what | where it stands |
|---|---|---|
| 1 | Page 1, what exists: each kind of fact a row holds, its count, one real episode for each | published 2026-12-20, awaiting my reaction: https://claude.ai/artifact/4RFQMKKLzMtmdszKeuwyTt (source: `page/`) |
| 2 | Page 2, the words: one recommended phrase a case, and their order | after my reaction to page 1 |
| 3 | The build: the walk and the note read the rows; a dry run of every value that moves, by kind | after the words |
| 4 | The weights: the edges on a piece of one or two pages, in RM81's waves | with wave 3 |

## Page 1

Built by `page/build.py` from `page/spec.json` (every word), `page/counts.ts` (every number, read from the database)
and `page/cases.ts` (each episode's chapters, continue point and note, from the repo's own walk,
`lib/continues.ts#readContinueRulingInput`). `page/scripts/shots.mjs` renders it at 1280 and 390 px in both themes and
checks it (nine checks, all passing before it was published).

What the page found, read 2026-12-20:

- 23,817 rows on 8,708 episodes; 725 episodes with a position have no rows yet.
- On 395 of 8,667 episodes the chapters the walk reads from the hand-written list differ from the chapters the rows
  hold as adapted (first shown, not a glimpse, not a moved scene, up to the END). Twelve of them are on the page:
  an empty list (Saint Seiya 40, Bleach: Thousand-Year Blood War 31, Ajin 1), a re-shown chapter counted as adapted
  (Kingdom 82, My Hero Academia 169), a moved scene counted (Beastars 27 and 47, A Couple of Cuckoos 36), the two
  skipped chapters shown as the list (Kimi ni Todoke 39), prose read as nothing (Fist of the North Star 144).
- The stored column for a row's story weight already admits `turning_point`, `main_story`, `side_story` and
  `glimpse` (`lib/episode-chapters.ts#EPISODE_CHAPTER_STORY_WEIGHTS`); only `glimpse` is written, on 6 rows.
- The opened row was sketched in words on 2026-12-16 (`../2026-12-16-rm78-step3/examples/`, my answers as
  recommended): a part with its pages, "finished here", a moved scene, a re-shown chapter with its first episode,
  shortened, best estimate. None of it is built. One of its answers meets my words of 2026-12-20: there, a moved
  scene shows when the row is opened; my words of today put an out-of-order chapter in the list with a note
  (150, 172 to 175). Page 2 puts the two side by side.

Cases my words of 2026-12-20 add, each on the page: several episodes starting on one chapter (case 5), the rest of a
chapter after a glimpse (case 7), a chapter far out of order in the list (case 10).
