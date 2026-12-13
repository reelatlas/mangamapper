# RM58 wave 4b: the settled words built into the data

Written 2026-12-13 on sean-m1 by the session (Fable 5.2), before any builder runs. My go, the same day, after
answering all fifteen calls (`classify.md` ▸ "Every call, as settled 2026-12-13"): "if everything is good, feel
free to proceed as you recommend, how many of our agents you need to use ... if we get hung up or there's
questions needed, we can pause and try to evaluate. If you come up with better strategies or ideas as we're
working through, let's consider those too."

What is built from: `page4/map.jsonl` (every stored label and where it lands), `page4/structure.json` (the 28
questions of the labels page and the one call 8 added, with their values), `page4/sites.json` and `page4/inventory/app-sites.jsonl` (where each old word is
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

### Stage 1, built 2026-12-13 (on the branch `rm58-wave4b`, pushed; not on `main`)

**Why a branch.** I signed off for the night after my go, and the session held every live change for my return: a
change under `scripts/ingest/lib/` makes the five bundles' lib hash stale (`npm run system:census` says so by name),
and `P3` answers that with a rebuild and a deploy. Nothing a function imports changed, so the functions in service
run the same code as before. Landing it is one step on my word: merge `rm58-wave4b` into `main`, rebuild the
bundles, deploy all five off the cron minutes, read back by a real run, push.

| piece | who | what stands |
|---|---|---|
| the labels registry | builder L (Opus 5.5; 34 calls, 0.12 million, 8 minutes) | `scripts/ingest/lib/labels/`: 29 questions, 117 values (74 in use, 40 agreed, 3 retired), 123 stored words each read by its table and column; the baseline of 2026-12-13 frozen beside it and a test that holds the records to it; `docs/labels.md` generated, in `ledger:docs` and in the system census's stale-docs step. `8e873258` |
| four census classes | builder C (Opus 5.5; 73 calls, 0.14 million, 14 minutes) | `anchor_on_noncanon_row` reads every series, loose ones included (`A1`); new: `continue_source_without_kind` (violation, `C6`/`C7`), `original_with_source_status` (violation), `series_without_source_status` (queue), each a pure predicate in `lib/census-map.ts` with cases. `885caff6`, `83930a59`, `69e75bf0`, `2c746856` |
| the seam | the session | `label_outside_list` (queue): every column the registry covers is read whole, and a stored word no record names is listed (`lib/labels/outside-list.ts`, 5 cases). `A1`'s enforcement and `C7`'s audit classes name the new checks; `docs/rules.md` regenerated. `098e8200` |

**The census, run read-only against the live database after the merge** (2026-12-13, `audit-ui-truth.ts`, exit 0):

| class | the plan's table | read |
|---|---|---|
| `label_outside_list` | (the proof of the registry) | 0: every word stored in the 25 columns has a record |
| `anchor_on_noncanon_row` | 2 | 2: my-dress-up-darling 13 (afg), blood-blockade-battlefront 12 (manual) |
| `continue_source_without_kind` | 4 | 4: to-love-ru 32 and we-never-learn-bokuben 26 (healer), blood-blockade-battlefront 12 and ouran-high-school-host-club 26 (manual) |
| `original_with_source_status` | 1 | 1: outlaw-star, publishing from the attached manga 37438 |
| `series_without_source_status` | 57 | 57 |
| `annotation_without_row` | 31 rows in 3 series | 3 series: the class that already stood |
| `anchor_without_row` | 59 rows in 14 series | 14 series: the class that already stood |

By kind after it: 5 of 32 violation classes non-zero (10 rows), 25 of 39 queues (471 rows), 15 of 17 listings.

**What the plan had wrong, found by builder C and read back by the session:**
- Two of the six classes already stood under other names: `annotation_without_row` and `anchor_without_row`, listings
  under `A42` (a note or a position on an episode whose row a source has not supplied yet; the app makes up a canon
  row for an aired one). The map called them faults; they are known states. The page and the record are corrected
  (the page's round 5).
- The census already listed my-dress-up-darling 13. What it missed was blood-blockade-battlefront 12, because the
  check sat under the skip of loose series.
- `T22`'s words say `none` means "no publication attached", so the two source-status classes flag what the settled
  words call wrong, not what `T22` forbids today. `T22` is amended in stage 5, through `/add-rule`, on my words.

**The gate**: green on every commit (the last: 56 files of cases, the browser suite 34 passed). `npm run
system:census`: all ok but the bundles' lib hash, as said above.

**Cost of the stage**: 0.26 million agent tokens where 0.5 was set; about 45 minutes; the session's window 41% to 47%.


### Before stage 2: every stored word read against the code (2026-12-13, the same night)

**Why.** Opening stage 2, the session read the code that writes the continue point's words and found the label I
agreed for `walk`, "Next chapter", describes the case the code never stores. The meanings on the labels page were
written from descriptions, not from the code. So before any rename was designed, every stored word was read where
it is written. No builder ran.

- **Lineup**: 4 blind checkers on Opus 5.5, one a group of words, each given the registry's generated doc and the
  code and rules to read, and no word of the session's reasoning (25, 27, 41 and 39 calls; 0.10, 0.10, 0.15 and
  0.13 million; 5 to 6 minutes each: 0.48 million in all)
- **Read**: 88 stored words. 33 mean what their agreed label says. 53 rows do not, or have no place: 17 say
  something else, 22 claim more than the word means, 11 cover less than the word does, 3 are gaps
- **Read back by the session in the cited files, each held**: `walk` (`lib/coverage.ts`, `walkContinue`), `loose`
  (`lib/rulings/mapping-modes.ts`), `locked` (`lib/rulings/permanence.ts`), an arc's `anime_only`
  (`lib/rulings/arcs.ts`), the Berserk `wiki` positions (migration `20260823200000`), Beastars 44, Boruto and
  World Trigger (`lib/rulings/standing-annotations.ts`), Outlaw Star (`lib/rulings/source-kinds.ts`), a relation's
  direction (`relations.ts`, `lib/rulings/relations.ts`), `manga_status` `none` (`source-kinds.ts`), and what the
  provenance words license (`lib/minted.ts`, `lib/continues.ts`, `P8`)
- **The reports, whole**: `words/notes.md`, `words/series.md`, `words/format.md`, `words/provenance.md`
- **The page for my rulings**: https://claude.ai/artifact/CAJjUAHK9ARAWJ9dFZfpB2 (`page5/`: `words.py` holds the
  rows, `build.py` reads every typed count against the pulled rows and stops on a difference; the smoke run presses
  every call's filter, PROBE ok; rendered at 1280 and 390 px in both themes, 0 of 5 tables wider than their box
  at 1280). 53 rows, each with what the word really does, the label I agreed, and one recommendation; 15 calls,
  W1 to W15, W15 covering the 30 rows whose label stays and whose one line is corrected

