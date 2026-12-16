# Batch 26, wave 1: recovery record (2026-12-16, the fifth sitting)

RM89's first pass. Seven agents on Opus, one a series, 22 asks; verifiers on Sonnet in halves as verdicts landed.
Nothing is written to the database. `validate.py` passes every verdict in `out/`.

## Landed (`out/`)

| series | asks | settled | could not settle | verifier | after the verifier |
|---|---|---|---|---|---|
| black-lagoon | 2 | 2 | 0 | `verify/w1-black-lagoon-attack-on-titan.md` | one source's note filled; nothing else moved |
| attack-on-titan | 2 | 2 | 0 | the same | four points changed, one kept (ep 89's confidence high; the verifier says medium) |
| golden-kamuy | 2 | 2 | 0 | `verify/w1-saint-seiya-golden-kamuy.md` | ep 24's chapter 139 became a part; both now medium |
| saint-seiya-knights-of-the-zodiac | 4 | 4 | 0 | the same | the numbering claim restated with its editions named; all four now medium |
| kamisama-kiss | 2 | 2 | 0 | `verify/w1-kamisama-kiss-ranking-of-kings.md` | six points taken: chapter 50 a scene and chapter 30 a part, neither whole; ep 10's START repair withdrawn (it rested on an absence); both medium |
| ranking-of-kings | 7 | 2 | 5 | the same | seven points taken: ep 1 high to medium; three rows whole to part; ep 3's repair cut to what ep 2's ask forces; the animefillerguide.com fetch recorded as a process flag |
| project-arms | 3 | 0 | 3 | none: nothing to verify | |

## Outstanding

- Waves 2, 3 and 4 (`PROTOCOL.md` ▸ Waves): 21 series, 23 asks
- The 142 plain lists of the converter's second round, on 48 series (`/plain142/lists.jsonl` in the session's scratch
  folder, made by a read of the lib's own functions; made again the same way): 22 are Saint Seiya's
- My rulings on wave 1 (step 4 of the cycle), then its dry run

## Traps learned this wave

- **A verifier on another model cannot always reach what the author read.** Three fan wikis answered the author's
  MediaWiki API reads and gave the verifier a Cloudflare challenge or a 402. A row that rests only on such a page is
  marked as one lineage and medium; the verifier does not try another way.
- **A numbering claim is an edition claim.** Saint Seiya's chapters are numbered one way in the original volumes and
  another in the Deluxe edition (and so on English Wikipedia). A verdict that says which side of ours is "one off"
  names the edition each side follows, with the page.
- **A part word stands on a quote about the chapter.** Three verdicts placed a scene in a chapter on an episode
  summary alone; the verifier caught each. The protocol's next version says it.
- **A quote shows what is in it, never what is absent.** "No source places chapter 56 here" was written as a finding.
- **Where chapter-by-chapter pages do not exist, the answer is the gap.** Project ARMS (no fan wiki) and Ranking of
  Kings (chapter pages for 1 to 14 and from 156 only): eight asks could not be settled, each with the printed volumes
  that would settle it.
- **Pages that refused, for a look by hand:** Shueisha's contents page for Saint Seiya volume 8 (403); honto.jp for
  Project ARMS ("Access Denied"). Each with the page before it in its verdict's `could_not_reach`.

## Usage

Research: 1.19 M on the seven (126 k to 204 k each), 0.10 M on six revisions. Verifiers: 0.36 M on three (99 k to 136 k each, under the 200 k floor the skill records, since each read quotes and fetched few pages anew). The three verifiers sent 29 points back; 27 were taken and 2 kept with reasons (Attack on Titan 89's confidence; Golden Kamuy 12's chapter 56).
