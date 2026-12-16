# RM78: an episode's chapters as rows

**Status: my six calls answered 2026-12-15 (each recommendation). Steps 1 and 2 are done: the table holds 15,263 rows from 6,132 episodes, written 2026-12-15 on my yes to their dry run; 2,961 lists wait for step 3, whose card is drafted for my go (`docs/restructure/2026-12-12-rm58/wave4b.md` ▸ "Stage 2d").**
The page to try it on, any real episode's sentence beside the rows it would become: https://claude.ai/artifact/F89TXih4MuWQDC1smk79rT
(its source: `docs/restructure/2026-12-14-rm78/page/`).
The roadmap item: `docs/PLAN.md` RM78. My go for rows: `docs/restructure/2026-12-12-rm58/wave4b.md` ▸ "Sources:
scan readers are in; the finishing rule and Kenichi's dates ruled". The list this note is drawn from, every item
with its file and line: `docs/restructure/2026-12-12-rm58/s2b/B/` (`findings.md`, `rows.jsonl`, the scripts that
made each count), read on the live data on 2026-12-14. Eight of its figures were
counted again by a checker with its own code (`s2b/F/findings.md`): seven hold, and one was corrected here (211
series hold a list; 223 hold a position).

## 1. What exists today

### Where a chapter is stored for an episode

| what | where | how many |
|---|---|---|
| The sentence: the chapters an episode adapts, as text | `chapter_anchors.chapters_adapted` | 9,091 of 9,415 positions, 211 series |
| The last chapter (END) and the first (START) | `chapter_anchors.chapter`, `.start_chapter` | 9,415 and 9,087 |
| Who wrote the row, one word for the whole row | `chapter_anchors.source` | manual 4,819 · afg 4,519 · afg-continua 54 · mu 18 · wiki 5 |
| The continue point and its note | `chapter_anchors.continue_*` | 3,886 points |
| The same kind of sentence on a film or an OVA | `watch_order_entries.chapters_adapted` | 29 |
| The chapters a note is about | `episode_annotations.chapters` | 3,132 of 3,538 notes |
| Rows already: an episode beside a span of chapters | `episode_correspondence` | 63 rows, one series |
| The filler guide's own cell, as fetched | `ingest_afg_pages` (staging) | 5,994 episodes with chapters |

No table holds a source's own list of chapters. The database checks nothing about the sentence's shape.

### What the sentence holds: 12,508 entries on 9,091 lists

| shape | entries | as stored |
|---|---|---|
| A bare chapter | 3,786 | `3` |
| A range | 5,827 | `12-13` |
| A chapter and its pages | 1,245 | `25 (tail pages)` · `28 (bulk: remaining pages)` |
| A chapter and words | 1,224 | `32 (first half)` · `1-16 (Level Upper main story)` |
| A chapter with words around it | 175 | `4 (most) + minor ch-5 pulls` |
| Numbered by volume | 162 | `v1 ch 3 (from the respawn)` |
| Free prose | 88 | `NOT adapted` · `+ ending of 53 grafted` |
| A word and a number | 1 | `flashback 50-51` |

- 9,613 entries are plain (a bare chapter or a range)
- 2,895 carry words, on 1,924 lists

### Who reads the words

- Six functions of `scripts/ingest/lib/` split the sentence and look for words (`sliver.ts`, `coverage.ts`): half,
  most, tail, sliver, pages, partial, opening, remainder, wrap-up and more (each list quoted in `s2b/B/findings.md` ▸ 2)
- Two of them split the same sentence differently (one on commas only)
- The app never reads the sentence: it shows START and END

### How today's reader takes each entry

| it reads the entry as | entries |
|---|---|
| The whole chapter | 10,492 |
| A part | 1,731 |
| Nothing that finishes a chapter | 220 |
| Nothing at all | 65 |

- **879 worded entries are read as the whole chapter**: `56 (tail: Kuroko/Saten Bank list)`, `4 (most) + minor
  ch-5 pulls`, `141 (part) + anime-original`, `47-49 (to penultimate page of 49)`
- This is what batch 25's checks met: a first showing filed as a scene, a chapter in two page ranges never finished

### Who writes it

- The filler-guide cron writes its own 4,519 rows from the guide's cell
- A researched row is written by its batch's own apply script: 13 scripts, each with its own write. No one shared
  function writes a researched sentence
