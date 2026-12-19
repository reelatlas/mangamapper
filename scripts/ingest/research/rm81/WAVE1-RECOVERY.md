# RM81 wave 1: recovery record

Sent 2026-12-19 about 22:50 UTC on my go ("yes everythign you recommend ready to proceed with the waves"). Eight
research agents (Opus) under `PROTOCOL.md`; contexts from `context.ts`, made again by it after a cut-off (they hold
the day's stored state and live in the session's scratch folder). The work-list is `ls out/` against the protocol's
wave line; only a missing file is sent again.

## Landed

| file | asks | keep | change | retire | not settled | validated |
|---|---|---|---|---|---|---|
| `attack-on-titan-b.json` | 17, 34-44 | 10 | 1 | 1 | 0 | 0 faults |
| `demon-slayer-kimetsu-no-yaiba.json` | 1-7 | 6 | 1 | 0 | 0 | 0 faults |
| `hunter-x-hunter-2011.json` | 1-18 | 15 | 3 | 0 | 0 | 0 faults |
| `jujutsu-kaisen.json` | 1-22 | 11 | 5 | 6 | 0 | 0 faults |
| `one-punch-man.json` | 1-5 | 4 | 1 | 0 | 0 | 0 faults |
| `the-promised-neverland.json` | 1-6 | 3 | 3 | 0 | 0 | 0 faults |
| `tokyo-ghoul.json` | 1-5 | 3 | 2 | 0 | 0 | 0 faults |

`validate.py` holds each file to its context (the asks, every stored value character for character, the verdict
words, the fields each verdict needs, two lineages behind every `high`).

## Outstanding

- `attack-on-titan-a.json` (asks 1-16, 18-33, the A family): in flight.
- The verifiers (`verify/`, Fable, in halves): first half Jujutsu Kaisen, Hunter x Hunter 2011, The Promised
  Neverland, Tokyo Ghoul; second half Attack on Titan (both files), Demon Slayer, One-Punch Man.

## Traps this wave paid for

- **The shared fetch tool refused on any Anthropic name in a robots file** (`batch26/wcget.py`, written the day of
  my call 87 and never brought to it): animefillerguide.com's file bars only training crawlers and allows `*`
  everything, and the tool stopped the host for the whole wave. Tokyo Ghoul's and Jujutsu Kaisen's agents each lost
  it. Fixed at 23:12 UTC (`8e4c8bb7`), the wave's stop lifted; a later agent reads it.
- **A summary's counts can differ from its rows** (Hunter x Hunter: "4 changed", 3 in the rows; the fourth is the ep
  83 START, a repair). The rows rule; the validator counts from the rows, never the summary (R25).
- **One annotation of a kind an episode** (The Promised Neverland's flag: batch 21's second `loose_parallel` on ep
  20 and second `divergence` on eps 21 and 22 are not stored): `upsertAnnotation` keys on series, episode and kind,
  so a second fact of a kind on one episode replaces the first. Whether that is a loss is for the verifier and then
  me (a shape question: RM77 (5)).
