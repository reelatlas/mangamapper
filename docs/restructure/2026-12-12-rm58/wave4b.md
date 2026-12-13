# RM58 wave 4b: the settled words built into the data

Written 2026-12-13 on sean-m1 by the session (Fable 5.2), before any builder runs. My go, the same day, after
answering all fifteen calls (`classify.md` ▸ "Every call, as settled 2026-12-13"): "if everything is good, feel
free to proceed as you recommend, how many of our agents you need to use ... if we get hung up or there's
questions needed, we can pause and try to evaluate. If you come up with better strategies or ideas as we're
working through, let's consider those too."

What is built from: `page4/map.jsonl` (every stored label and where it lands), `page4/structure.json` (the 28
questions with their values), `page4/sites.json` and `page4/inventory/app-sites.jsonl` (where each old word is
read), the fifteen calls as settled, and what `ANSWERS12.md` ▸ "My rulings" left for this wave.

## What does not change, whatever the stage

- **A stored value changes only after I have seen its dry run**, as counts and examples, before and after
  (`P15`; my word on every earlier wave). A migration is written by its lane and applied by the session.
- **A Type a visitor sees changes only on my word**, episode by episode or by a list I have seen.
- **Old and new words never meet a reader unprepared**: a rename goes widen, move, narrow. The database first
  accepts both words; the code reads both and writes the new one; the rows move; then the old word is refused.
  One function reads an old key as its new one, with a test for every old key (the kit's S29).
- **`P3`**: any change under `scripts/ingest/lib/` that reaches a bundle rebuilds and deploys all five, off the
  cron minutes, read back by a real run. A lib file no function imports leaves the bundles byte for byte the
  same, and that is read, not assumed.
- **Builders** follow `wave4.md` ▸ "Every builder" as written (no database, no bundle build, no push, one fix a
  commit on the gate's exit status in its slot), with the folder and the rows this file names.

## The stages

Each stage closes on its own: merged, the gate green, its row in "As it ran", the state home's pick-up line.
A stage's design is read against the records and written here before its builders start.

| stage | what | touches stored values | waits on me |
|---|---|---|---|
| 1 | One home for the words, and the checks the map asked for | no | nothing |
| 2 | The renames: every renamed word and name moved, widen, move, narrow | yes | each dry run |
| 3 | The new shape: an episode's parts, the new answers, the Type worked out from them | adds, then fills | each dry run |
| 4 | The reads: my rulings against the new logic, the divergence notes, anime-first filler and mixed, recaps | yes | my rulings |
| 5 | The old words and logic removed; the T family through `/add-rule`; the docs generated from the records | narrows | the T rules' words |

What `ANSWERS12.md` and `ANSWERS.md` left for "wave 4b and 4c" rides in the stage it belongs to: the fact's own
answers (source, certainty, confidence, adjusted, look again) in stage 3; the source register, the validator
and the lock with its monthly look after stage 3, as wave 4c with its own card.

**Carried into stage 3 from my words of 2026-12-13** (on Paranoia Agent: "make sure the data has a note as to why, so if we
ever want to surface in the UI a reason fans wont get upset and will understand why we did as such"): a ruled value,
and above all a Type that departs from what the lists say, stores a reason written for a visitor, beside its
citation. It is a field of the fact's own answers, next to "Differs from its source". The series itself is
`docs/PLAN.md` RM72; how series like it get in at all is RM73.

## Stage 1: one home for the words, and the checks

**Why first.** Every later stage generates from it: the database's allowed words, the app's types, the docs,
and the check that no stored word is outside its list. It is also my words on the labels: "If we do determine
that either we don't need a label or we need an extra or we need to reorganize ... we just need to be mindful
of that." A label is added, renamed or retired in one record, and everything else follows from the record.

**The design, the session's (one recommendation, its trade-off):**
- The words live as typed records in `scripts/ingest/lib/labels/`, one record a question, as the source kinds
  already do in `lib/rulings/source-kinds.ts` ("a registry, not an enum"). Pure, with no database import, so
  the app can read the same records the writers do (`P2`). The trade-off: a record is code, so a new word is
  a commit and a gate, never a row typed into a table. That is the point.
- A value's stored key is the word the screen shows, in lower case with underscores (S29). Its record keeps
  the keys it replaces (`was`), so an old key is read as the new one by one function.
- A value says where it stands: `in_use` (rows carry this key today), `agreed` (settled, no row yet under
  this key), `retired` (with its successor).
- The records are seeded from the two files of the evaluation, frozen beside them as the baseline of
  2026-12-13, and a test holds the records to that baseline until I change a word.
- Nothing reads the registry in the pipeline or the app yet. Stage 2 switches the readers.

**Lineup**
| lane | what | files it owns | budget |
|---|---|---|---|
| L labels | the registry, its baseline, its tests, the generated `docs/labels.md` | new `scripts/ingest/lib/labels/**`, new `scripts/restructure/gen-labels.ts`, `package.json` (the `ledger:docs` line only), `docs/labels.md` | 110 calls |
| C census | six classes the map found, each a pure predicate with its cases | `scripts/ingest/audit-ui-truth.ts`, `scripts/ingest/lib/census-kinds.ts`, new `scripts/ingest/lib/census-map.ts` and its test | 100 calls |

- Builders: 2, in worktrees, on the `builder` role's model. No file is shared.
- The session's, after both merge: the class `label_outside_list` (it needs lane L's registry and lane C's
  census, so it is the seam); the bundles read for a change (`P3`); the census run read-only against the live
  database, its six counts read against what the map counted.
- No blind model read: lane L is held by a test against the frozen baseline, lane C by the census's own
  counts against the map's. The session reads both diffs.

**What the census should read the day it runs** (counted 2026-12-13 from the pulled rows; a different figure is
a finding, not a failure):
| class | kind | rows |
|---|---|---|
| a note on an episode with no row | violation | 31, in 3 series |
| a chapter position on an episode with no row | violation | 59, in 14 series |
| a chapter position on a filler episode, loose series included | violation | 2: blood-blockade-battlefront 12, my-dress-up-darling 13 |
| a continue point's source with no continue point | violation | 4 |
| an anime-first series whose source has a status | violation | 1: outlaw-star |
| a series with a source and no source status | queue | 57 |

**Estimate**: 60 minutes; 0.5 million agent tokens; the session's window from 41% to about 50%.

## As it ran

(written at each stage's close)
