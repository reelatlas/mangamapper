# RM78 step 4: the walk and the note read the rows (the workshop)

Opened 2026-12-20, the twelfth sitting, on my yes of that day. The plan and my words: `docs/FINDINGS.md` ▸ Thirteenth
pass ▸ "The workshop". What is agreed before any page: the rows are the truth; the chapters list, START, END, the
continue point and the note are worked out from them; every note is generated; the continue point is the earliest
chapter an episode leaves open; a glimpse is shown in the note.

| step | what | where it stands |
|---|---|---|
| 1 | Page 1, what exists: each kind of fact a row holds, its count, one real episode for each | published 2026-12-20; my reaction the same day: good, more context and the recommendation wanted |
| 2 | The words: one recommended phrase a case, and their order | folded into the same page at round 2, on my word (https://claude.ai/artifact/4RFQMKKLzMtmdszKeuwyTt, source: `page/`); awaiting my calls below |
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

## Rounds

**Round 1, what exists** (2026-12-20, the page). Built and published as above. Picture: `page/shots/round-1-1280-light.jpg`.

**Round 2, today and recommended side by side** (2026-12-20, the page). My note: "I need a little help understanding what is the column. Oh, rule words it today ... And then your column sketched ... if you have like a recommended in there ... how we'll potentially showcase it in the UI with episode, chapter, continue point, and note. Then anything that's just ... to help me understand the back end, that can be in like a column next to it ... only on back end"; and examples with a range of chapters and chapters out of place. The cause: the page listed what exists and held the recommendation back for a second page (S70), and two column heads were the session's shorthand. The change: the heads are "Note written automatically today" and "Recommended note", with a legend; a list "What I recommend"; each case draws two tables in the screen's four columns, today (the repo's walk, read from the list) and recommended (`page/sketch.ts`, a sketch of the rules run on the stored rows), each with a fifth column, back end only; the continue point is the chapter alone and the note carries the rest; a line for every episode whose chapters or continue point the recommendation moves; the stored list and rows fold away under each case; one case added (a skipped chapter adapted later, whole: Jujutsu Kaisen 30). The evidence: 11 checks pass at 1280 and 390 px in both themes (`page/scripts/shots.mjs`); the page kit's check passes; the live file is the built one by its hash (`17ee0337ccad`, 119,979 bytes, the artifact's file list against `shasum`). The page has no script, so there was no script to check or smoke-call. Not read back in a browser tab after the publish. Picture: `page/shots/round-2-1280-light.jpg`.

**Round 3, Naruto 96 to 100 in case 2** (2026-12-20, the page). My note: "Okay, as I'm reading through this, I realize I need a little bit more context on some of these. For number 2, chapters left open, can I see in the Naruto examples, can I see what episodes 96, 97, and we have 98, and then also 99 and 100 look like? That way I can just kind of understand like, yeah, basically the today and the recommended, but including like that list, so I can have a better context of how it will flow, because I think I just need more context to be able to make understand like what will be helpful to our users or not." The change: case 2 shows episodes 96 to 100 in both tables; an episode with no position draws a dash for its chapters and its continue point (97, filler; 99, mixed, no position stored, its annotation in the back-end column); every row carries its type beside its number. What the run shows: after episode 98 the recommended continue point is 173 (today 174), and after episode 100 it is 179 (today 181), since chapter 179 is held there as a part (its Lee scenes) and nothing later is stored as finishing it. The evidence: 11 checks pass at both widths and themes; the page kit's check passes; the live file is the built one by its hash (`ebbfe0db6515`, 125,112 bytes). Not read back in a browser tab after the publish. Picture: `page/shots/round-3-1280-light.jpg`.

What the sketch gives on the page's 41 episodes (37 at round 2): the chapters differ from today's reading on 12, and the continue point moves on 9 (Naruto 98, 174 to 173; A Couple of Cuckoos 34, 105 to 104; Jujutsu Kaisen 30, 80 to 79; Beastars 27, 114 to 107, and 47, 176 to 177; D.Gray-man 98, 143 to 144; Dragon Ball Z 19, 211 to 212; Fist of the North Star 144 stays 195 with nothing set by hand, on rows assumed until wave 3).

The recommended phrases, each written by rule from the rows: "Ch 173, 174 partially adapted" (every chapter left open); "Ch 51 begun in ep 25" (a part whose first part is in an earlier episode); "Ch 28 partially adapted, begun in ep 39" (both); "Glimpse of ch 62"; "Ch 276 re-shown from ep 81"; "Scene from ch 184"; "Ch 172-176 shortened"; "(best estimate)" after the words it qualifies; the skip and stepped-over notes as today.

Resume: my calls on the page's recommendations, then the build (step 3) with its dry run of every value that moves.

| my call | the recommendation first, then the other choice | where it stands |
|---|---|---|
| 1. The phrases | As listed above, one a fact, in chapter order, joined by " · ". The other choice: my own words for any of them | open, mine |
| 2. A moved scene's chapter in the chapters list | In the list, the note saying it is a scene (my words of 2026-12-20: "150, 172 to 175"); this changes my answer of 2026-12-16, where it showed only when the row was opened. The other choice: out of the list, named in the note only | open, mine |
| 3. The rest of a chapter after a glimpse | Counts as the whole chapter (Demon Slayer 32's chapter 62). The other choice: a part, noted | open, mine |
| 4. A chapter shown once, as a part, and never again | Stays open: the continue point is that chapter (Jujutsu Kaisen 30 reads 79). The other choice: counted finished where no later episode goes on in it | open, mine |
| 5. "(best estimate)" on screen | Shown in the note, as I answered on 2026-12-16. The other choice: back end only for the first pass | open, mine |
| 6. Demon Slayer 32's two pages | Keep them a glimpse. The other choice: a part, END back to 64 | open, mine (carried from the reply before) |

