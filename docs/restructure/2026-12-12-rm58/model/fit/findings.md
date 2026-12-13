The sketch carries almost every stored episode, but it is not foolproof yet. Of 20,365 episodes, 19,761 fall in a combination that maps to exactly one set of the six facts. 282 fit two sets, 317 hit a word the sketch lacks, and 5 are stored faults. The script ends: `episodes 20365 | combinations 317 | sum of counts 20365 | ok: the counts add up to the episodes table` (f-56). `rowcheck` ends `ok`.

**One change to the brief's key.** Each combination carries three more fields than the brief names: `series_visibility`, `series_source_relation` and `alignments`. Without them, a single combination would mix rows that mean different things:
- **Staged series:** canon there is the unclassified default, not a ruling (k-29).
- **dragon-ball-super:** the `anime_only` alignment decides what a row adapts.

Leaving them out would hide two holes inside "one" lines. The cost is 317 combinations, not fewer.

**Fit by class** (f-57 to f-60):
- **one:** 19,761 episodes in 211 combinations. 474 of them have one fact left open (f-62):
  - 341 canon rows on loose series: whether they are altered or depart is not said per episode.
  - 40 rows with side_source: how much of the episode the other work fills is not stored.
  - The rest are adopted rows: nothing is adapted, so "faithful" says nothing.
- **two:** 282 episodes in 55 combinations.
- **none:** 317 episodes in 47 combinations.
- **fault:** 5 episodes in 4 combinations.

**Missing words** (fit `none`):
- **No word for "not yet known."** The store holds three such states and the sketch has a word for none of them:
  - Canon on the 34 staged series, 258 rows: the default, not a classification (m1, T31; c-24 city-hunter 1, f-63).
  - A null format, 18 rows (format_missing, T29; c-100 black-clover 171, f-79).
  - An unverified share, 4 rows (T28; c-216 ghost-in-the-shell-2026 8, f-126).
- **Recap share has no words.** The sketch says "how much is recap" but gives no closed list. That leaves 29 rows: 8 canon, 16 filler, 5 mixed (c-86 bleach 266, f-77).
- **No value for the outline.** On the parallel series, an `anime_only` canon row is timeline B: it tells the outline, not the manga. The `adapts` fact has no word for that, 11 rows (T30; c-108 dragon-ball-super 50, f-80).

**Tangled facts** (fit `two`):
- **Divergence on a mixed row**, 133 rows. On canon it means altered (T28); on filler it means departs (T27). A mixed row holds both a source part and an original part, and the word does not say which part it describes. So `faithful`, a single value, is tangled with `share` (c-41 beastars 37, f-67).
- **Mixed on a no-instrument series**, 70 rows. The anime is its own source there (T27), so the "original" rest of the row is source too. `adapts` and `share` are tangled (c-25 beyblade-x 5, f-64).
- **Filler with side_story**, 38 rows. T26 counts side_story as a weight-bearing tie, yet the row is filler. Is the share a sliver or substantial (c-42 detective-conan 1187, f-68)?
- **loose_parallel on canon or mixed**, 32 rows. It tracks a source arc without adapting it (departs), on a row typed as source (c-63 sailor-moon 163, f-71).
- **`adapts` holds only one work**, 12 rows. These episodes adapt the source and another work at once:
  - graft or partial with side_source (c-114 naruto-shippuden 452, f-81)
  - side_story with side_source (beelzebub 49, fullmetal-alchemist 37)
  - the adopted row with a stored anchor (c-198 rurouni-kenshin-2023 34, f-118)
- **Two annotations disagree on faithfulness**, 6 rows, for example divergence (departs) with rearranged (altered) on filler (c-143 miss-kobayashis-dragon-maid 11, f-91).
- **`anime_only` on a mixed parallel row**, 4 rows: alignment cannot tell timeline B from D (T26; c-185 dragon-ball-super 17, f-110).

**Stored faults:**
- **A1 (filler never anchors):** my-dress-up-darling 13 has an afg anchor (c-197, f-117); blood-blockade-battlefront 12 has a manual one (c-208, f-121).
- **T28 (an unverified share lands as mixed):** one-piece 214, 216 and 319 are filler with `unverified` (c-177 f-105, c-298 f-162).
- **T26 (side_source without adoption):** no row breaks it.

