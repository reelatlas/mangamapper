I found 2,442 stored episodes, on 6 kinds of series problem, whose type today's rules and stored data cannot settle, or settle two ways. Most of them, 1,904, are a canon default that nothing ever classified. That leaves 538 real edges.

The no-twice check prints `ok: no episode twice` (row e-13). Every count comes from my scripts over files saved in the folder. `rowcheck` ends `ok`.

**What each kind holds** (kinds.jsonl)
- **default_only, 1,904 episodes on 93 series.**
  - 1,845 are wiki- or AniList-minted rows that AFL never classified and I never ruled on. That is `type_default_unclassified` recomputed: 84 series, the census's own count. The census prints 60 of them plus `…+24 more`, and the 60 it prints match series by series (e-1).
  - 59 more are canon on staged series that the census class does not reach.
  - Examples: yu-gi-oh-arc-v 21, kinnikuman 1, eyeshield-21 1.
- **sources_split, 194 episodes on 29 series.**
  - 192 are the census's "weak, parked" rows: AFL mixed against AFG canon with chapters. My recount matches the census line series by series (e-4).
  - 2 are the strong pair, my-dress-up-darling 13 and 24 (e-3).
  - 23 more are a second kind on default rows (see the replay below).
- **fact_missing, 67 episodes on 16 series.**
  - 38 filler rows with a side_story: how much of the episode the side story fills is not recorded.
  - 13 null formats.
  - 8 mixed rows held only by fragments (naruto 38, 52–55, 99; chrono-crusade 21; tokyo-mew-mew 21). They wait on T28's sole-adaptation test (e-5, e-29).
  - The unverified shares (one-piece 214, 216, 319; ghost-in-the-shell-2026 8), and my unreviewed anime-canon queue: assassination-classroom 0 and bleach-thousand-year-blood-war 45, 47, 49 (e-2).
- **rules_collide, 36 episodes on 16 series.**
  - 31 are canon or mixed rows with loose_parallel, which T28 treats as the record of a fragment on a filler row.
  - 4 are T8 against T28: fist-of-the-north-star 130 and detective-conan 128, 1000, 1001. The three detective-conan rows are pinned mixed.
  - 1 is T7 against T28: claymore 26.
- **no_rule, 70 episodes on 6 series.** These are mixed rows on no-instrument series (yu-gi-oh-gx, beyblade-x and others). There the anime is its own source, and no rule says what mixed means.
- **word_missing, 157 episodes on 48 series.**
  - 110: a divergence note on a mixed row, with no word for which part it describes.
  - 25: how much of the episode is recap.
  - 11: timeline B on dragon-ball-super.
  - The rest: a second adapted work, and timeline B against D.
- **other, 6 episodes.** Two stored annotations give two faithfulness values.
- **stored_fault, 8 episodes.**
  - shounan-junai-gumi 1–5 are stored mixed. Nothing gives them that type: no list, no ruling of mine, and the rows were minted by hand (T6, e-16, e-31).
  - neon-genesis-evangelion 25–26 lack the annotation T13 asks for.
  - blood-blockade-battlefront 12 is filler with a manual anchor (A1). The census misses it: `anchor_on_noncanon_row: 1` lists only my-dress-up-darling 13 (e-32, e-33).

102 of the edge episodes carry a ruling of mine, and none of those is a default (e-34). On my-dress-up-darling 13, the source split is listed first and the A1 fault is in `also`. On one-piece 214, 216 and 319, the unknown share is listed first and the T28 fault is in `also`.

**Replaying the precedence** (my replay.py, e-12)
I ran the typing order on the saved tables: a ruling of mine first, then AFL (with AFL's anime-canon class set by the series' source type), then the side_source rule, then AFG, then the canon default. It gives the stored type on 16,243 of 16,243 rows in the AFL step and on all 902 rows I pinned. It differs on 31 rows:
- **23 AFG-step rows.** eyeshield-21, kenichi, tougen-anki and twin-star-exorcists hold AFG filler but are stored with the canon default. T4 says AFG fills the numbers AFL lacks (e-17). The census's default class only checks AFL numbers, so it never sees these.
- **5 default rows.** These are shounan-junai-gumi 1–5.
- **3 rows that are a limit of my replay, not findings.** shugo-chara 82, 84 and 85 sit in a renumbered span that my script cannot translate, so I left them out.

