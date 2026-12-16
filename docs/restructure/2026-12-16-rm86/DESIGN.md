# RM86: one model for a universe (the design note)

**Status: a first draft, written by the session on 2026-12-16 for my reading. Nothing is built, no word here is
agreed, and no table changes until I have answered the calls at the end.** What exists today is `EXISTS.md` beside
this file (635 rows, read blind; my yes to its names, 2026-12-16).

## What I asked for

My words (2026-12-16, `docs/PLAN.md` RM86): anything related to an IP "needs to have some type of data logic so it
doesnt live like 1 off notes that are hard to source ... tie data to an overarching IP, then within that IP understand
what is part of canonical series and what is considered one offs or fillers and what is considered like cohesive arcs".

## The model, in five words

| word | what it is | one example |
|---|---|---|
| **universe** | everything that tells one property's stories | Naruto |
| **work** | one published thing inside a universe: a manga, a novel, an anime series, a film, an OVA | *Naruto* the manga; *Naruto: Shippuden* the anime; *Itachi Shinden* the novel; *The Last* the film |
| **unit** | a numbered piece of a work | chapter 678; volume 72; episode 455 |
| **link** | one fact joining two works or two units, with a kind from a fixed list | "episode 455 adapts chapter 678, a few pages"; "*Shippuden* continues *Naruto*" |
| **arc** | a named run of a work's units | "Sisters arc": chapters 18 to 39; episodes 32 to 40 |

A note stays, as words for a reader. It stops being where a fact lives.

## What each piece that exists becomes

One recommendation a row. "Today" is counted from the rows (`EXISTS.md`).

| today | count | becomes | what changes |
|---|---|---|---|
| a franchise, with member series | 54; 142 of 375 series | a **universe** | every series gets one, a universe of one member too (233 series have none today) |
| a member's role, in a ruling's reason | 92 sentences | a **link** between two works | "sequel", "spin-off", "remake" leave the sentence |
| a series | 375 | a **work** (an anime series) | the series row stays as it is; it gains its work |
| a season or a part of a series | 738 components | a **part** of that work | no change in kind; the 24 with only an order get a place |
| the manga a series adapts | 280 ids on series | a **work** (a manga) | the source gets a row of its own, once, however many series adapt it |
| a named work in a chain | 28 in 9 chains | a **work**, and **links** "continues" | the chain is read from the links |
| a film, an OVA, a special, a recap | 854 | a **work** | its category and "position ruled or derived" leave the note's opening words for columns |
| a link between two series | 186 | a **link** | one direction for all; where it came from is a column; the 9 doubled pairs and 2 self-links go |
| a work named only in text | 50 names | a **work** | "Kanna ch 12" points at a row |
| an episode | 20,368 | a **unit** | no change |
| a chapter | a number only | a **unit**, with its title, date and volume | RM87's table, as designed |
| a volume | 3,194 rows on 146 manga | a **unit** | no change in kind; it points at its work |
| which chapters an episode adapts | 23,464 rows | a **link** between units | built (RM78); `work` on a row points at a work's row in place of a typed name |
| an episode that matches another series' episode | 63, one series | a **link** between units | same table as the rest |
| an arc | 8 rows, one series; about 3,200 mentions in notes | an **arc** | chart labels and researched names become rows over units |
| a note on an episode | 3,538 in 13 kinds | words only | each kind's fact moves to a link, an arc or a column, kind by kind; a count of notes that still hold a fact goes down to 0 |
| where a fact was read, how sure | "research-tier" in 4,115 notes | columns on every row | the four the chapter rows carry: who wrote it, where it was read, how sure, the file behind it |

## The fixed lists (the words are my call)

Each list is short on purpose. Proposed words first, what they replace today beside them.

**A work's kind** (what it is)

| proposed | replaces today |
|---|---|
| manga | `source_type` manga (and manhwa, manhua as stored today) |
| light novel · novel · web novel | `source_type` words, 44 light-novel series |
| visual novel · game · original | `source_type` words |
| anime series | a series |
| film · OVA · special · recap | `watch_order_entries.kind`: movie 300, special 281, ova 198, recap 72 |

**A link between two works** (one direction for all: from the later or derived work to the one it rests on)

