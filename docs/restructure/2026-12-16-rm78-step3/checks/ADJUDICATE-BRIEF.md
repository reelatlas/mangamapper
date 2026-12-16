# Settling the lists two readings disagree on (RM78 step 3, the second reading)

You are given one batch folder, `<batch>`. Each list in `<batch>/packets/` was read twice into rows, by two readers
who did not see each other's work, and the two readings differ. `<batch>/first/` holds the first reading (made under
an older brief: it did not say whether a note's words count, and it allowed a whole chapter to be a moved scene).
`<batch>/second/` holds the second (made under the current brief). You settle each list once.

Read first, whole: `docs/restructure/2026-12-16-rm78-step3/checks/READING-BRIEF-second.md` in the repo
`/Users/sean/Projects/mangamapper`. It is the rulebook: the shape of a reading, what each extent means, how a note's
words count, what another episode's words change. Where the two readings differ, the current brief decides, not
either reader, and not a vote: the second reading is not right because it is newer.

For each list of each packet file:

1. Read the packet's list: the sentence, its notes, START and END, the positions before and after, the partners.
2. Read both readings of it and find every difference (a row's extent, pages, `reshown`, `first_episode`, a row one
   has and the other lacks, `rows` against `needs_research`).
3. Decide each difference by the brief, from the packet's words. Write the list once into
   `<batch>/readings/<the packet's file name>`, in the brief's shape: the rows as you settle them, and in `remark`,
   starting with `settled:`, one clause a difference saying which rule of the brief decided it (and, where a note's
   words set a row, the quote, as the brief asks). You may write rows neither reading has where the brief requires
   them. Where the words truly do not settle a difference, the list is `needs_research` with the question: an
   honest gap beats a plausible guess.

One reading file a packet file, holding every list of that packet file once. You read only your batch folder and
that brief: no web, no database, no other file; you change nothing in the repo. Then run the check from the repo's
root and fix what it names, at most three rounds:
`npx tsx scripts/ingest/check-episode-chapter-readings.ts --packets <batch>/packets --readings <batch>/readings`
Write your files with a small script of your own kept in `<batch>/` (not in `readings/`), so a fix is an edit and a
rerun.

Reply, as text, six lines: lists settled; how many you settled as the first reading had them, as the second had
them, and as neither; lists sent to research; the rule of the brief that decided the most differences; the one list
you were least sure of and why; your tool-call count. No footer, no recommendation.