**What lines up with the type but does not decide it** (signals.jsonl, e-21 to e-28; each table also against the type I pinned)
- **Format (not used, T29 at t.ts:657).**
  - ova: 168 canon, 7 mixed, 5 filler.
  - special: 25 canon, 3 filler, 1 mixed.
  - movie: 14 canon, 1 mixed.
  - recap: 1, filler.
  - null: 18.
- **Title words (I found no code that reads them, so this field is null).**
  - "special": 63 canon, 27 filler, 2 mixed.
  - "chibi": 8 filler, 2 canon.
  - "recap": 1, filler.
- **Annotations (partly used: only side_source, adopted and the weight-bearing kinds change a written type, side-source.ts:63).** Of the kinds nothing types by:
  - retconned: all 17 filler.
  - adopted: 121 canon, 1 mixed.
  - chain_source: 11 canon, 3 mixed.
  - recap: 16 filler, 8 canon, 5 mixed.
  - divergence: 430 canon, 282 filler, 133 mixed.
- **AFG's label (partly used: afg.ts:125, and T4 keeps it second to AFL).**
  - Blue rows with an "Anime Canon" note, which the parser stages as filler: 103 stored filler, 67 canon, 1 mixed. All 67 canon rows are ones I pinned.
  - Unstyled rows with no chapters: 256 canon, 58 filler, 53 mixed.
- **The two lists together (not used: listed for a sitting, audit-ui-truth.ts:153).**
- **AFL's anime-canon class (used, set by source type).** Stored: 642 canon, 222 filler, 23 mixed. Where I pinned: 124 canon, 209 filler, 23 mixed.
- **Who minted the row (partly used, by the census only).**

---

- **Answer:** 2,442 episodes have a type that is undecided or decided two ways: 1,904 are an unclassified canon default, and the other 538 split into sources split (194), word missing (157), no rule (70), fact missing (67), rules collide (36), stored fault (8) and other (6).
- **Finding 1:** Replaying the typing order gives the stored type on every AFL-step row (16,243) and every row I pinned (902). It differs on 28 real rows, plus 3 my script could not translate (`replay_out.txt`, e-12).
- **Finding 2:** 23 rows where AFG says filler sit at the canon default, against T4's "AFG fills the numbers AFL lacks", and no census class lists them (e-17, e-15).
- **Finding 3:** blood-blockade-battlefront 12 is filler with a manual anchor, but `anchor_on_noncanon_row` reads 1 and names only my-dress-up-darling 13 (e-32, e-33, census.txt:87).
- **Could not reach:** No page refused me; I used no web. Two things are unsettled:
  - My AFG join follows the census's join and ignores the per-season numbering warned of at afg.ts:320.
  - Title words: I found no code that reads them, but I searched only resolve.ts, afl.ts, afg.ts and format.ts. A search of the episode writers would settle it.
- **Surprised me:**
  - shounan-junai-gumi 1–5 are stored mixed with nothing behind them.
  - The census prints only 60 of its 84 default series.
  - one-piece 1169–1175 are still at the default.
- **Additions to the brief's format:** `edges.jsonl` carries an extra `pinned_type` key, and `signals.jsonl` carries a `shown_by` key holding the file and line, beside `used_by_typing_today`.
- **Tool calls:** 38.
- **Last line of rowcheck:** `ok`. My own check prints `check: 2442 episode entries in edges.jsonl, 2442 distinct, 0 twice -> ok: no episode twice`.

Files are in /private/tmp/claude-501/s/222588466362/scratchpad/classify/edges/:
- rows.jsonl
- edges.jsonl
- kinds.jsonl
- signals.jsonl
- edges_out.txt
- replay_out.txt
- replay_mismatch.jsonl
- schema.jsonl
- afl_shows.jsonl
- afg_pages.jsonl
- afg_links.jsonl
- components.jsonl
- series_slugs.jsonl
- source_map.jsonl
- correspondence.jsonl
- scripts/edges.py
- scripts/replay.py
- scripts/shifts.py
- scripts/rows.py