| proposed | reads as | replaces today |
|---|---|---|
| adapts | "the anime adapts the manga" | `source_relation` adaptation (335); "adapts the series' own instrument" (135); "adapts another work" (39) |
| continues | "Shippuden continues Naruto" | `sequel` 50, `prequel` 28 (one fact stored both ways); chain order |
| side story of | "the OVA is a side story of the series" | `side_story` 16; "original side story" (181) |
| spin-off of | | `spin_off` 18, `parent` 24 |
| retells | a remake, an alternative version, a second adaptation | `remake` 6, `alternative` 44; "an alternative adaptation" (71) |
| compiles | a recap or a compilation film | "recap / compilation" (70) |
| crosses over with | | "crossover by shared characters only" (4) |

**A link between two units**

| proposed | replaces today |
|---|---|
| adapts, with how much (`whole`, `shortened`, `partially_adapted`, `few_pages`, `moved_scene`) | `episode_chapters`, as built |
| shows again | `reshown` with `first_episode`; the `recap` notes (29) |
| matches | `episode_correspondence` (63) |

**A work's standing inside its universe** (what I called "canonical series, one offs or fillers")

| proposed | means | replaces today |
|---|---|---|
| main story | the line the universe's source tells | the franchise's base member; a chain's works |
| side story | part of the same story, off its line | `side_story`, "original side story" |
| another telling | the same story told again | `alternative`, `remake` |
| outside the story | nothing the source's story rests on | a related work's `standing` filler (368) |

An episode keeps its own three types (`canon`, `mixed`, `filler`: rule T25). This list is for works.

## What does not change

- **A position shown to a user is true.** Nothing here derives a number; it gives facts a home.
- **A ruling stays a typed map entry with its reason.** The reason stops being the only place its fact lives.
- **The episode list, the position math, the continue point.** They read the same rows as today.
- **No row is deleted to make the model** (P40). A row that is wrong (a self-link, a doubled pair) is listed and ruled.

## The order to build it

Each step is small, ends with a count that went to 0 or a table read back, and leaves the product working.

1. **Works.** A table of works, filled from what exists: one for each series, each source manga (280), each chain work (28), each film, OVA, special and recap (854), each name in text (50). Done when every one of those points at a work and no work is made twice.
2. **Links between works**, one direction. The 186 relations, the franchise roles and the related works' categories are read into it; the doubled pairs and self-links come to me as a list. Done when the old relation table and the note openings can be made again from the links.
3. **A universe for every series.** Done when no series is without one.
4. **Chapters as rows** (RM87, its design standing): titles and dates first from the 109 pages already saved.
5. **Arcs as rows.** The chart's labels first (1,804 rows on 16 series already carry one), then researched names.
6. **Notes, kind by kind.** For each of the 13 kinds: the fact it holds, the row that will hold it, the count left. The class that counts notes still holding a fact reaches 0.
7. **The screen.** What a visitor sees of a universe is its own design pass, mine by eye, after the rows exist.

## The roadmap items this gathers

| item | becomes |
|---|---|
| RM76, one story across series | steps 2 and 3: "continues" links inside one universe |
| RM21, the arc model | step 5 |
| RM14, the extras programme | steps 1 and 2: every film, OVA and special is a work with links |
| RM80 step 5, a novel mapped in the novel | steps 1 and 2: the novel and its manga are two works, the manga "adapts" the novel |
| RM87, every chapter a row | step 4 |
| RM16's sidecars, RM7's queue | each line is a work, a link or an arc once step 1 lands; none stays a sentence |

## What the inventory found that is wrong today

Eight faults, in `RECORD.md`. Two belong to this design and are fixed by it (relations with no one direction; a
second map of relations that disagrees with the first). The other six are small and separate.

## My calls

1. **The five words**: universe, work, unit, link, arc. Or others I would rather read on the screen and in the docs.
2. **The top word: "universe".** RULED 2026-12-16, my words: "i actually love universe -- and it lends itself to words like alternate universe ... can we actualyl go with universe instead of franchise? that feels fun and cool". The note's first draft said "IP" and the session recommended "franchise"; the code says `franchise` today (the table, its 54 rows, the census class `series_without_franchise`), and takes the screen's word when step 3 is built, the stored key migrated (S29). Open beside it, mine: whether a work's standing "another telling" reads "alternate universe" where a retelling leaves the story (Road to Ninja), and stays "another telling" for a remake of the same story.
3. **A work's kinds**: the list above.
4. **Links between works**: the seven words, and the one direction.
5. **A work's standing**: the four words. This is the list a visitor would see most.
6. **The order**: works first. The alternative is chapters first (RM87), which pays off sooner on the screen and later for films and side stories.
7. **How I judge it**: a page of one real universe (Naruto: two anime series, the manga, eleven novels, the films) drawn from today's rows in this shape, before step 1 is built. Recommended.
