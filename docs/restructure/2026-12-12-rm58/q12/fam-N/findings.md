The N family holds up in what is stored, apart from one place. Episode counts, caps, numbering shifts and the chapter-space gate all hold, but the MangaUpdates `latest_known_chapters` path breaks four of its rules. When the 0.8 band (`N23`) or the anchor floor (`N26`) refuses MangaUpdates' number, `bestLatestKnown` writes the `G38` coverage floor instead of NULL (fn-17). Five series now store a `latest_known` below their own manual anchors (fn-18), and that value reaches the screen two ways: a coverage above its denominator, and a missing manga-ahead tail. Of the 32 rules: 14 sound, 11 overlap, 2 contradict (`N23`, `N26`), 2 stale (`N19`, `N25`), 1 judgment (`N2`), 2 unclear (`N24`, `N30`), none unheld.

**The `latest_known` path (`N23`, `N24`, `N26`, `N27` against `G38`)**
- In every case MangaUpdates' staged data shows where the stored value came from:
  - ajin-demi-human: 22, MangaUpdates' "Chap 22.5" read as 22 (fn-19).
  - space-adventure-cobra: 17, the highest "Chap" in a coverage string about the 2010 anime's story counts (fn-20, fn-21).
  - orient: 113 (fn-26).
  - soul-eater-not: 41.
  - slime: 140, which the coverage string alone cannot give (it reaches 119), so it came from the volume-table floor (fn-56).
- `N26` says such a write "null-heals"; `G38` says `latest_known` "never sits below" the coverage chapter (fn-59). The code follows `G38`. That is `N26` contradicts `G38`, with ajin as the case. `N23` contradicts `G38` the same way: orient's 121 fails the band against 156, so `N23` wants NULL, and 113 is stored.
- What a reader sees, first: soul-eater-not keeps my ruled total of 42 (`N35`, fn-25). The band then puts MangaUpdates' 41 on screen as the denominator, and the manual anchor at chapter 42 reads above it (fn-24). It is the only end-side display-total hit in 9,415 anchors, and it is the Tokyo Ghoul 144/143 shape `N22` was written for. So `N23` also contradicts `N35`.
- What a reader sees, second: the effective total is `min(total, latest_known)` (fn-22), and the tail needs that total above the covered chapter (fn-23). Cobra (17 against 76), ajin (22 against 28) and orient (113 against 115) get no manga-ahead tail. This comes from my reading of `buildMapping`; I did not run it.
- `N24` therefore reads two ways: the code lets any `latest_known` bound the tail, while `N23`'s spirit lets only a same-edition value do it. Marked `unclear`.
- `N27` overlaps `G38`: both call `bestLatestKnown` the one derivation. They pass it different floors: `mu-backfill` gives no volume-table floor, the coverage healer does (fn-54, fn-55). Two writers of one column can therefore write two values.
- The enforcement symbols now live in `mu-latest.ts`; `mu-frontier.ts` only re-exports them (fn-42).
- The 0.8 band is copied four times, not the three `N23` records (fn-12 to fn-16). The +10 chapter-space margin is also copied four times (fn-28 to fn-31).
- That the MangaUpdates cron skips the ruled space is already in ANSWERS.md and is not repeated (fn-58).

**Episode counts and numbering (`N1`, `N3`, `N4`, `N8` to `N21`, `N34`)**
- `N1` holds as written: the floor takes the translated AFL max (fn-1, fn-2), and `refreshStitchedVolatile` floors, then caps (fn-5).
- 2 of 373 series overshoot by more than 2 and stay unfloored by design: black-clover stores rows to 176 with aired 170 (fn-4), fist-of-the-blue-sky to 26 against 22 (fn-57). This reaches the card.
- All 8 community caps hold (fn-11). One of them, cardcaptor-sakura's Clear Card split, is a structural split rather than a community count (fn-53).
- All 15 shift-ruled series are contiguous, with no adjacent duplicate titles and aired never above the top row (fn-10). The census checks this outcome for `N11` (fn-50).
- `N19` is stale against `G57`. It still says "deletes … and re-inserts" (fn-9, fn-60). The delete ceiling is the translated max (fn-7, fn-8), so the purge of rows stranded between our max and the raw source max that it describes never runs. No stranded rows stand today.
- `N20`'s only healer is a script in `history/` (fn-38), and its census class counts only finished series (fn-39). Storage holds today.
- `N18`'s three steps still run in order, but `filterEpisodeRows` now runs four more that it does not name (T27, T26, G53, G54) (fn-6).
- `N21`'s why still calls `WIKI_NUMBERING_SHIFTS` "EMPTY" drift; the comment two lines below says that map is gone (fn-40).
- `N12` overlaps `N35`: both are per-source shift tools. Episode shifts key Wikipedia as `'wiki'`, chapter shifts as `'wikipedia'` (fn-41): one source under two names.
- Rules that say the same thing twice:
  - `N3` and `N4` on un-numbered events (fn-46)
  - `N8` with `N9` and `N11` on drop and shift
  - `N9` with `N10` on fractional rows
  - `N14` with `N15` on the MAL-to-ours conversion
  - `N34` restates `N1` and `N3`'s floor-then-cap order (fn-45)

