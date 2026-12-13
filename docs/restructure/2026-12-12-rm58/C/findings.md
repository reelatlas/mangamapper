Each kind of fact has one source that writes it: AniList for titles, airing status, episode counts and totals, AFL for episode types, titles and air dates, and research rows first for anchors. Where a second source disagrees, the code mostly keeps the stored value and either files a flag or lists it in the audit. Of the 16 pairs I could compare in today's data, all 16 disagree somewhere. The biggest are 525 of 5,470 episode types (AFL against AFG), 121 of 160 chapter totals (AniList against MU) and 77 of 285 episode counts (AniList against AFL). Two code paths go against the ledger:
- **Writer closes flags (c-28):** after a successful chart sync, `syncAnchors` marks every open AFG flag for that page as dismissed. G1 says only a human closes a flag (c-29).
- **Boundary provenance lost (c-24, c-25, c-26):** a volume boundary from the AFG continua table is saved labelled `wikipedia`, so the next Wikipedia backfill deletes it.

## Who writes what, and what happens when two differ (`trust.jsonl`)

- **Episode type.** A ruling beats AFL, and AFL beats AFG (T4, c-4). The overrides are applied at every write (c-19). An AFL/AFG difference only shows up in the audit's `type_source_disagreement` list. It never goes into `ingest_flags` and is never applied (c-20). The losing value stays in staging (c-31).
- **Chapter anchor.** The order is research > AFG continua > AFG chart / MU (A24, c-7), one anchor per episode (c-54).
  - An AFG chart row at an episode that already has a research anchor is dropped, and no flag is filed (c-21).
  - A continua value is checked against research anchors (flagged above 1 chapter) and against chart or MU anchors (flagged above 2, then written) (c-22).
  - An MU pin is skipped where a research anchor already holds that episode (c-57).
- **Series title.** AniList English, else romaji; the AFL page title is used only when AniList has neither (I7, c-5, c-14). Nothing is compared when it is written.
- **Episode title and air date.**
  - The writer that writes an episode number last overwrites the title, type and date in place. Only `minted_by` records which source wrote it, and no flag is filed (c-18).
  - Wikipedia only fills empty titles and missing dates. It counts title conflicts and files `taxonomy_conflict` above 3 per series (c-8, c-30).
  - A Wikipedia value that loses is not kept anywhere, because Wikipedia episode-list pages are not staged (c-56).
  - The air-date regression flag `airdate_withheld` has never been filed: 0 in the table (c-58).
- **Manga status.** AniList's value is written. MU's differing value files `taxonomy_conflict` and is never applied (G41, c-6, c-27).
- **Episode count.** AniList is written.
  - AFL ahead by at most 2 raises the count (c-61).
  - A gap above 12 files `count_mismatch` (from resolve), and AniList's count is still written (c-15).
- **Chapter count.** AniList's total and MU's latest chapter are stored in separate columns. The smaller one is used for tail math (N24, c-11), and no flag compares them.
- **Volume boundary.** Wikipedia and research rows come first; AFG continua only fills a missing volume and flags a different one (c-23).
- **Airing status, volume count, continue-from chapter, relations.** Airing status and volume count have only AniList as a writer. For continue-from, I have C8's rule but did not check the code against it. I did not read the relations writer, so its row is marked unknown.

## Where the stored data disagrees today (`disagreements.jsonl`)

Script: `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/C/scripts/compare.py`. Output: `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/C/data/compare.txt`. "Single-page" means a series linked to exactly one AFL page and one AFG page, compared by the pages' own episode numbers with no numbering translation.

