# Batch 25 — research protocol (pinned per wave, R31)

The VOCABULARY lives in `.claude/agents/research-agent.md` (the three standings,
the annotation kinds, THE SLIVER CLAUSE and its weights, A44's bases, the
traps). This file pins only the task shape, the output JSON (unchanged from
batch 21: series_id, summary, anchors, continue_points, anchor_hostile,
annotations, repairs, type_corrections, structure, flags_for_sean) and the
wave's asks. Rules by id. Shape rules that have cost a re-run:
`type_corrections[].episodes` is a LIST; every type_correction and anchor
carries ≥ 2 `sources` (R3); `chapters` is a chapter list, never prose; a
chain_source / side_source `chapters` STARTS with the work label (I41); repairs
are `{episode, target, kind?, field, old, new, why, sources}`; a summary that
says 'no anchor' about one row names the OTHER rows' anchors in the same
sentence (the R25 scan); every anchor carries `confidence: high | medium`. THE
FORK IS NOT A PREMISE: when an ask names a row by its relation to stored data,
the stored endpoint may be the error — deliver whichever the pages prove.

## What is different in this batch (Sean, 2026-12-13, RM58 and RM74)

- **No continue points.** The continue rule is being amended: the point is
  derived from the anchors and flows forward. `continue_points` stays an empty
  list in every verdict. Where the research-agent definition speaks of C5's
  covered-or-not test or of delivering a continue, this file wins for batch 25.
- **`chapters_adapted` carries the coverage facts the new rule reads.** A
  chapter the row adapts for the first time is a bare number or range. A chapter
  the row only touches takes a qualifier in parentheses saying what kind of
  touch: a tail of the chapter before, a fragment, a flashback or re-shown
  material (name the episode that first adapted it), a half or a page range. A
  re-shown or restaged scene is never a bare number (T28's recap clause).
- **Our labels are ours.** "Not mapped" and "second showing" name rows by what
  OUR data holds; neither is a claim about the episode.

## Wave 1 = RM74's first mapping wave (Sean's go 2026-12-13)

Seven asks, one agent each; the ask text is in `context.ts` (TARGETS) and is
printed at the top of each context file:

1. naruto-shippuden 1-16 → `naruto-shippuden-w1a.json` (lane A2)
2. naruto-shippuden 17-27, 29-31 → `naruto-shippuden-w1b.json` (lane A2)
3. naruto-shippuden 75-79 → `naruto-shippuden-w1c.json` (lane A2)
4. kenichi-the-mightiest-disciple 40-50 → `kenichi-the-mightiest-disciple-w1.json` (lane A2)
5. one-piece 46, 47, 49, 68, 69, 101, 174, 265, 430 → `one-piece-w1a.json` (lane A2)
6. one-piece 616, 648, 657, 675, 702, 711, 714, 715, 745, 865, 871, 900, 1045, 1109 → `one-piece-w1b.json` (lane A2)
7. one-piece, the far-earlier chapter of rows 18, 19, 91, 176, 256, 320, 325, 504, 642, 654 → `one-piece-w1c.json` (lane C)

Why these: 41 stored continue points land on a chapter an episode with no
chapters may hold (Naruto Shippuden 120 reads 245, Kenichi 55 reads 110); One
Piece holds 23 canon or mixed episodes with nothing stored; ten One Piece rows
store a far-earlier chapter as adapted where an earlier episode may already
have adapted it (`docs/restructure/2026-12-12-rm58/wave4b.md`).

## Verification (R23 / R24)

`verdict-verifier` on a DIFFERENT model than the author, dispatched in halves
as verdicts land, on the verdicts that carry weight: a repair that contradicts
a stored anchor, a retype, an anchor_hostile, and each block's first and last
anchor. Reports: `verify/w1-<file>.md`. Nothing is applied before Sean rules,
and a stored value changes only after he has seen its dry run.
