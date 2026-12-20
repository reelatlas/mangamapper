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

## Landed, the eighth

| `attack-on-titan-a.json` | 1-16, 18-33 | 16 | 12 | 4 | 0 | 0 faults |
|---|---|---|---|---|---|---|

## Verified (`verify/`, Fable, in two halves; the reports saved word for word by `save-report.py`)

| file | refuted as written | held with a note that changes the landing |
|---|---|---|
| attack-on-titan-a | ep 75's list (lacks ch 117 p.1 and 115's cell scene), eps 76 / 77's split of ch 118 (sends ep 77's continue back to 118), "119 (p.1)" (pp.1-2) | ep 77 START 117 (the episode opens on 118: my call); ep 80's struck "124 (opening)" rests on a silence (settle by eye or keep a one-lineage partial); the "fan scan only" labels and how chs 104, 117, 123 were identified are missing; the four retires are "already retired, guarded by the census", not "derived"; ep 66 lands at the manual tier |
| attack-on-titan-b | none | the same stale "decision (d) candidate" on the-prince-of-tennis × 20942; no census class finds a map entry that matches no component (165790 sat since 2026-08-23) |
| demon-slayer | none | programming-cafe dissents on ep 33's START 64; ep 32's A47 flag is one package with ask 2 and a class (eps 31, 45 the same shape); ep 26's START flag is contradicted and clusters with ep 25; volumes are a table gap, not anchor values |
| hunter-x-hunter-2011 | ep 110's span "262 (to p.19)" (`sliverEnd` reads a 1-page tail: write "262 (p.1-19)") | ask 16's kind is `graft`, not `partial`; ep 136's START (315 by bulk, 318 by screen order and A12): my call, its three repairs one package; ep 96's stored END 225 against 227 on both lineages |
| jujutsu-kaisen | ask 16's retire (ep 47's continue is hand-set, so the healer never moves it: the END 137, the continue cleared and ep 48's START land as one package, reversing my conversion of 2026-09-07) | the afg-tier repairs (eps 25, 28, 33, 48) need the whole row at the manual tier (P8); eps 25-28 trace to one behavior of `lib/afg.ts#deriveAnchors`; repair 5 (ep 37 START 101) un-finishes ch 100; ep 32 is ep 33's A47 sibling |
| one-punch-man | none | wording only (quote the notice whole; the 84/85 split is the fandom alone) |
| the-promised-neverland | none | the ep 16 repair would promote an unverified END 109 to the manual tier; ask 3 must rewrite the stored note on rows 16-19; ep 22's beat may be a `partial` (A47) rather than a `graft`: my call |
| tokyo-ghoul | none | ask 3's "retirable" flag is reversed: `lib/chain.ts#walkChain` drops a sequel when a chain is entered mid-way (a general defect, likely behind the 2026-08-23 "relation-graph gap" overrides); ep 20's date lands as a G53 entry; ask 4's "every other ruling" sentence is false |

A verifier changed its client name partway through a run after a robots request that answered a challenge (attack-on-titan-b): the pages it then read through `api.php` are open by the site's record, and it says the change was not to get past the refusal; batch 26's protocol lists a changed client name as a stop, so it is recorded here.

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

## Applied and closed (2026-12-20)

The seven packages applied at 01:36 UTC, each to its hash (attack-on-titan 41f344cc3281, jujutsu-kaisen d1427329b1e3, hunter-x-hunter-2011 682aa18daba9, demon-slayer-kimetsu-no-yaiba bddba79dc609, the-promised-neverland 8bae9ff7f918, tokyo-ghoul bed361e7cdfc; one-punch-man through the heal); heal, census, deploy and the close as `docs/changelog.md` §12.198 records. Wave 2 opens on Fullmetal Alchemist: Brotherhood, My Hero Academia and Naruto.