| fact | pair | differ of compared | row |
|---|---|---|---|
| Episode type | AFL vs AFG, as staged | 525 of 5,470 rows; 321 strong; 33 of 52 series | c-32 |
| Episode type | stored vs AFL, as staged | 1,143 of 16,931 rows (864 are the T27 anime-canon mapping) | c-33 |
| Series title | AniList vs AFL / vs AFG, normalized | 26 of 287 / 22 of 144 series | c-34, c-35 |
| Episode count | AniList aired vs AFL max / vs AFG max | 77 of 285 (40 by more than 12) / 12 of 97 | c-36, c-37 |
| Manga status | AniList vs MU | 9 of 220 | c-38 |
| Chapter count | AniList total vs MU latest | 121 of 160 (78 by more than 10) | c-39 |
| Chapter count | stored MU latest vs staged MU latest | 71 of 219 | c-40 |
| Volume count | AniList total vs highest stored boundary | 31 of 111 | c-41 |
| Anchor | AFG chart vs research anchor, same episode | 119 of 821 (54 by more than 2) | c-42 |
| Volume boundary | AFG continua vs stored | 2 of 76 | c-43 |
| Episode title | AFL vs stored / AFL vs AFG | 225 of 16,931 / 2,261 of 5,699 (upper bound: wording variants count) | c-44, c-46 |
| Air date | AFL vs stored | 312 of 16,905 | c-45 |
| Relation | ours vs AniList's direct link | 38 of 186 have no direct AniList link | c-47 |

Six pairs I could not compare are lines with `differ: null`:
- the MU coverage pin, which is free text I did not parse;
- the continua end point, which needs the writer's season-to-episode conversion;
- Wikipedia episode titles and air dates, which are not staged;
- the staged Wikipedia chapter-list text, which I did not parse;
- airing status, which has no second source.

The 40 single-entry series more than 12 episodes apart roughly match the 77 open `count_mismatch` flags from resolve. They do not match one for one, because stitched series were left out. For manga status, 9 disagree today against 11 open MU `taxonomy_conflict` flags (c-51), so a couple of open flags no longer show a live difference.

## The flags (`ingest_flags`)

There are 1,159 flags: 399 open, 747 dismissed, 13 confirmed (c-48, c-49). The largest open groups:
- `count_mismatch` from resolve: 77 (c-50)
- `match_ambiguous` from Wikipedia: 49
- `count_mismatch` from Wikipedia: 45
- `count_mismatch` from MU: 44
- `count_mismatch` from research: 39
- `parse_integrity` from AFL: 38
- `taxonomy_conflict` from Wikipedia: 21 (c-53)
- `count_mismatch` from AFG: 12 (c-52)
- `taxonomy_conflict` from MU: 11

The full table by kind, source and status is in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/C/data/flags_count.txt`.

---

1. **Answer:** each fact has one writing source; a disagreement is listed or flagged and never applied, except the silent chart drop and the in-place episode overwrite. 16 of 16 comparable pairs disagree, from 2 of 76 boundaries to 121 of 160 chapter totals.
2. **Strongest:** AFL vs AFG disagree on 525 of 5,470 types, 321 strong, and this appears only in the audit, never in `ingest_flags` (c-32, c-20).
3. **Strongest:** `syncAnchors` dismisses open AFG flags itself, against G1's "Only a human closes a flag." (c-28, c-29).
4. **Strongest:** continua boundaries are saved under the default label `wikipedia` and deleted by the next Wikipedia backfill; no stored boundary carries an AFG label (c-24, c-25, c-26, c-43).
5. **Not settled:** the MU-pin and continua-frontier comparisons need the writers' parse and episode conversion replicated, or the counts read from their dry-run output. The relations writer and continue-from code were not read; settled by reading the `series_relations` writer and `anchors.ts` near lines 228–237. No web pages were requested, so none refused.
6. **Not settled:** every single-page comparison uses the pages' own episode numbers. The figures are upper bounds where a series has a numbering shift; applying `SOURCE_NUMBERING_SHIFTS` would settle it.
7. **Surprised me:** no `airdate_withheld` flag has ever been filed, and stored MU latest-chapter values differ from staged MU on 71 of 219 series (c-58, c-40).
8. **Tool calls:** 42.
9. **rowcheck's last two lines:** `61 rows: 19 code, 16 doc, 26 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`.
10. **Files written** (all in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/C/`): `rows.jsonl`, `trust.jsonl`, `disagreements.jsonl`, `scripts/compare.py`, `scripts/flags_count.py`, `data/compare.txt`, `data/flags_count.txt`, and in `data/`: `schema.jsonl`, `flags.jsonl`, `source_map.jsonl`, `extids.jsonl`, `series.jsonl`, `anchors.jsonl`, `volumes.jsonl`, `episodes.jsonl`, `relations.jsonl`, `afl.jsonl`, `afg.jsonl`, `mu.jsonl`, `anilist.jsonl`.