- The research agent is told to deliver a comma-separated list, never prose; batch 25 added a note in parentheses
  for every touch that is not a first full adaptation

### The words we already have for these ideas

| idea | word on the labels page | stored today as |
|---|---|---|
| Most of the chapter, or its main events | Shortened | a note of kind `abridged` (245) |
| Only part of the chapter | Partially adapted | a note of kind `partial` (622) |
| A scene from elsewhere in the source, placed here | Moved scene | a note of kind `graft` (304) |
| Footage or events already shown | Recap of earlier episodes | a note of kind `recap` (29) |
| A few pages at an episode's edge | none; the code says sliver | words in the sentence |
| Chapters an earlier episode adapted | "previously adapted" (a row's note) | worked out |
| Where a fact was read | Source: seven values, no scan reader | not stored on a chapter |
| How sure | Certainty: Derived, Worked out, Researched, Ruled | not stored on a chapter |

## 2. The shape the session proposes

### One row for each chapter an episode touches

A new table, `episode_chapters`. The range `12-13` is two rows. A chapter shown in two stretches of pages is two rows.

| column | what it holds | values |
|---|---|---|
| `series_id`, `episode` | the episode | |
| `watch_position` | a film or an OVA in place of an episode | one of the two is set |
| `seq` | its place in the episode's list | 1, 2, 3 ... |
| `work` | whose chapter it is | empty: the series' own source; else the other work's name |
| `volume` | only where the source is numbered by volume | |
| `chapter` | the chapter | a number; 10.5 is allowed; empty only on a row a volume names whole |
| `extent` | how much of the chapter this episode adapts | whole · shortened · partially_adapted · few_pages · moved_scene |
| `pages_from`, `pages_to` | its pages, where a source gives them | |
| `reshown` | shown before, and shown again here | yes or no |
| `first_episode` | the episode that first adapted it, when re-shown | |
| `note` | the words that are not structure | `Level Upper main story` |
| `written_by` | who owns the row | the five words of `chapter_anchors.source` |
| `source_kind` | where the fact was read | the labels page's Source values, with scan reader added |
| `certainty` | how sure | Derived · Worked out · Researched · Ruled |
| `verdict` | the research file or ruling behind it | a path or a ruling's key |

### What reads the rows

- **Which episode finishes a chapter** (my ruling of 2026-12-14): the first that adapts it whole or shortened;
  else the last that shows a first-time part; a later first-time piece is a note and never reopens it
- A row that is re-shown, a moved scene or a few pages never finishes a chapter and never sets END
- END, START, the continue point and its note are worked out from the rows by one function
- The sentence stays as display text, written from the rows: `12-13, 14 (pp 1-6)`
- A census check lists any position whose sentence, END or START is not what its rows give

### What stays, and what goes later

- `chapter_anchors` stays: one row a position, with END, START and the continue point
- `episode_correspondence` stays as it is: it holds a loose series' episode beside a span, a different fact
- The four note kinds that say how much (Shortened, Partially adapted, Moved scene, Recap) are read into the
  rows by their words when the lists are converted, never by their kind (a note's kind and its chapters say how
  it was filed: `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "How a stored note folds into rows",
  decision 12); the notes themselves stay until stage 3, and a census check lists a note that disagrees with its rows
- Stage 3's parts (what an episode is made of) group these rows by adding one column; no rename

### A second table, after the first: the source's own chapter list

`source_chapters`, one row a chapter of a manga: its printed number, its order, its title, its date, its volume,
its magazine issue, and where each was read. The Media Arts Database fills it to 2017 (my call 9 of 2026-12-14).
A chapter row can then point at a real chapter, and "chapters not adapted" is read from a list, not from a total.

### The steps, and what waits on me

| step | what | waits on me |
|---|---|---|
| 1 | The table (a migration that only adds) | my yes on this note |
| 2 | The lists whose every entry is plain converted by script, each whole (the count: see the dry run) | its dry run: counts and examples |
| 3 | The 2,895 worded entries read from their words by agents, a checker over a sample | the list by kind; what cannot be read from its words goes to research |
| 4 | One function reads the rows; old reading beside new | **the dry run of every END, START, continue point and note that moves** |
| 5 | One shared writer; the cron, the apply and the research protocol deliver rows; the sentence written from them | nothing |
| 6 | Batch 25's wave 1 applied; hand-set continue points retire (`C7`, through `/add-rule`); Naruto Shippuden's six | each dry run |
| 7 | `source_chapters` and the Media Arts Database | its plan card |

Estimate for steps 1 to 4: three sittings; about 2 million agent tokens, most of it step 3's reading.

## 3. Decided by the session, by principle (mine to reverse)

- **A row is one chapter, not a range.** "Which episode first adapted chapter 530" is then one lookup, and a
  chapter can point at the source's list. A range in rows would bring the sentence's splitting back in another form
- **The row uses the words the labels page already has** (Shortened, Partially adapted, Moved scene): one idea, one name
- **Films and OVAs share the table.** The same fact, a telling adapts a chapter, has one home
- **Every row says who owns it and where it was read**, as two columns: the cron may only rewrite rows it owns (`P8`),
  and "scan reader" is a place a fact was read, never an owner
- **One shared writer for researched rows**, since thirteen scripts each writing their own is how a rule gets
  inlined (`P2`)
- **A list is written whole, or it waits whole for step 3** (the conversion, 2026-12-15): a worded entry can become
  more or fewer rows than its span, so no place is kept for it. A list waits, with the first reason that applies: a
  worded entry or one whose chapters cannot be counted; a number written oddly (a leading zero, a trailing zero after a
  dot, a thousands comma of any shape outside parentheses, a character outside digits, one dot, one hyphen and
  spaces); a source not counted in chapters, until I rule how a row says which work its numbers count in; a chapter
  outside its START to END; a chapter listed twice; a chapter another position's sentence names anywhere, read greedily (inside
  parentheses or brackets, after words, `68a` for 68, `56.5` for 56; only a page, an episode, a volume, an ordinal or a
  fraction set aside, and since 2026-12-16 the rest of a page list inside a parenthesis:
  `docs/restructure/2026-12-16-rm78-step3/RECORD.md`, decision 1), since holding is always safe and only my boundary case's own partners are excused; a neighbor (only filler
  between) that holds any entry whose chapters cannot be read, whatever its own reason, since it could hide a shared
  chapter
- **The one shared chapter step 2 writes is the boundary case**: it is the last listed and highest chapter of one
  list and the first listed and lowest of the next (any list between holds only it), both plain, with only filler
  between; the stored positions must agree: the first one's END is that chapter, and the next one's START is that
  chapter or empty. It is Partially adapted, Worked out, on each, as my continue point reads it today; an overlap of
  two chapters or more waits (`lib/episode-chapters-convert.ts#boundaryChapters`)

## 4. My calls

1. **The word for the whole chapter.** Today nothing names it; a bare number means it.
   - Recommended: "Whole chapter", shown as the bare number, never as a tag
   - Or: "As written", which the labels page uses for how faithful a part is
2. **A few pages at an episode's edge: its own kind, or a part with its pages?**
   - Recommended: its own kind, "A few pages": five pages or fewer, owned by the neighbouring episode (rules `A10`,
     `A47` today). By the read of 2026-12-14, 167 entries say tail or end and 189 hold a scrap word, most with no page
     numbers, so pages alone cannot carry it
   - Or: Partially adapted with pages, and no page numbers means a real part
3. **The word for material shown again.**
   - Recommended: "Re-shown", with the line "First adapted in ep N"
   - Or: "Second showing" (the census's word today), or "Recap" (which also names an episode's format)
4. **A chapter only ever shown as moved scenes or a few pages.**
   - Recommended: never finished; it is listed with the chapters not adapted, with a note naming the episodes that
     show a piece
   - Or: finished by the last episode that shows any of it
5. **The reading of the 2,895 worded entries (step 3).**
   - Recommended: agents read each entry from its own words, no outside source; a checker reads a sample of every
     kind; an entry the words do not settle is a research row. About 1.5 million agent tokens
   - Or: a script's best guess for all, and research only where the dry run moves a point
6. **The order: rows first, the source's chapter list second.**
   - Recommended: as the steps have it; the Media Arts Database needs its own way in and its own card
   - Or: both tables in one migration, the list empty until it is filled
