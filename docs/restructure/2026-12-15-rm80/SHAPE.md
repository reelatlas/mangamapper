# RM80 step 2: the shape of "Mapped in" (put to me 2026-12-16)

Status: agreed by me 2026-12-16, each call as recommended ("yes for the small ones yes to all yoru recommendations"); not built yet (RM80 step 2). With it my ruling of the same day: The Apothecary Diaries is mapped in its manga adaptation, the Square Enix manga (`apothecary-mapped-work.json`). When RM86's model of works lands, these two values become a series' first mapping. The words are mine since 2026-12-16 (`WORDS.md`). What exists today is
`findings.md` beside this file; the lines below are its short form.

## What exists today

- **The kind of source** is stored and right: `series.source_type` (manga 276, light novel 44, anime 39, visual novel 9, video game 4, manhwa 2, webtoon 1)
- **A manga attached to the series** is stored: `series.manga_anilist_id` (280 set). On Slime it is the novel's manga adaptation
- **Which work the numbers count in** is stored nowhere. It is known only from rulings and notes
- **Three light novels hold positions, each a different way:** Re:Zero in the novel's own volumes; Slime in its manga adaptation's chapters; The Apothecary Diaries in a manga adaptation's chapters, which of its two manga under research
- **The card** says "manga" and "ch:" for every kind, and the badge is named by the source's kind ("novel only" on Slime, over manga chapters)
- **`episode_chapters.work`** is empty on every row, and the docs read empty two ways: "the series' own source" and "not stored"
- **Waiting on this:** 217 lists on those three series, left out of RM78's step 3

## The proposal: two values on a series, written by rule

| # | what | the value | where it comes from |
|---|---|---|---|
| 1 | `series.mapped_in` | `source` (label "Its source") · `adaptation` (label "Its manga adaptation") · empty where nothing is mapped | a rule, and a ruling where the rule cannot know |
| 2 | `series.mapped_work_kind` | the kind of the work the numbers count in, in the words `source_type` already uses (manga, manhwa, webtoon, light_novel) | follows row 1: the source's own kind, or the adaptation's |
| 3 | The unit (chapter or volume) | not stored: read from row 2's kind, as today's code reads it from the source's kind | `SOURCE_KINDS` |
| 4 | The adaptation itself | `series.manga_anilist_id`, as today; its rename is `WORDS.md` row 12, with stage 2's renames | already stored |
| 5 | `episode_chapters.work` when empty | "the work the series is mapped in" (rows 1 and 2); a name only for another work's chapter ("Kanna ch 12") | the docs corrected to say one thing |

**The rule (row 1), in the shared lib, written by both resolvers and held by a healer:**

- A series with no positions: empty
- A series whose source counts in chapters (manga, manhwa, webtoon) and holds positions: `source`
- A series whose source does not count in chapters and holds positions: never guessed. It needs a ruling in a new typed map (`lib/rulings/mapped-work.ts`), each with its reason
- The three rulings it starts with: Re:Zero `source` (kind light_novel, counted in volumes); Slime `adaptation` (manga); The Apothecary Diaries `adaptation` (manga), the manga named when the research is back

**What checks it (the outcome, by audit):**

- `mapped_work_missing`: a series that holds positions and has no `mapped_in` (must be 0)
- `mapped_work_unruled`: a series whose source does not count in chapters, holds positions and has no ruling (must be 0)
- The ruling map against the stored value, in `ruling_violation`, as every other map is

**What it unlocks, in order:**

1. The converter's hold lifts for the three novel series: their 217 lists are converted or read like the others
2. The card reads the mapped work: "novel vol: 9" on Re:Zero, "manga ch:" on Slime, the badge "manga only +N ch" on Slime (`WORDS.md` rows 2 and 3). A word for a word in the same element; shown to me as a page before it ships
3. Later (RM80 step 5): a novel mapped in the novel itself, its manga a second mapping a reader can choose. That needs a mapping to be a row of its own, not a value on the series. This proposal does not block it: the two values become the series' first mapping

## My calls

1. **Two values on the series now, a mappings table later.**
   - Recommended: yes. One mapping a series is all the catalog holds today; a table for one row each is structure before the need (41 novel series hold no mapping at all)
   - Or: the mappings table now, one row a series, so step 5 adds rows and renames nothing
2. **The stored words `source` and `adaptation`.**
   - Recommended: as written, with the labels "Its source" and "Its manga adaptation" I agreed
   - Or: store the adaptation's kind in the word (`manga_adaptation`), which says more and breaks if a novel is ever mapped in a manhwa adaptation
3. **A light novel with positions and no ruling.**
   - Recommended: the audit fails and the series' lists wait whole, as they do today
   - Or: presume its manga adaptation when one is attached
