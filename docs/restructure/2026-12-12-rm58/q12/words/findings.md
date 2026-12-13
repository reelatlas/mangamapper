The data's classification words do not form one structure yet. I found 24 sets of words that sort an episode, an anchor, a continue point, an annotation, a series, a source or a related work. Every value stored today falls inside its set, with two exceptions J already found (parity, and `series.format`). The sets meet in 34 places (`crossings.jsonl`). The weak points are a few words that mean two things, one fact stored twice under different words, and a stored layer the app never draws.

Only three sets reach the screen:
- **The episode type** (canon / mixed / filler).
- **Two annotation kinds.** adopted and side_source turn into `offSource`, which draws the dash with no chapter.
- **A few series sets.** `source_type` becomes the "{noun} only" badge and the series label, `mapping_mode` becomes "// loose_adaptation", `manga_status` becomes `hasManga`, and `visibility` hides staged series from list and search.

These are never drawn (w-63, w-87, w-88, w-89): the other eleven annotation kinds, the continue kinds, the alignments, the arc kinds, the related-work standing and the episode format.

**Words that mean two things**
- **divergence.** On a canon row it marks a faithful alteration of the source (T28, w-25). On a filler row it marks a studio departure (T27's endings, w-26). It is stored on 430 canon rows and 282 filler rows, and 28 series carry both meanings (w-22, w-23). Example: blood-blockade-battlefront 12, filler + divergence (w-41). The alignment word `divergent` sits on the same row as a divergence annotation 20 times (w-46).
- **recap** means three things (w-27 to w-31, w-97, w-105):
  - In `episodes.format` it is a whole episode: one row, clannad-after-story 24, filler, with no recap annotation.
  - As an annotation it is a segment that counts for nothing in the type: 29 rows, 8 of them canon (my-hero-academia 160).
  - In watch order it is a related work: 72 entries, all filler.
- **canon** is a classified type on public series and an unclassified default on staged ones. All 258 rows on the 34 staged series are canon (w-77, w-78, w-101).
- **mixed on a studio original.** The registry says the anime is its own source (w-84), yet 70 rows on six originals are mixed, for example yu-gi-oh-gx 5 (w-85, w-86, w-100).
- **parallel.** The app calls `loose` a "parallel telling" (w-58). `parallel` is also a source relation, held by one series, dragon-ball-super, which is mapping_mode chapter (w-59).
- **side_story** is an annotation and also AniList's word for a related work (w-90, w-10, w-11).
- **origin** means how a fact was settled on annotations (ruling / research) and which writer made the row on watch order (wiki / halo) (w-96, w-71).
- **anime_only** is on 11 canon, 4 mixed and 4 filler rows. It does not separate timeline B from D; the type does that, as T30 and T26 say (w-45, w-49).

**One fact in two sets**
- **Is there a source to read?** `manga_status` and `source_type` give different answers (w-52 to w-56, w-102):
  - 57 series with a source have manga_status none, 43 of them light novels.
  - outlaw-star is a studio original with manga_status publishing.
  - The app uses `hasManga` in the library and `hasInstrument` on the card, so saga-of-tanya-the-evil takes no read volume in the library.
- **The episode words in a second column.** canon / mixed / filler are both `episodes.type` and `watch_order_entries.standing` (w-9, w-70).
- **Formats twice.** ova / special / movie / recap sort both episodes and related works; only `episodes.format` is checked (w-2, w-8).
- **Arc and episode share words.** anime_only, manga_only and side_source sort both an arc and an episode or annotation (w-47, w-98).
- **AniList's relation is stored twice**: upper case with slash-joined pairs like ALTERNATIVE/SEQUEL in watch order, lower case in series_relations. Neither is checked (w-10, w-11, w-74).
- **Wikipedia** is `wikipedia` in volume_boundaries and `wiki` in anchors and minted_by (w-19).
- **A researched value** is `research` in volume_boundaries and annotation origin, but `manual` in anchor source (w-19, w-5, w-96).

**Derived, and where the screen differs from the store**
- **offSource drops a stored anchor.** offSource is worked out from adopted or side_source (w-32, w-33). That hides rurouni-kenshin-2023 34's stored afg anchor at chapter 81 (canon + adopted + graft) (w-34). T14 says such a row has no source counterpart (w-93); T26 says an adoption "puts material INTO the source line" (w-35).
- **chain_source.** T26 calls it position-less, but it is not in the app's off-source set. No chain_source row has an anchor, so nothing differs on screen today (w-39, w-40).
- **Continue points.** The app ignores the stored `continue_kind`, for example a-couple-of-cuckoos 24's hole. It draws continue-from as coverage + 1 (w-99, w-63, w-64).
- **Loose series.** 47 anchors stand on loose series, such as to-love-ru 44 at chapter 162. The app drops the latest-known position on loose series but still draws the per-episode chapter (w-60, w-61, w-103).
- **Series-level derivations:**
  - `source_relation` is null on exactly the 39 originals (w-50, w-51).
  - `manga_status` none and a null `source_origin_country` fall on the same 95 series (w-57).
  - `visibility` is worked out from whether a classifier or a ruling typed the rows (w-78).
  - The source_only badge comes from the registry and is never stored (w-83).
- **Three rows held correctly.** beelzebub 49, dragon-ball-super 6 and fullmetal-alchemist 37 are canon or mixed with side_source and no adopted. Each has a tie that T26 says can hold the type (side_story or a correspondence row), so the rule is not broken (w-36 to w-38).

**Values outside their sets**
- **Anchors on filler rows**, against A1: blood-blockade-battlefront 12 (manual, chapter 14) and my-dress-up-darling 13 (afg, chapter 47). The app hides both (w-41, w-42).
- **Rows keyed to missing episodes:** 59 anchors and 31 annotations stand on episode numbers that have no episode row (w-43, w-44).
- **No check on continue_kind.** The column was added without a constraint, which is how the 11 parity rows (rosario-vampire, manual) got in (w-66, w-67). Four anchors also carry a continue_source with no continue_kind, all on loose series (w-65).
- **Retired words in live rules.** T17 still pads originals with "anime-only-canon" while the app pads canon (w-79, w-80). T21 still says manga_status "anime_only" (w-81, w-82).
- **A ruling map typed loosely.** The episode-type ruling map is typed `Record<number, string>`, but its only words are canon, filler and mixed (w-75, w-76).
- **J's open question about check constraints is settled:** the migrations define them, `episodes_type_check` among them (w-69). Only the migration files were read; the live database was not checked.

**Questions for you** (`questions.jsonl`, 8, each with a stored example):
1. Should divergence keep both meanings (T28)?
2. Should an adopted row that has an anchor show its chapter (T14)?
3. Which word decides "has a source to read", manga_status or source_type (T22)?
4. Should the stored continue kinds reach the screen (C6)?
5. Should `loose` keep the label "parallel telling" (T30)?
6. What does mixed mean on a studio original (T27)?
7. Should a default canon be told apart from a classified one (T17)?
8. Should recap stay three facts (T29)?

---

- **Answer:** 24 sets and 34 crossings; only the type, two annotation kinds and a few series sets reach the screen. The main faults are divergence, recap, canon and "parallel" each meaning two things, and "has a source" split between manga_status and source_type.
- **Finding:** divergence is on 430 canon and 282 filler rows with opposite meanings (w-22, w-25, w-26).
- **Finding:** manga_status none on 57 series that have a source drives `hasManga` in the library (w-52, w-54, w-56).
- **Finding:** rurouni-kenshin-2023 34 has a stored afg anchor at chapter 81 that `offSource` hides (w-34, w-32).
- **Not reached:** no page refused me and no web was used. I did not read how a labeled watch-order entry's kind is drawn (EpisodeList.tsx), how mapping.ts places an unanchored chain_source row, or the I-family rules (I40, I41, I45). Reading those three would settle them. The migrations show the constraints but the live database was not checked; the schema tool shows plain text columns.
- **Surprised me:** the app never reads `continue_kind`. The two filler rows with anchors break A1. 70 mixed rows sit on studio originals.
- **Tool calls:** about 48.
- **rowcheck:** `105 rows: 48 code, 0 doc, 57 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
- **Files:** in `/private/tmp/claude-501/s/012847902297/scratchpad/q12/words/`: `rows.jsonl`, `sets.jsonl`, `crossings.jsonl`, `questions.jsonl`; the scripts `scripts/counts.py`, `cross.py`, `follow.py`, `minted.py`, `dbs.py`, `examples.py`, `mkrows.py`, `mkfiles.py`; and in `data/` the 13 pulls plus `schema.jsonl`, `counts.txt`, `cross.txt`, `follow.txt`, `minted.txt`, `dbs.txt`, `examples.txt`, `greps.txt`.