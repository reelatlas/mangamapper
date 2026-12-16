# RM80: one word an idea (the short table, 2026-12-16)

Status: agreed by me 2026-12-16, each as recommended ("I agree with all of your calls and recommendations"). Built
that day: row 4 ("feat: the card says // nothing_to_map where it said // no_manga"), row 5 ("feat: the card says
// loosely_mapped where it said // loose_adaptation") and the label of row 6 ("feat: the labels' question Source
becomes Read from"). Rows 1 to 3 wait for the shape (RM80 step 2); rows 7 to 12 land at the time each names.

The list of every word in use today is
`findings.md` beside this file (215 rows in `rows.jsonl`). This is the session's recommendation, one word an idea;
the shape (which column holds what) follows only after the words are mine.

## My calls: words a visitor reads, or that name a new fact

| # | the idea | the words in use today | recommended | what it changes |
|---|---|---|---|---|
| 1 | Which work a series' chapter numbers count in (the new fact) | "instrument", "chapter space", "volume space", an empty `work` | **Mapped in**, with two values: "Its source", or the adaptation by name ("Its manga adaptation") | A new stored fact a series; Slime reads "Mapped in: its manga adaptation", Re:Zero "Mapped in: its source" |
| 2 | The label and unit on a card's position | "manga" and "ch:" on every card, whatever the source | The kind of the work it is mapped in, and that work's unit: "manga ch:", "manhwa ch:", "novel vol:" | Re:Zero's card would say "novel vol: 9", where today it would say "manga ch: 9" |
| 3 | The badge for what is not animated yet | "manga only", "novel only", by the series' kind of source | The same badge, by the work it is mapped in | Slime's badge would read "manga only +N ch"; today the code would give it "novel only" over the manga's chapters |
| 4 | A card with nothing to map | "// no_manga", on anime-first series, visual novels and games (my ruling of RM57, call 7) | **// nothing_to_map**, the registry's own "Nothing to map" | A visual novel has a source and no chapters; "no manga" is only true of some. Or: keep "// no_manga" |
| 5 | A loosely mapped series on its card | "// loose_adaptation"; the registry says "Loosely mapped" | **// loosely_mapped** | One word on the screen and in the registry. Or: keep |
| 6 | "Source", used for three things | what the anime adapts; where a fact was read ("Source: Where was it read?"); who wrote a row (`chapter_anchors.source`) | **Source** only for the work the anime adapts; **Read from** for where a fact was read; **Written by** for who owns a row (the new table already says so) | The labels page's question "Source" becomes "Read from"; two columns renamed with stage 2's renames |

## The session's, by rule (one idea, one name: the code takes the screen's word); listed so I can veto

| # | the idea | today | becomes | when |
|---|---|---|---|---|
| 7 | The anime as its own source | stored `original`; "Anime" (the agreed label); "studio original" (read by nothing); "anime_only" (retired) | the label "Anime" and the relation "Anime-first" stay as agreed; "studio original" is removed; the stored key becomes `anime` | with stage 2's renames, a migration with its dry run |
| 8 | The source's status | the column `manga_status`, labeled "Source status" | the column `source_status` | with stage 2's renames |
| 9 | The chapters not animated yet | `tailBadge`, `mangaAheadChapters`, `source_only`, "Not animated yet" | "Not animated yet" (the registry's label); the code's names follow it | with row 3's build |
| 10 | Whether there is anything to map | `hasInstrument`, passed to the card as a prop named `hasSource` | one name from row 1's word (`hasMappedWork`) | with row 1's build |
| 11 | "Parallel" | the relation "Parallel telling"; a code comment on the loose branch; the stored kind `loose_parallel` | "Parallel telling" names the relation only; the comment is corrected; the stored kind keeps its key | the next tidy's code half |
| 12 | "Manga" for any attached work | `manga_anilist_id` holds a novel's manga (Slime) and a game's manga | named for what it holds once row 1 exists; the shape comes to me after the words | RM80 step 2 |

## Still open after the words

- Which of its two manga The Apothecary Diaries' 85 chapters count in (research, RM80 step 4)
- Why Super Dragon Ball Heroes has a manga attached and Dragon Ball GT has none (no ruling found)
- 85 waiting lists and three novel series wait whole on row 1 (RM78 step 3 leaves them out, counted)
