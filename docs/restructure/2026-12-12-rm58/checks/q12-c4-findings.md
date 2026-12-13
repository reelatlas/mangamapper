Of the 90 claims, 86 hold against their sources and 4 are true only in part. None is wrong and none was out of reach. All six `contradicts` rows hold, and so does the conflict behind them. R11 still lets a verdict propose a type change to `anime-only-canon`. T27 says that value cannot be stored, and the live `episodes` table has only canon 15,930, filler 3,380 and mixed 1,055. `batch21/validate.ts` refuses any verdict that mentions the value. So the 11 stored corrections that carry it (batch 14: 2, batch 15: 2, batch 17: 7) can only stand as history and can never be applied again. Every data count was redone from one fresh pull per table by my own script and matched.

| id | verdict | what the source says | damage if believed |
|---|---|---|---|
| w-35 | corrected | T26 does say "an adoption puts material INTO the source line", but only where it separates a related work's credit from an adoption. For a row, the same record says "Consensus canon that is not in the source = canon + adopted + a null mapping (an honest dash, no strip units...)". The claim's "so an adopted row can have chapters" is the worker's own inference. | Highest. It points the wrong way on the rurouni-kenshin-2023 34 question (adopted, with a stored afg anchor at ch 81). T14 and the app's code both treat an adopted row as having no position. |
| w-25 | corrected | T28's faithfulness clause says faithful alterations "keep the row CANON ... they are `divergence` / `abridged` / `rearranged` annotations". Its recap clause also notes a recap segment on a canon row as divergence. T28 never makes divergence the mark of a canon row and never forbids it on filler. | Medium. It frames the two-meanings question on divergence: 282 filler rows carry it, and T27 records "A-7 endings → filler + divergence". |
| w-58 | corrected | `InlinePositionRow.tsx` draws `// loose_adaptation` for a loose series (assemble builds no latestKnown when the series is loose). The words "parallel telling — an honest verdict, not a data gap" are a code comment next to it and never appear on screen. | Low. The claim is about wording on screen, and the drawn text is right. |
| fp-62 | corrected | ANSWERS call 12 says only "109 classes have no count on record". It does not say the P17 class-by-class compare had nothing to compare; that consequence is the worker's inference. | Low. |

The `contradicts` rows (fr-7 to fr-12): the claim is right in each, and I added the both-hold sentence to each row's `found`. The answer is no. R11's statement still allows the type, R11's `PROTOCOL` constant is `batch17/PROTOCOL.md`, and that protocol lists `anime-only-canon` as an allowed type. T27 and the database constraint forbid the value.

The `words` rows about what the app draws, read in `REPO/src/`:
- **w-34:** `assemble.ts#toEpisodes` marks only `adopted` and `side_source` rows as off-source and sets no chapter mapping on them. `MangaMappingDisplay.tsx` is the only `.tsx` file that reads that mapping (it is used by `pages/AnimeDetail.tsx`), and it draws "—" when there is none.
- **w-56:** `SeriesCard.tsx` saves and draws the read volume and chapter only when `hasManga` is true.
- **w-55:** `AnimeCard.tsx` takes `hasInstrument` from the mapping and falls back to `hasManga` without one.
- **w-63, w-87:** the app reads only `episode, volume, chapter, start_chapter` from `chapter_anchors` and only `episode, kind` from `episode_annotations`. The continue fields are never read.

- counts: 86 confirmed, 4 corrected, 0 could not reach, 0 wrong
- verdictcheck's last two lines: `90 claims: 86 confirmed, 4 corrected, 0 could not reach, 0 wrong` / `ok`
- tool calls: 26 of 45
- read first yourself: w-35, then w-25 (both are T26 and T28 in the frozen `t.ts`)
- noticed beside the claims (outside any verdict):
  - 59 `chapter_anchors` rows have no matching `episodes` row. A1 lets a row-less episode through.
  - P4 says the census compares the deployed hash to the lib, but `system-census.ts` compares the `lib-hash:` banner in the bundle files on disk, not the deployed functions.
  - `q12.md` says "Thirteen workers", while `briefs.md` speaks of a fourteenth and a fifteenth.

Files are in `/private/tmp/claude-501/s/012847902297/scratchpad/q12/checks/q12-c4/`:
- `verdicts.jsonl`
- `scripts/count.py`
- `scripts/verdicts.py`
- `scripts/rec.py`
- `scripts/write_verdicts.py`
- `data/` (fresh pulls: `series`, `episodes`, `episode_annotations`, `chapter_anchors`, `watch_order_entries`, `series_relations`, `volume_boundaries`, `episode_correspondence`, plus the schema)