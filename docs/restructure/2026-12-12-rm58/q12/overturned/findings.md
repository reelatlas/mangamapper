**Answer:** AFL disagrees most often with what research and my rulings settled. On the 673 episodes where AFL has a type and a typed ruling (T6) also sets one, AFL differs on 460, or 68.3% (o-1). AFG's type differs on 33.7% (153 of 454; o-6). AFG's chart end chapter differs from a manual or wiki anchor on 14.5% (119 of 821; o-11). MangaUpdates' end chapter differs on 30.2% (13 of 43; o-22). AFG's continua differs on 9.1%, but that rests on only 11 rows (o-19, o-34).

These are rates among rows that research chose to settle, not error rates for the whole catalog. The type ruling map exists "where a source site misclasses episodes" (o-35), so its rows were picked because a source was doubted.

`rowcheck` does not end `ok`. It refuses `q: 12` on every row ("q 12 is not 1 to 11"). The brief's change 4 tells me to write `q: 12`, so I kept it. A copy of the rows with `q: 11` passes with `ok`, which shows `q` is the only failure.

**How it was matched.** I used compare.py's join: a series with exactly one AFL or AFG id, that page staged, episode numbers raw (o-39). For types, the settled value is the merged EPISODE_TYPE_OVERRIDES, 902 episode keys. All 902 stand in the stored `episodes` table (o-31). For chapters, the settled value is a `manual` or `wiki` anchor in `chapter_anchors`. 146 ruled episodes could not be joined to a single AFL page and 307 to a single AFG page, because those series are stitched or span several pages (o-28).

**AFL, episode type (o-1).**
- canon vs filler: 320 rows in 37 series (o-2)
- canon vs mixed: 89 (o-4)
- filler vs mixed: 51 (o-3)
- AFL has no row for the episode: 83, in 10 series, kept outside the rate (o-5)
- 232 of the 460 differences are episodes AFL labels anime-only-canon that the ruling sets to filler or mixed (o-29).
- I read AFL's anime-only-canon as canon. That matches the vocabulary's definition (o-36) and what the pipeline stores on unruled rows: canon 518 times, filler 13 (o-30). AFL's fourth label is what drives half of its type differences.

**AFG, episode type (o-6).**
- canon vs filler: 93 (o-8)
- canon vs mixed: 30 (o-9)
- filler vs mixed: 30 (o-7)
- no claim from AFG (no row, or canon with no chapters): 141 (o-10)

**AFG, chart end chapter (o-11), 119 differences in 33 series.**
- By size: off by one 56 (o-16, half chapters included), two to five 36 (o-14), more 27 (o-12).
- By sign: AFG later than the settled chapter 105 times (o-13), earlier 14 (o-15). The sign lines overlap the size lines; each difference appears once in each split.
- Settled anchor with no AFG chapters: 128 (o-17).
- My brief's `other` shape: 10 rows I ruled position-less (A44) where the AFG chart still lists chapters, in 3 series (o-18).
- The ranma-1-2 lane is suppressed and its chart is recorded as misaligned, 41 of 161 rows (o-37). Ranma still contributes 8 of the 119 differences, because the staged page still holds the chart.
- The brief's known answer (18 differences: 8 off by one, 7 by two to five, 3 by more) can be made from naruto-shippuden (6/6/1), inuyasha (1/1/2) and one-piece (1/0/0). My brief does not name the page's three series, so this is consistent but not proven (o-32).

**AFG continua (o-19).** One difference in 11 rows: jujutsu-kaisen ep 59, 181 against 180 (o-20, o-21). 38 tables were left out because they name a later season or sit on a page several series share (o-34). I did not reproduce the writer's conversion from season episode to our episode.

**MangaUpdates, anime end chapter (o-22).**
- What it compares: MU's single "Chap N" against the chapter at the series' last anchored episode, only where that anchor is manual or wiki and one series holds the manga. This is my own stand-in for the end of the run.
- By sign: MU earlier 8 (o-24), later 5 (o-26).
- By size: off by one 5 (o-25), two to five 3 (o-27), more 5 (o-23).
- 9 of the 13 differences come with MU's own warning in the end string: "Skips chapters", "Diverges in EP 12", "Abridged", "Original Ending", "Including OVAs", a season part (o-40). Most MU differences are a caveat that a single number drops.
- Of the four bare differences, fate-kaleid (MU 14 against the settled 13) is a series whose MU frontier I already ruled wrong (G37), so the comparison finds a known overturn (o-41).
- 120 end strings were left out because they carry more than one Chap token (several works or seasons) or none (o-33).

**Whole sources ruled wrong for a series.** Eight suppressions turn off a whole source for one series: the AFG chart once (ruled by me), AFG continua 3 times (ruled by the session), the MU frontier 4 times (ruled by me) (o-38). These sit outside the rates.

**Not done.**
- No judgment of which value is right, as the brief says.
- No web.
- No join through `series_components.afl_offset`, so stitched series are uncounted.
- AniList and wiki were not compared as sources.

---

1. Answer: AFL's type differs from the settled value on 68.3% of 673 ruled rows, AFG's type on 33.7%, AFG's chart end chapter on 14.5% of 821, MU's end chapter on 30.2% of 43, continua on 1 of 11; these are rates among ruled rows, not catalog error rates.
2. Finding: 232 of AFL's 460 type differences are its anime-only-canon label ruled filler or mixed (o-29, `data/checks.txt`: "anime-only-canon->canon:518; anime-only-canon->filler:13", o-30).
3. Finding: AFG's chart runs later than the settled anchor 105 times and earlier 14 (o-13, o-15). Only 56 of the 119 differences are off by one (o-16).
4. Finding: 9 of 13 MU differences carry MU's own warning (skips, diverges, abridged) in the end string (o-40).
5. Not settled: `rowcheck` refuses `q: 12` ("q 12 is not 1 to 11", `tools/rowcheck.py:104`). Settled by changing the tool's allowed range or the brief's change 4.
6. Not settled: which three series the brief's 18 chart differences come from (o-32). Settled by the calls 4 and 6 page. Also stitched series, since the join through `afl_offset` was not built (o-28).
7. Surprised me: all 902 type rulings hold in the stored data, and AFG still lists chapters on 10 rows I ruled position-less (o-18).
8. Tool calls: 21.
9. `rowcheck` on PAD: "41 rows: 4 code, 0 doc, 37 data, 0 web; 0 web unproven (read by the fetcher alone)" / "41 failing". On the `q: 11` copy in `PAD/qcheck`: same counts / "ok".
10. Files (all under /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/):
    - /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/rows.jsonl
    - /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/rates.jsonl
    - /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/shapes.jsonl
    - /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/data/ (summary.txt, checks.txt, diffs.jsonl, mu-qualifiers.txt, rulings-count.txt, rulings.jsonl, and the saved query output)
    - /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/scripts/ (dump-rulings.ts, overturned.py, checks.py, rulings_count.py, build_rows.py, mu_qualifiers.py)
    - /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/qcheck/ (the `q: 11` proof copy)
    - /private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/rates.jsonl.raw and shapes.jsonl.raw (the script's unlinked output)