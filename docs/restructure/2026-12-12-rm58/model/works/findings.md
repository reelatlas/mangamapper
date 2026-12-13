I can answer all three questions from the data alone only for the films, OVAs, specials and recaps numbered into a run, which are stored as episode rows. For everything else, the data says where the work sits in the order. It often does not say the work's standing in canon. And it never says "show it beside the list".

We store 1,204 of these works in 22 shapes (w-23):
- 107 components that are not seasons
- 854 ledger rows
- 243 episode rows whose format is not `tv`

**Shapes (`works.jsonl`)**
- **A component with an episode span:** 15 movie, 41 OVA and 17 special components (w-1 to w-3).
  - They are counted, and their place is `season_order` plus the episode numbers.
  - Their standing lives on their episode rows: the movie spans hold 14 canon and 1 mixed.
  - They show as ordinary episode rows. `format` is copied onto each episode (`assemble.ts:129`), but no component draws it (w-48, w-35).
- **A component with no span: 34** (w-4 to w-9, the same 34 fam-I found, w-44).
  - 21 of them carry a `watch_position`; 13 do not.
  - The component has no standing column, it is not counted, and nothing in `src` reads `series_components`, `season_order` or `watch_position` (w-46).
- **A ledger row: 854** (w-10 to w-17).
  - Origin halo holds 815: 291 movies, 177 OVAs, 275 specials and 72 recaps. Origin wiki holds 39, 3 of them with no kind and 28 with no `anilist_id`.
  - Every row has a `position`.
  - Halo standing is 16 canon, 10 mixed, 368 filler and 421 null. Wiki standing is 1 canon and 38 null.
  - No row has a `display_label`, so none is shown. The app reads only labeled rows (w-32), its query does not fetch standing (w-33), and a labeled row would be drawn inside the list after its episode (w-34).
- **An episode row, by its format** (w-18 to w-22): 15 movie, 180 OVA, 29 special and 1 recap.
  - 18 more have no format, because no component covers them.
  - Each is counted, placed by `number` and given a standing by `type`.

**Findings**
1. **One work stored in two shapes in the same series.**
   - Nine components with no span have a wiki ledger row of the same title, across 6 series (w-24). Examples:
     - `golden-kamuy` component 101830 sits at `season_order` 2, beside a ledger row at 12.1.
     - The `my-hero-academia` "170+1" special is component 204356 and also a wiki row at 171.
   - A title test misses at least one more: `yu-gi-oh-2000` holds Dark Side of Dimensions as component 21265 and as a wiki row at 224.5 titled "(untitled)" (w-25).
   - The match is title containment, so a checker should read each pair in `data/works.txt`.
   - This is I19 (an uncounted extra goes to the ledger, w-36) against N4 (it is a component with no span, w-37), visible in the stored data.
   - Separately, 23 ledger rows name a work that another series holds as its own entry (w-26; already found as fI-19).
2. **A null standing means four different things, and only the note's first words tell them apart.** The 421 null halo rows (w-27) are:
   - 103 "adapts the series' own instrument": awaiting research, by I45
   - 209 "a source with no named instrument": held for my ruling
   - 38 "adapts another work"
   - 71 "an alternative adaptation", where standing is not a question
3. **Showing has one switch, and it means "in the list".** `display_label` is the only surfacing word, and the only placement drawn is inline after an episode (w-34). Surfacing is parked (N31, w-41). Nothing stored can say "beside the list as a related work".
4. **Order has three keys, all of them watch order.**
   - The keys are `episodes.number`, `season_order` plus `watch_position` on components (set on 21 of 738), and `position` on ledger rows (w-31).
   - Story order is deferred (I45, w-40). Kizumonogatari shows the split: the three films sit at 89.25 to 89.75 by watch order (w-29), but their story is set before the series begins.
5. **Recaps.** N8 keeps a recap out of the watch order (w-38), yet 72 recap ledger rows stand in it (w-72). One recap is an episode row inside a season component: `clannad-after-story` 24 (w-21).
6. **Format has three word sets** across components, ledger rows and episodes (w-45, from fam-N).

**Series-level words (`series_words.jsonl`: 19 combinations over 375 series)**
- **`source_type` original and a null `source_relation` mark exactly the same 39 series:** one fact stated twice (w-49), and I40 defines it that way (w-43).
- **`manga_status` describes a linked manga, not the source** (reasoned, w-51).
  - It is "none" on 43 of 44 light-novel series, all visual-novel series, and one manga series (`dragon-ball-gt`).
  - It is "publishing" on `outlaw-star`, an original (w-52), and "finished" on `super-dragon-ball-heroes`, a video game.
- **`permanence` is null on all 375 series** (w-50).
- The app selects `source_relation` but uses it nowhere beyond its type and column list (`data/src_readers.txt`).

**Questions for me (`questions.jsonl`)**
1. Where does a canon film held as a component with no span keep its standing (Kizumonogatari I, 9260)?
2. How is "beside the list" stored (`made-in-abyss` 13.52, a canon movie)?
3. Which shape is the place of a work stored twice (`golden-kamuy` 101830 and 12.1)?
4. Is "canonical order" watch order or story order (Kizumonogatari)?
5. Should a null standing say why it is null (`made-in-abyss` 13.53)?
6. Where among the episodes does a component with no span and no `watch_position` stand (`black-butler` 21425)?

**Limits of this reading**
- No page was refused, and no web was used.
- "Counted" for a component with a span rests on N4's text. I did not measure it against `total_episodes`.
- I did not check whether the 18 episodes with no format are films or OVAs.
- I read the twins by title only. The shared AniList id test found 0 in the same series.

---

1. Answer: of 1,204 stored works in 22 shapes, only those numbered into a run answer place, standing and showing from data; the 34 components with no span have no standing, 421 halo rows have a null standing, and no stored word says "show beside the list".
2. Strongest: one work is stored twice, as a component with no span and as a wiki ledger row, 9 times by title plus `yu-gi-oh-2000` (w-24, w-25).
3. Strongest: a null standing carries four meanings told apart only by the note's prose (w-27).
4. Strongest: `display_label` is the only surfacing switch, it is null on all 854 rows and it places a row only inside the list (w-32, w-34, w-41).
5. Not reached: nothing refused; not settled are the twins beyond the title test (a checker reading each pair would settle it) and whether spanned components add to `total_episodes` (a join against `series.total_episodes` would settle it).
6. Surprise: the app's ledger query does not fetch standing at all (w-33).
7. Surprise: one ledger row has a whole-number position (`my-hero-academia` at 171), and `manga_status` is "publishing" on an original (w-52).
8. Tool calls: 27.
9. rowcheck: "72 rows: 12 code, 2 doc, 58 data, 0 web; 0 web unproven (read by the fetcher alone)" / "ok".
10. Files: /private/tmp/claude-501/s/012847902297/scratchpad/model/works/rows.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/works.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/questions.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/series_words.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/data/works.txt, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/data/series_words.txt, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/data/src_readers.txt, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/scripts/build.py, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/scripts/series_words.py, /private/tmp/claude-501/s/012847902297/scratchpad/model/works/scripts/src_readers.py