**Where the sketch holds:**
- The common shapes are clean: canon plus an afg or manual anchor, plain filler, plain canon on originals, light novels and visual novels. canon with rearranged, partial or abridged is clean too.
- So are adopted rows by basis (c-29 boruto 221 community; c-46 black-clover 130 author), retconned → `dropped: yes` (c-74 world-trigger 50), and chain_source (c-122).
- Running the sketch's rule from facts back to a type ("standing lifts; whole → canon, substantial → mixed, else filler") gives back the stored type on all 19,930 episodes where the needed facts are single and said: 0 differ (f-61).
- That check is weaker than it looks. Most facts are seeded from the stored type, so it only tests the rows where an annotation overrides the seed: filler slivers, adoptions, the chain, side_source.

**Left out** (`left_out.jsonl`, f-30 to f-55, 25 lines). None of the six facts has a place for:
- the anchor tier and position: 9,415 anchors; 1,931 prose `chapters_adapted` values; 8,209 volumes
- continue_kind and its chapter, source and note: about 3,590
- the annotation origin, its chapters (171 of them page ranges) and its note
- what each word says beyond its fact:
  - the order, for rearranged (1,081)
  - "outside the mainline", for side_story (116)
  - which part of the chapters, for partial on canon and mixed (596)
- the 63 correspondence rows and the 8 arcs
- minted_by
- 59 anchors and 31 annotations keyed to no episode row
- no weight column at all: T28's significant-or-sliver is inferred from the kind and the type, never stored

**The mapping** (`mapping.jsonl`, 44 lines, 9 KB) has:
- a header naming the six facts' words
- one line for the derivation rule
- 38 lines of stored word → facts. For a word, the first line whose `if` holds applies. Type and format seed the facts, and an annotation, an anchor or an alignment overrides the seed.
- 5 fault checks

It is printed from `MAPPING` in `scripts/fit.py`. Changing it means editing that list and rerunning the script.

**Choices of mine in the mapping** that need your ruling:
- Ordinary rows get standing `none`: "author made" is read as an override only, which I took to keep fact 4 apart from fact 1.
- Filler seeds `faithful: departs`, following the sketch's own "departs plus none gives filler."
- On filler rows, the sliver kinds (graft, partial, abridged, rearranged, loose_parallel) set `adapts: source, share: sliver`.

---

- **Answer:** the sketch carries 19,761 of 20,365 episodes in exactly one set; 604 are holes (282 two, 317 none, 5 faults), and the counts add up (f-56).
- **Finding:** the sketch has no "not yet known" value; staged-default canon (258), null format (18) and the unverified share (4) need one (f-63, f-79, f-126).
- **Finding:** divergence on 133 mixed rows and mixed on 70 no-instrument rows tangle `faithful`/`share` and `adapts`/`share` (f-67, f-64).
- **Finding:** `adapts` holds one work, but 12 rows adapt two; recap share (29 rows) and timeline B (11) have no words (f-81, f-77, f-80).
- **Not settled:** whether "author made or adopted" is the override only or also covers the source's own material; and where the B/C/D split and the order should live (correspondence, rearranged). Your rulings on the mapping settle these. No page refused me; the web was not used.
- **Surprised me:** 3 filler rows on one-piece carry `unverified`, against T28; and the type comes back unchanged on every row where it can be derived.
- **Tool calls:** 23.
- **rowcheck:** `168 rows: 27 code, 3 doc, 138 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
- **Files:** `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/rows.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/combos.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/mapping.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/left_out.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/scripts/fit.py`, `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/scripts/explore.py`, `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/data/fit.txt`
- **Data pulls** in `/private/tmp/claude-501/s/012847902297/scratchpad/model/fit/data/`: `episodes.jsonl`, `annotations.jsonl`, `annotations_notes.jsonl`, `anchors.jsonl`, `anchors_extra.jsonl`, `correspondence.jsonl`, `arcs.jsonl`, `series.jsonl`, `schema.jsonl`