**Chapter space and watch order (`N28` to `N35`)**
- No anchor sits past max(total, `latest_known`) + 10 (fn-27). `N16`'s ±12 gate is in the code as written (fn-32).
- All 12 ruled chapter spaces stand in storage (fn-43, fn-44).
- 3 anchors carry a fractional chapter, all manual: nisekoi 107.5, ajin 22.5 and 27.5 (fn-33). The census allows a manual one by an amendment that no N rule carries (fn-34). Read strictly, `N30` forbids it (fn-35), hence `unclear`.
- No watch-order entry of 854 has a `display_label`, so `N31`'s parking holds (fn-36). `N32` is `N31` unparked, still planned.
- `N33`: 5 of 54 fractionals carry no disposition (fn-37). Each is a listed `fractional_unmodeled` hit.
- `N2` is a judgment rule with no gate (fn-51); its one witness is held by an `N3` cap (fn-52). `N25` is correctly marked superseded by `N24`.

**Your calls, in `questions.jsonl`**
1. `N1`: while black-clover's six extra rows wait for research, should the card show 170 beside a 176-row list?
2. `N23`/`N35`: for soul-eater-not, should the denominator shown be my ruled 42 or MangaUpdates' 41?
3. `N24`: should a `latest_known` taken from a coverage string (cobra 17) stop the manga-ahead tail?
4. `N30`: may a manual anchor end on a bonus chapter's number (nisekoi ep 28 at ch 107.5)?

**Not read:** `parseEpisodeList` (`N10`; it sits in `wikipedia.ts`, which holds a contact address, and I did not open it). `applyContinua`'s conversion (`N15`). The bodies of `lastChapterNumber` and `chapterInRange` (`N29`). `RULED_LABELS` (`N31`). Each is marked `held_by_checked: null`. Which of the three `latest_known` writers last wrote each of the five values is not proven; reading the run log or each writer's arguments would settle it.

1. Answer: the N family holds in storage, apart from the `latest_known` path, where the `G38` floor overrides `N23` and `N26`; 14 sound, 11 overlap, 2 contradict, 2 stale, 1 judgment, 2 unclear.
2. Strongest: 5 series store `latest_known` below their manual anchors, written by the `G38` floor (fn-17, fn-18, fn-19).
3. Strongest: soul-eater-not shows chapter 42 above a denominator of 41, ruled 42 against the band's 41 (fn-24, fn-25).
4. Strongest: cobra's `latest_known` of 17, an anime story count, cuts its manga-ahead tail (fn-20, fn-22, fn-23).
5. Not reached or settled: no page refused (no web in this brief); `wikipedia.ts`, `applyContinua`, the `N29` bodies and `RULED_LABELS` not opened; which writer wrote each of the five values (the run log would settle it).
6. Surprised me: MangaUpdates' "Chap 22.5" is parsed to 22 and stored as a chapter number; the band and the margin are each copied four times.
7. Tool calls: 38.
8. rowcheck, last two lines: `60 rows: 41 code, 1 doc, 18 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`. My own check: `n.ts ids 32; rules.jsonl 32; unique 32; problems none`.
9. Files, findings: /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-N/rows.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-N/rules.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-N/questions.jsonl
10. Files, data and scripts: /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-N/data/ (series.jsonl, episodes.jsonl, anchors.jsonl, f_mu.jsonl, f_manga_ids.jsonl, mu_sample.jsonl, woe.jsonl, fractionals.jsonl, check.txt, detail.txt, woe.txt) and /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-N/scripts/ (check.py, detail.py, woe.py, make_rows.py, make_rules.py)