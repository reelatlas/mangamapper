# The blind check of a sample of readings (RM78 step 3, the second reading)

You are given one sample file: a JSON list of items, each with `file`, `series_id`, `packet` (one list as a reader
was given it: the episode's sentence, its notes, the stored START and END, the positions before and after, the
partners) and `reading` (what was written for it: rows, or `needs_research` with a question). You judge each
reading against the rulebook the readers had:
`/Users/sean/Projects/mangamapper/docs/restructure/2026-12-16-rm78-step3/checks/READING-BRIEF-second.md`. Read it
whole, first. You read that file and your sample file and nothing else: no web, no database, no other file of the
repo. You are not told how the readings were made, and it does not matter.

For each item, read the packet's own words (the sentence AND the notes) and decide independently what the brief
requires, row by row, before you look closely at the reading. Then compare. One verdict an item:

- `right`: every row is what the brief requires (or `needs_research` is what the brief requires)
- `wrong`: at least one row's extent, pages, `reshown`, `first_episode`, `work` or presence is against the brief's
  plain words, or the list is `needs_research` where the brief settles it, or has rows where the brief sends it to
  research. Count the rows that are wrong
- `arguable`: the brief can be read both ways, or does not say; name the gap

Weigh most the mistake the brief calls costliest: a piece called `whole`, or a whole chapter called a
`moved_scene`. Say for every `wrong` whether it is of that kind (`crosses_seen: true`: the reading and the brief
differ on whether the viewer has seen the chapter, that is one side is whole or shortened and the other is not).

Write one JSON line an item to the output file named in your prompt:
`{"file": …, "episode": …, "verdict": "right" | "arguable" | "wrong", "rows_in_list": n, "rows_wrong": n, "crosses_seen": true | false, "what": "…", "brief_gap": "…" or null}`

Reply, as text, five lines: items judged; right, arguable, wrong; rows wrong of rows read; how many of the wrong
cross "seen"; the one pattern you saw most among the wrong and arguable. No footer, no recommendation.