**What it changes in this plan**
- **Stage 2 does not start until W1 to W15 are answered.** A rename built on a meaning the code does not have would
  have moved 391 continue points to "Next chapter" and 10 series with researched positions to "Unmapped"
- **The provenance words are not renamed or merged** (W6, the session's recommendation): each also says which writer
  may overwrite or delete a row (`P8`'s tiers, `G57`'s ownership, `C7`'s frozen continues). Source and Certainty are
  added beside them; the words themselves stay as "Written by"
- **Two of stage 1's classes flag what is so by design or by my ruling**, and are corrected on the branch after W7:
  `original_with_source_status` lists outlaw-star, which I ruled a co-made media mix whose manga's status is kept
  (`G41`'s witness); `series_without_source_status` lists 57 series whose `none` means "no manga attached", by `T22`
- **The registry's baseline changes on my answers**, in one commit with its new date: the corrected meanings, the
  labels W1, W2, W4 and W9 change, the values W3, W5, W7 and W12 add
- **Found on the way, each a repair with a dry run, none started**: a series relation stored in both directions
  with the kind pointing two ways, and a ruling that removes only its own direction; two writers that disagree on
  whose status a light novel's `manga_status` is; an unknown AniList status stored as finished; related works
  stored as special whatever AniList calls them; notes a script wrote stored as research; the research agent told
  two ways to record a recap (`.claude/agents/research-agent.md`, near lines 282 and 314)
- **A lesson for the kit, owed through `lessons`**: a label's meaning is read from the code that writes the word
  before the label is put to me, and the page says which meanings were read and which were described

### Put to me: a meaning for the 25 values that have none (drafts, the session's; nothing is changed until my yes)

On my word, 2026-12-13: "good to go through our labels that need more clarificaiton and make sure to cover that".
The labels page gave these values no line of meaning. Each draft follows the meanings beside it. On my yes they go
into the records and a new dated baseline, in one commit.

| question | value | today | draft |
|---|---|---|---|
| How much is canon | About half | (none) | Roughly half the episode is from the source |
| How much is canon | Most | (none) | Most of the episode is from the source, with a smaller part added |
| Source | Anime Filler List | (none) | animefillerlist.com: a fan-kept list of each episode's type |
| Source | Anime Filler Guide | (none) | animefillerguide.com: a fan-kept chart of each episode's type and chapters |
| Source | AniList | (none) | anilist.co: the catalog we read titles, formats, dates and relations from |
| Source | MangaUpdates | (none) | mangaupdates.com: the catalog we read a source's latest chapter from |
| Confidence | High | (none) | The sources agree, and at least one shows the pages or the scene itself |
| Confidence | Medium | (none) | The sources agree in part, or only one could be read |
| Look again | Look again | (none) | Accepted for now, with the reason it should be checked again |
| Source type | Manga | (none) | A Japanese comic |
| Source type | Light novel | (none) | A Japanese illustrated novel, mapped by volume |
| Source type | Manhwa | (none) | A Korean comic |
| Source type | Webtoon | (none) | A webcomic from outside Japan, Korea and China |
| Source type | Visual novel | (none) | A story game read as text and pictures: no chapters to map |
| Source type | Video game | (none) | A video game: no chapters to map |
| Chapters | Mapped | (none) | Episodes are tied to chapters |
| Source status | Finished | (none) | The source has ended |
| Source status | Publishing | (none) | The source is still coming out |
| Source status | Hiatus | (none) | The source is paused, not ended |
| The anime's run | Finished | (none) | The anime has ended |
| The anime's run | Airing | (none) | New episodes are coming out |
| The anime's run | Cancelled | (none) | Announced or started, and called off |
| Shown | Public | (none) | In the list and the search |
| Locked | Open | (none) | Not locked: a refresh may still change it |
| Series relation | Remake | (none) | The same story made again |

High and Medium are the two that decide something: research states a confidence today and no written line says
what each means (`scripts/ingest/research/batch24/PROTOCOL.md` only says every anchor carries one). The drafts
above are a proposal for that line, mine to word.
