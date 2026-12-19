# Tokyo Ghoul: RM81 verdict, adversarial read

Both changes and the repair stand on their sources. The ask 3 flag (override retirable after a dry run) is wrong, and one supporting sentence in ask 4 is false. No page refused me, so there are no pairs to report.

| row | stored | verdict proposes | verifier |
|---|---|---|---|
| ep 12 | canon; anchor END 66 v7 (manual), no START, no chapters_adapted | keep | holds |
| eps 13-24 | mixed + divergence {parallels ch 67-143 timeframe}, origin research | chapters → `67-143`, reason rewritten | holds with note |
| ep 20 | mixed + divergence; air_date 2015-02-24, minted_by afl | air_date → 2015-02-27 | holds; lands only as a ruling-map entry |
| ep 24 | mixed + divergence; anchor END 66 v7 (mu), continue 67 post_series | no change (flag only) | not attacked |

## One line per attacked row

- **ask 2 | change | HOLDS WITH NOTE** | Every quote is in the fetched bytes and three lineages are independent.
  - Wiki, `tokyoghoul.fandom.com/api.php` Episode_13: chapters 67, 69, 70, 72-76, 78, 79, then "The end of the episode takes a different turn to the manga. The episode ends with Kaneki leaving Anteiku and choosing to join Aogiri Tree".
  - en-WP `Tokyo_Ghoul_√A`: "it mixes in the manga's content with an anime original story composition"; its ep 13 summary ends "Kaneki leaves the Anteiku group to join the Aogiri Tree".
  - MangaUpdates `api.mangaupdates.com/v1/series/26272522291`: "Vol 7, Chap 67 (Root A)".
  - Note 1: AFG's chapter column, read live, is the wiki's lists character for character, so per-episode chapters remain one lineage. The verdict says so, and its restraint on anchors is right.
  - Note 2: the summary's "every √A episode adapts manga chapters out of order" overstates. The lists for eps 13, 20, 21, 22 and 24 are in order; the disorder is across episodes. `reason_after` words it correctly.
  - Note 3: `reason_after` drops the reading guidance the stored reason carried. AFG states it today: "necessary to read chapters 136 to 143 … (but if you want to know the original story, read chapters 67 to 143)".
  - Note 4, landing: the 12 stored rows are origin `research`, and the writer refuses an upsert over a standing fact of the same kind (`anchor-research-write.ts:383`), so this goes through the corrections path. Coverage does not parse a divergence row's chapters text, so no position moves.
- **ask 4 | change | HOLDS WITH NOTE** | The value is right: the DB has `series.id = tokyo-ghoul-re` with `afl_slug = tokyo-ghoul-re-0`. No code reads `splitOffSeries`; `afg-extend.ts:48` uses only the set of keys.
  - False sentence in the finding: "every other ruling on :re keys it 'tokyo-ghoul-re'". `override-chains.ts:148` keys :re's chain `tokyo-ghoul-re-0`, and has to, because `stitch.ts:100` looks chains up by AFL slug. Change `ruled-splits.ts` only.
  - The Bleach entry is not evidence either way: its series id and AFL slug are the same string.
  - `splitAt` 25 is now confirmed live at `https://www.animefillerguide.com/tokyo-ghoul/`: "25. | (01). | START: Those Who Hunt" through "48. | (24). | The Final Episode".
  - AFG labels √A "21." to "32.", so its page runs 1-12, 21-32, 25-48. Strike "continuously" from `reason_after`.
  - The verdict's `could_not_reach` for AFG is stale; the shared tool read it with exit 0.
- **ep 20 | repair | HOLDS** | Three lineages give 2015-02-27, a Friday in a run of Fridays.
  - en-WP: `OriginalAirDate = {{Start date|2015|2|27}}`, the column cited to mediaarts-db.jp.
  - Wiki Episode_20: "|date = February 27, 2015 (Japan)".
  - AniList's airing schedule for 20850, episode 8: 2015-02-27 (not in the verdict; I added it).
  - AFL still serves "20 Old Nines Mixed Canon/Filler 2015-02-24" today.
  - Landing: the row is minted by `afl` and refreshed hourly, so a bare edit is overwritten. It must be an entry in `scripts/ingest/lib/rulings/air-dates.ts` (G53), which has none for this series. The repair does not say so.
- **ask 3 flag | keep, with a call for Sean | keep HOLDS, flag REFUTED** | The override is not retirable as things stand.
  - `source_map` starts the `tokyo-ghoul` page at AniList 20850 (√A), not 20605.
  - I ran `walkChain(20850, 24, owned)` read-only: it returns 20605 alone, 12 episodes. The stitch gate would then flag (12 against 24), not stitch. From 20605 it does return 20605 → 20850.
  - Cause: `lib/chain.ts` `walkChain` leaves the start id in `seen` after walking back, and `walkForward` skips any sequel in `seen`. That is general to any mid-chain start, not an AniList gap.
  - The proposed dry run cannot prove anything: stitch only takes open count_mismatch flags carrying AFL-over-AniList counts, or ruled extensions. Tokyo Ghoul's open flag #578 has neither, so it yields zero candidates with or without the override.
  - `reason_after` is right that no AniList gap shows today, but should name the real reason the override is needed.
- **ask 1 | keep (sampled) | HOLDS WITH NOTE** | Wiki Episode_12 lists 61-66 and Chapter_66 has the count from a thousand by sevens. The subtitle file's last lines are at 0:22:54 "Count backwards from one thousand by sevens." and 0:23:55 "if I eat you, will you?". MangaUpdates says "Vol 7, Chap 66 (S1) Abridged".
  - Note: "ch 67 … opens √A's material" overstates. The same wiki's Episode_11 lists 67, 68, 69 and 77 for S1. The anchor is unaffected.
- **ask 5 | keep (sampled) | HOLDS WITH NOTE** | AniList edges and en-WP read as quoted. The finding names :re's manga as 85522; its own quote and AniList live say 85611. 85522 is the Jack manga (`rulings/discovery.ts:232`). The value and `reason_after` are untouched by the slip.

## Summary

1. Both changes and the repair hold; no quote failed its page, the lineages are independent as claimed, and AFG (now readable) adds its own words for ask 2 and confirms ask 4's 25.
2. Three corrections before this reaches Sean: strike the false "every other ruling" sentence and "continuously" in ask 4, give the ep 20 repair its G53 landing, and reverse the ask 3 flag.
3. The general `walkChain` defect is the likely real cause behind the 2026-08-23 "relation-graph gap" overrides and is worth its own line to Sean.

## What stands behind this

- **Fetched and grepped:** six wiki episode pages and six chapter pages, three en-WP pages, the MangaUpdates record, AniList for four ids, AFL's robots file then its page, AFG once through `batch26/wcget.py`, and the ep 12 subtitle file (deleted after reading).
- **Read from the database:** series, source_map, components, flags, episode rows, anchors, annotations, and the staged AFL and AFG pages.
- **Not read:**
  - the wiki pages for eps 15-19 and 21-23 (AFG's copy matches the verdict's lists for all twelve);
  - the ANN article behind en-WP's author credit;
  - the `/shows/tokyo-ghoul-re` 404 claim;
  - how the app renders an annotation's chapters text.
- **Tool calls:** about 31. The downloaded pages are removed; four read-only query scripts remain in `/private/tmp/claude-501/s/818849672816/scratchpad/verify-tg`. Nothing in the repo was changed.

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/rm81/out/tokyo-ghoul.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/ruled-splits.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/override-chains.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/chain.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/stitch.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/air-dates.ts`
