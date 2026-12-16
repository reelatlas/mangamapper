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

CORRECTED 2026-12-13 (the blind check of the page's round 2): High and Medium already have a meaning, in my rule
`R16`: high is "2+ independent sources agree on the exact chapter", medium is "a single strong source, or an
arc-span derivation", and there is no low. The two drafts in the table above are replaced by the rule's words on
the page (W19). The sentence that stood here said no written line defines them; that was wrong.

### The page, round 2 (2026-12-13, on my notes)

**My notes, as sent.** "for your calls can you help me understand each of them better its a little to ovague and ot
sure i can make sense of what each does -- and also yes in our labels we need to make sure we are on alignment for
what each label means and represents so if we need to do passes to confirm that we should -- so like the next
chapter stuff definitely requires me to look and udnerstan how we are defining it and some cases where like an ep
shows stuff already shown in previous episodes and where the continue point is is eomthing wed need to iron out and
figure out which cases are approrpriate for what -- so can you help explain all the calls you made in better detail
and any other labels we need better understanding of what the labels mean we hshould also explore". Then, mid-turn:
"also for the wrods on row -- any recommendations you propose please let me know what labels you will change the
existing ones to to help identify/calssify it along with the reason and uggested action".

**The cause.** Round 1 gave each call one line and each row a sentence that mixed the label, its meaning and the
action. Nothing showed a real episode, and the continue point's cases were never laid out.

**What changed** (`page5/`: `words.py` gains `AFTER`, `CARDS`, `FOODWARS`, `DRAFTS`; `build.py` reads every figure a
card states against the pulled rows and stops on a difference; `scripts/pull-more.sh` pulls the continue columns,
read-only)
- **Each call is a card**: today, what is off, real cases, recommended, if yes, if no
- **Each word shows its label today, its label after, why, and the action**: 30 labels stay, 23 change or gain a value
- **The continue point, case by case**: my ruling `C2` of 2026-09-07 in six lines, Food Wars 15 to 19 as five
  episodes in a row, and every stored word counted by where its point sits against the episode's last chapter
- **The 25 drafted meanings** are on the page, as W19

**What the count found** (9,415 chapter positions, read 2026-12-13)
- Nothing stored, the plain next chapter: 5,792. `open`: 2,636, every one the same chapter. `hole`: 345, every one
  an earlier chapter
- `walk`, 391, is three cases: 190 past adapted chapters, 198 the next chapter (on rows frozen as hand-set, 70 of
  them worked out by the conversion of 2026-09-07; kept under `C6`'s "a curated one may stand ... its kind walk"),
  3 the same chapter (Record of Ragnarok)
- `post_series`, 205, hides its case: 163 next, 26 mid-chapter, 7 skipped, 9 past adapted. 18 point one chapter past
  the last chapter held for the series (Summer Time Rendering at 140 of 139; Bleach at 480, one past the 479 held)
- Of the 345 skipped chapters, 147 are adapted by a later episode and 198 never are, so far
- `parity`, retired, 11 on Rosario + Vampire; 4 points with no word; 31 positions on loosely mapped series, no point
- No screen reads a stored continue point: `src/data/catalog/assemble.ts` shows one a series, the furthest chapter
  adapted plus one

**The calls, as they now stand**
- **W1, changed**: the label is worked out from the two numbers (Next chapter, Mid-chapter, Skipped chapter, Past
  adapted chapters). Round 1's pick, "call `walk` Past adapted chapters", was made before the points were counted
  and would have been wrong on 201 of the 391
- **W16, new**: the finale is a yes or no beside the case
- **W17, new**: after a skip, only the episode that skipped points back (`C2`'s own exception). Recommended: keep,
  and work the still-unread chapters out as a second answer
- **W18, new**: a point can land on a chapter no mapped episode covers (Naruto Shippuden 120 at 282, while the next
  episode opens at 353; of episodes 1 to 42 only 32 holds a position, and the point is frozen as hand-set, so
  mapping alone would not move it). Recommended: "Look again", and a census class on the pipeline's own test. A first count by a simple test of the session's: 69 points, 50 on series with unmapped
  episodes before them
- **W19, new**: the 25 drafts above, on the page
- **W2 to W15**: as round 1, each now with its real case

**The blind check** (a checker on the session's model, given the cards, the rows and the code, and none of the
session's reasoning; 56 calls, 0.26 million, 13 minutes): 126 claims, 105 held, 15 wrong, 6 it could not verify from
the files. The session read each of the 15 back in the rows, the rule or the note, and each held. Corrected on the
page before my read:
- **W19**: my rule `R16` does define High and Medium ("2+ independent sources agree on the exact chapter"; "a
  single strong source, or an arc-span derivation"; no low). The two drafts now carry the rule's words. The line
  above, "no written line says what each means", was wrong
- **W13**: Haikyu 64's moved-scene note is withdrawn by a later note on the same episode; the example is now My
  Hero Academia 109
- **W14**: 25 notes contain the word recap, and 3 record a recap inside a canon or mixed episode
- **W18**: Naruto Shippuden 120's point is frozen as hand-set, and episodes 1 to 31 hold no position either
- **W12**: four reasons, not five, each in the row's note: 209 held for me, 141 waiting for research, 71 an
  alternative telling, 38 watch-order rows; a work not fetched has no row
- **W1 and Food Wars 17**: 70 of the 198 next-chapter points were worked out by the conversion and frozen, not set
  by hand
- **W15**: 21 of its 27 rows keep their label; **W17**: 147, not 144; **W2**: 45 researched positions and 2 script
  pins; **W6**: a script does remove a hand-written position where my ruling says the row holds none; **W7**: one
  of the 57 is Dragon Ball GT, a manga; **W9**: the label already in use is "Another work"
- **Could not be verified from the files, and now said so or dropped**: that Bleach's chapter 480 is where its
  sequel starts; that the Apothecary Diaries' novels are still coming out; how many seasons are a TV short or an
  ONA (the pull holds no AniList format)
- **Met on the way, to look at**: Naruto Shippuden 120's note names episodes 1 to 32 as covering chapters 245 to
  281, and today's rows hold a position only on 32; 5 finished series store no `post_series` on their last mapped
  episode (the checker's count, not read back)

**Evidence.** The build: every typed figure equal to the pulled rows (it stopped once, on W12's 78, which is 70),
the corrected ones included.
`node --check` on the page's script: ok. Smoke run: 19 cards, 48 rows under a call, 5 with none, 30 labels stay and
23 change, 8 continue rows over 9,384 points, 25 drafts, PROBE ok. Rendered at 1280 and 390 px in both themes: 0
errors, no sideways overflow, 0 of 8 tables wider than their box at 1280. Published to the same link twice, the
second after the blind check: version `1797195577-8942`; the file's hash on the artifact equals `shasum` of the
build (`dd7a2a2b`).

**Resume.** My answers to W1 to W19, by number. Stage 2 waits on them.

### The continue point, thought through (2026-12-13, a brainstorm: nothing decided)

I took the continue point first, before any other call, and asked for it to be evaluated and brainstormed "before
we make any decisions right now". My words, whole:

> Okay, first let's start with the continue point. I think that logic makes sense still. Let me know if you
> disagree. But yes, if we're currently watching an episode that shows earlier material that we've already seen in
> a previous episode, for example, a recap flashback restage scene we should not count as adapting it because it
> has already been previously adapted.
>
> So if it's just a logical continuous progression and that happens, then it would not count toward the continue
> point, and we would just have the continue point be wherever the episode ends. So if an episode ends, at chapter
> 50, with previously adapted scenes, then the continue point would be 51.
>
> So now where we have to understand how to apply in cases that aren't as clear. For example, the food wars you
> listed, so it adapts chapter 34, but also jumps to 40 and 41. So I actually think the logical way we would
> approach this is if you're the reader, and this is the most recent information you have, the continue point
> would depend on the makeup of the episode. So if the episode starts with chapter 34 but then ends with 40 and
> 41, then the continue point would either be 41 if it isn't fully adapted, or if 41 is fully adapted, then it
> would be 42. We would also include a note that chapters were skipped. So on the UI, if we ever want to add a
> toggle for notes so people can understand anything they should consider from the continue point, they would be
> able to see that chapter 34 was adapted, but then it skipped to 40 and 41. And that's why the continue point is
> either at 41 or 42.
>
> Now let's say that we started chapter 34 and it shows parts of chapter 40 and 41, but then resumes back to
> chapter 34 for the remainder of the episode. And finishes adapting it out and does not explore 40 and 41 any
> further. Then the continue point would be chapter 35, and the note would be included parts from chapter 40 and
> 41. So in our default layout UI, the user would probably not be exposed to this, but if they toggled on
> something we add later, they could have context of what exactly is adapted. Or maybe in our default UI, I don't
> know, we show the chapters that were adapted for the episode. I'm not sure yet. But just in terms of the
> continue point, like if this was the last episode you saw and you didn't know any future episodes, you know, the
> continue point then would be 35 in this example.
>
> So where this might change is when we have more information on how the story progresses. So if we just knew the
> most recent episode with no information, then we make the decision based on what's given to us in the format.
> But if we know that the next episode continues back at chapter 35, then it means the continue point in the
> previous episode, even if it ended on chapter 41 or 40, we know that now 40 and 41 will not be the continuity
> line for the next episode, so the continue at point would be at chapter 35, and we'd have a note that scene's
> from 40 and 41 were included. But it resumes at 35 in the next episode.
>
> And in this example, we know that the next episode actually continues from 42 to 44. So in that case, where we
> have that information, it means the continue point would be 42 on the previous episode. With the note of the
> chapter skipped.
>
> Everything I just typed was the logic I was working through So please evaluate that and see if it makes sense.
> But as I sit here thinking, I think that it may create confusion and not a consistent system for us. So this is
> the alternative logic that I'm thinking of, and let me know if this is a better strategy or if you have any
> suggestions or a better strategy of yourself. Please share that. So I think what might be a more simple strategy
> is how you've already listed it out for the food war cases. Where if a earlier chapter is adapted and being
> shown for the first time, and there's a mix of new chapters out of order that are also shown, that the continue
> at point is wherever the earliest chapter that hasn't been shown yet. So in this example, chapter 34, we would
> have the continue point at 35, even though we know this episode and the next episode go from 40 to 44. And the
> reason is, if someone is trying to catch up and they want to read the manga, to be able to get to the scenes of
> 40 and 41, they need to know that they have to start at 35, and there's a lot of story that is skipped over. So
> I think it makes sense where the continue point here is at 35, and then we have a note that lets users know
> chapter 40 and 41 were also adapted in this episode, and yeah, skipped ahead basically. And then you have it
> right too, where it adapts 42 to 44 in the next episode, so we continue at 45, and then which is the next
> chapter, and then I'm not sure if it makes sense here to have a note that says which chapters have not been
> adapted. I think it does not make sense, because users will have that context from the previous note, and we
> don't want to overwhelm with data. We just want to I think at the data point where the skips happen or the
> chapters happen, that's where we want to clarify. So if episode 16 only adapts 42 to 44 and there's no reference
> to other chapters, then we don't need to complicate it. We would just have the continue point be at 45. But I
> guess this is where it does get a little confusing, because if the continue point's at 45, I actually think we
> should have a note that what chapters have been skipped. If it was the previous episode. Because now that when
> we get to episode 18, and we know that we've already adapted previous chapters, I think the continue at chapter
> 45 is the right logic, and then we have a note explaining that the chapters were adapted in previous episodes.
> So before getting into any of the other calls or answering questions, can you evaluate this right here? And
> let's keep brainstorming around this logic so we can get it to be a very sound and consistent way that we can
> apply to our data shapes. If we need to create more tags or consider multiple tags or labels, whatever we can do
> to make this process more clear and straightforward. I think there's a couple things we're considering. The data
> shape and labels needed to be able to categorize all of these ideas correctly. Then in the UI, we'll be able to
> clearly signal to our users the correct information they need. So if they want to continue reading from where an
> episode left off, they will understand what has been skipped, what has been adapted, or what will never be
> adapted. And I think some of that information comes from knowing the episode catalog and what the actual order
> is. So maybe the operating principle is better to work with that knowledge. And then when we have an incomplete
> knowledge set, we can default to a more standard best practice knowledge from what we already know. But yeah,
> help me think through this strategy, and let's keep brainstorming this before we make any decisions right now.
> And yeah, if you can lay out to me what you think the optimal strategy or strategies are in logic, in just kind
> of a concise way that we can, make sure we can group and have the right labels for everything. Let's do that,
> and including examples of an episode, what it does, where we would continue at, what labels we would use, and
> then any additional notes that we could surface to our users, how we might surface it, what the note might read
> as.

**What the session read first.** The stored Food Wars rows, 14 to 20, and the pipeline's own function
(`scripts/ingest/lib/coverage.ts`, `walkContinue`). What is stored today:

| Episode | Chapters it lists | Stored point | Stored word |
|---|---|---|---|
| 15 | 34, 40-41 | 35 | `hole` |
| 16 | 41 (tail), 42-44, 102 (fragment) | none (so 45) | none |
| 17 | 35-37 | 38 | `walk`, frozen as hand-set |
| 18 | up to 39 | 45 | `walk` |
| 19 | 40 (fragment), 44 (tail), 45-46, 50 (fragment) | 46 | `open` |

**How my two logics read against it.**

- My second logic gives 35, 45, 38, 45, 46: the five stored points, and my ruling of 2026-09-07 (`C2`).
- My first logic (the point follows where the anime goes next) is what `C2` already rules out: "what the next
  episode does is a generated note, never the number". It would change an episode's number after a later one
  airs, and it sends a reader who stops at 15 past chapters 35 to 39.
- One thread is loose. "The earliest chapter that hasn't been shown yet" gives 35 on episode 16, and I said 45.
  That is call W17.

**Three strategies, on the same five episodes.**

| Episode | A: after the episode's end, always | B: the earliest unread chapter, always | C: the skip points back once (today) |
|---|---|---|---|
| 15 | 42 | 35 | 35 |
| 16 | 45 | 35 | 45 |
| 17 | 38 | 38 | 38 |
| 18 | 45 | 45 | 45 |
| 19 | 46 | 46 | 46 |

**What a count says about B and C** (`page5/scripts/after-a-skip.py`, read from the stored notes, not the
pipeline's walk, so a rough count):

- 345 skipped chapters are stored; 198 of them, on 76 series, no mapped episode adapts so far
- 2,887 of 9,415 chapter positions sit after such a skip in their series; under B each would point back at it
- the longest: One Piece 425 skips chapter 529, and 703 mapped episodes follow it
- of the 147 skips a later episode fills, 144 name the episode; 80 are filled by the very next mapped episode
- 228 positions sit between a skip and the episode that fills it (Food Wars 16 is one): the ones C sends forward
  while earlier chapters are unread

**The session's recommendation, not a decision.** C, said as one principle: the number answers for this episode,
and the story so far rides beside it. An earlier gap is named on every episode while it is open ("Unread earlier
chapters"), which is where I landed for episode 16. What later episodes do never moves a number; it chooses the
note's words (a later episode returns to the chapters, or none adapts them so far).

**Open, mine.** Which strategy after a skip; whether the line about unread earlier chapters shows by default
beside the number or behind a toggle; how a skip that no episode ever fills is named on the episodes after it
(on each, or once in a list for the series); what a reader sees where the point is not known ("Look again").

**Resume.** My reaction to the three strategies and the four open points. W1, W16, W17 and W18 follow from it;
the other calls wait behind it, as I asked.

### The continue point, how it reads (2026-12-13, my second note: leanings, no final ruling yet)

My words: "nice proposals. I think it all makes sense." Then, on how a row reads: "very concisely so it's easy
to scan. We have a column that shows which chapters were adapted, right? So we will already be surfacing that
information." My draft rows, as I typed them:

- 15: "ch adapted - 34, 40, 41", "continue at 35", notes "Skips ch 35-39, adapted later in ep 17" and "Adapts ch
  40, 41, ep 16 continues at ch 42"
- 16: "ch adapted 42-44", "continue is at 45", note "Skips ch 35-39, adapted later in ep 17 -- or do we not need
  this at all because that information is already clarified previously?"
- 17: "ch adapted is 35-37, continue at is 38", note "ch 40-44 adapted in ep 15, 16"
- 18: "ch adapted is 35-37, continue at is 45", note "ch 40-44 adapted in ep 15, 16"
- 19: "ch adapted is 45-46, continue at is 46", note "ch 46 not finished, continues in ep 20"

My leanings, in my words: "for the look again yes that makes sense"; "unread earlier chapters acn show by default
and we can also make it toggleable"; "for a skip no episode eer fills, i think that makes sense we list once when
it happens, and have a list for chapters the anime left out"; "if we need any addtional data labels or tags to
help accomodate thse structures lets consider it". I asked what "the anime's last episode" is, and for the One
Piece case explained better, "then i can start to make a final ruling".

**What the session read for it.**

- **The chapters column today.** The screen draws an episode's chapters as its first to its last
  (`src/data/catalog/assemble.ts`, the `start_chapter`-`chapter` range): Food Wars 15 reads "34-41", which takes
  in the five chapters it skips. The list ("34, 40-41") is stored on 9,091 of 9,415 positions, and on 343 of the
  345 skips, and no screen draws it. My format needs the list
- **Food Wars 18** adapts chapters 38 and 39 (my draft row repeats 17's "35-37"); it stores an end of 39, no
  start and no list
- **The stored lists hold pieces too**: 16 is "41 (tail), 42-44, 102 (fragment)", 19 is "40 (fragment), 44
  (tail), 45-46, 50 (fragment)"
- **Today's note names one episode for a skip**: "ep 17 adapts them" for 35 to 39, where 17 adapts 35 to 37 and 18
  adapts 38 and 39
- **The last episode.** `post_series` sits on 205 rows: the last mapped episode of a series whose status is
  `finished`. On 144 the manga is finished too, on 58 it is still publishing, on 3 the status is `none`. The
  status is the run I hold: Jujutsu Kaisen 59 and Chainsaw Man 12 carry the word, and it cannot say whether more
  anime follows. Summer Time Rendering 25 points at 140 of 139 chapters: nothing is left to read
- **One Piece 425.** 424 adapts 527; 425 lists 528 and 530; 426 to 430 hold no position; 431 opens at 530 and 432
  goes on to 531; no mapped episode to 1180 lists 529. The rows cannot say whether the anime left 529 out or the
  list for 425 is short

**Put to me, not ruled.** After a skip, strategy C; on the episodes between a skip and its fill, one line ("Ch
35-39 not adapted yet, ep 17-18"); the line about what the next episode does dropped where the next row shows
it; the chapters column drawn from the list; the pieces (tail, fragment) in the notes; "Last episode" as the
flag's words, and a case of its own where nothing is left to read; a skip no episode fills worded "not adapted
so far" until a check confirms it, and the series' list published after that check (198 skips on 76 series); the
note kept as its facts, worded by the screen.

**Resume.** My final ruling on the continue point, by number, from the session's reply of this round.

### The continue point, my rulings so far and what is still open (2026-12-13, my third note)

**Ruled, in my words.**

- "yes to animes last episode, and yes to manga fully adapted, and yes to last episode as we dont know if anime
  ends here or not": the flag reads "Last episode"; "Manga fully adapted" is a case of its own
- A skip reads "Skips ch 529, not adapted in later ep", and "the not adapated in later ep flag would change if
  the data ever changes to support that, if 529 eventually gets adpated in like ep 1800, then the note would
  change to skips ch 529, not adapted until ep 1800"
- The episodes between a skip and its fill read "Ch 35-39 not adapted until ep 17-18"
- "instead of saying ch not finished, we should match our label better like Ch 530 partially adapted, continues
  in ep 432 or any other suggestion you have"
- A moved scene goes in the note ("that note will include scene from ch 102"), never in the chapters column
- "its okay to write what our data supports, if we get feedback or complaints that our data is wrong then we have
  surface area to investigate on -- but yes the idea is that we will have complete data and systems that help us
  keep our data up to date automatically so the one piece thing we reflect what we currently know about our data,
  if our data says its never adapated we can confidently put that, if we get more data to uspport it differently
  we can change it so developing automated ways taht keep this posible for us is what we are striving for". So
  the list of chapters an anime has not adapted waits for no check

**Asked again, so not ruled.** "for ep 15 continue at 35 or 42?"

**Asked.** Whether the end of chapter 41 in episode 16 is seen there for the first time ("if its first time then
ch adpated should be 41-44 right?"); whether the shape is clearer; what other rules and areas need their logic
defined ("other areas where there are skipped or loosely adapted or chaotic episode orders"); and that the
shapes stay consistent with the architecture and the naming scheme, "not sure if its for this pass or another".

**What the session read for it.**

- **The end of chapter 41.** Episode 15 stores an end of 41 and lists "34, 40-41"; episode 16 stores a start of 42
  and lists "41 (tail), 42-44, 102 (fragment)". By the list's own word the last pages of 41 are first shown in
  16; no note on either episode says more, and it was not checked against the episodes. My ruling `A47`
  (2026-09-02) already covers the mirror case: a chapter belongs to the episode that adapts its substance, and a
  few pages in the next one never move a start or an end. Drawing 16 as "41-44" would part the column from the
  stored start, and would make 15's chapter 41 partly adapted. 76 stored lists name a tail or an end, 30 a
  fragment
- **Out of order.** 793 episodes on 85 of 223 series start below where an earlier episode ended; 31 series do it
  on 10 or more episodes or a fifth of them (Gintama 188 of 345, Sket Dance 61 of 75, Hayate the Combat Butler 23
  of 31, Miss Kobayashi's Dragon Maid 17 of 21), and 29 of the 31 are mapped as plain `chapter`, 2 as `loose`
- **Episodes with no position**, on series that hold positions: 2,445 filler, 2,545 canon, 241 mixed. No rule
  says what such an episode shows for its continue point
- **A skip a film fills.** 21 related works on 15 series store chapters; none lists a chapter of the 198 skips no
  episode fills. No case today, on thin data
- **What "not adapted in a later ep" rests on.** 87 of the 198 skips, on 45 series, have a later canon or mixed
  episode that holds no position (One Piece: 19 after 425)

Counts: `page5/scripts/other-shapes.py`, rough, from the pulled rows.

**Put to me.** 35 on episode 15; the column keeps to chapters adapted in substance (`A47`), with "End of ch 41"
in the note; one word, "Partially adapted", for the label, the case and the note; a rule for a series told out
of order; an episode with no position carries the point of the last one that has one; the architecture and
naming pass as one design note before stage 2, not a pass of its own.

**Resume.** My answers to those six. Then the rule's amendment drafted for my yes, and a prototype on real series.

### The continue point, a note never repeats its row (2026-12-13, my fourth note)

**Ruled, in my words.** "for the one piece note, since the column already specifies that 530 is adapted we
actually should not include it most likely right? Sae with the food wars ep 15 -- Adapts ch 40-41 we dont need to
include it -- where we do include it is when its like end of ch 41, end of ch44, scenes from ch 40, 50, scene
from ch 102, cause that is context not understood by looking at the table before it".

**What it makes.** One test for every line of a note: it says what the row's own columns cannot show, which is
what other episodes did or a piece of a chapter. So "Adapts ch 40-41" and "Adapts ch 530" go; "Ch 40-44 adapted
in ep 15-16" stays on 17 and 18, since it is about other rows; the pieces stay. The line about what the next
episode does goes by the same test, since the next row shows it. A skipped stretch has two wordings and no
third: "not adapted until ep N" and "not adapted in later ep".

**Everything ruled so far on the continue point.** A recap, a flashback or a restaged scene never moves the
point; a later episode never moves an earlier one's number, it words the note; the line on unread earlier
chapters shows by default and can be toggled; a skip no episode fills is named once, on its episode, and on a
list for the series, with no check first; "Last episode" as the flag's words; "Manga fully adapted" as a case;
the wordings above and "Ch 46 partially adapted, continues in ep 20"; a moved scene in the note, never the
column; write what the data supports; a point on chapters not mapped is not shown as a number.

**Put to me, twelve points, by number in the session's reply.** 35 on the skipping episode; the column drawn
from the stored list; a tail kept out of the column (`A47`); the pieces by default or behind the toggle;
"Partially adapted" as the one word; whether the case shows on a row; an episode with no position; what a reader
sees where the point is not known; the out-of-order flag; the heading of the series' list; the last episode's
line; the design note before stage 2.

**Resume.** My answers to the twelve. Then the `C` rules' amendment, before and after, for my yes, and the
prototype.

### The continue point, eight of the twelve answered (2026-12-13, my fifth note)

**My answers, in my words.** 1 "agree" (35 on the skipping episode). 2 "yes agree -- and question on formatting
is it better practice to do 34, 40, 41 and save the hypen for when its more than 1 episode gaps, for example 50,
80-88, 90, 91, 95-99 or what do you think here?" (the column from the stored list). 3 "yes agree" (a tail stays
out of the column). 4 "yes show by default we can modify later as we start to see how it looks in the UI if we
want" (the pieces). 5 "yes agree" ("Partially adapted" as the one word). 6 "yes agree" (the case is not shown on
a row). 10 "yes agree" ("Chapters not adapted" as the list's heading). 12 "okay if you think this is best for our
strategy then yes agree" (one design note before stage 2). On my clarification of the fourth note: "when our ch
adpated column already specifies the ch adapted, we dont need to repeat it in our note unless we are refercining
something that cannot be undrstood by just looking at the ch column alone". "the food wars flows and looks really
good".

**Asked to be explained with examples, so open:** 7 (an episode with no position), 8 (where the point is not
known), 9 (the out-of-order flag), 11 (the last episode's line). And how One Piece reads.

**What the session read for them**, this time with the pipeline's own walk run on the pulled rows
(`page5/scripts/walk-series.ts`):

- **One Piece 422 to 433.** 426 to 429 are filler, with no position; 430 is canon and holds none; 425 lists 528
  and 530, 431 lists 530, 432 lists 530-531, so chapter 530 is spread over three episodes
- **Naruto Shippuden 117 to 123.** 118 ends on 352; 119 and 120 adapt chapters 239 to 244 (Kakashi Gaiden, an
  earlier part of the manga, each with a moved-scene note); 121 opens at 353. 120 stores 282, frozen as
  hand-set; the walk says 245, a chapter no mapped episode holds, since of episodes 1 to 34 only 32 has a
  position. The series holds 214 positions on 275 canon and mixed episodes
- **Sket Dance 17 to 30.** The points run 52, 55, 47, 67, 40, 41, 41, 42, 45; 19 lists "46, 64" and skips twelve
  chapters
- **"Out of order" is a label I already agreed**, on an episode: stored `rearranged`, "The source's events in
  another order", 1,081 notes on 122 series (Gintama 73, Sket Dance 30, Food Wars 16). The series flag is a
  roll-up of it, not a new idea. `loose` (`A40`) is something else: reserved for adaptations that cannot be
  tracked, 10 series
- **A jump between two episodes is no skip under today's rule.** The pipeline's `hole` is a jump inside one
  episode. 777 times, on 159 series, an episode starts past the furthest chapter reached and leaves chapters no
  episode so far has finished (The Apothecary Diaries 25 ends on 41 and 26 starts at 43); 329 have an unmapped
  canon or mixed episode between the two, 448 have none, and a later episode fills 125 of those
  (`page5/scripts/between-episodes.ts`, a rough count on the pipeline's own index)

**Put to me.** 7, 8, 9 and 11 with their examples; the list's format (a run of three or more takes the hyphen);
a thirteenth point: an episode that starts past unread chapters skips them, the same as one that jumps inside.

**Resume.** My answers to 7, 8, 9, 11 and 13. Then the amendment and the prototype.

### The continue point, a filler holds no point, and four still open (2026-12-13, my sixth note)

**My words.** On One Piece: "the notes 'from ep 425' is not exactly clear -- i think when its all filler and no
canon, we would not have a "Continue at" because the user would just see the previous episode that was canon to
find where they should continue, i think it gets confusing if we start hving continues from filler episodes
right?" On the format: "okay yes lets apply that rule then". On 7: "i think its actually better to leave a hyphen
or emdash or empty state to make it scanabble and easy if we have a word like none then its a bit of extra
processing to read and not easily scanabble when huge list of filler -- if its a filler episode users ar enot
trying to see what to read next they will either undestand it does not follow an arc and watch cause its filler,
or will skip entirely -- if its mixed or has any canon or source then it matters -- so however we can accrurately
label this in our data shape i think is a good aproach". On 8: "yes that makes sense when we dont know the data
then cant make a mapping, however in these cases didnt we also think it was a good idea to have it mapped against
the data we have and that is known? rather than try to account for something else? So if our data does not show
whether it was adapted or not, then we assume it was not right? also can you edxplain this more clearly im a
little confused on this and do you have other examples or can make this example more clear? -- and if we need a
series mapped we should map it and prioritie it right?" On 9: "sorry i need to rethink this one, do you have a
stragegy here? can you propose some ideas then i will better evalute and share my thoughts". On 11: "11 is good".
On 13: "can you show me examples of this may be mapped out then i will help give better feedback".

**Ruled by this note.**

- **A filler episode shows no "Continue at"**, and no "From ep 425" note: the reader looks at the canon row before
  it. Its cells are an empty state, never a word like "none"
- **The list's format:** a pair is written out and a run of three or more takes the hyphen ("34, 40, 41";
  "50, 80-88, 90, 91, 95-99"), for chapters and for episodes
- **11, the last episode's line**, as shown: "Last episode · manga runs to ch 324", "Last episode · manga
  ongoing", and "Manga fully adapted" with no number

**What the session read for the open four** (`page5/scripts/open-points.ts`, the pipeline's own index and walk on
the pulled rows; the tests for "may hold" and "a jump" are the session's own, so the counts are rough):

- **7. Why an episode holds no chapters**, on the 216 mapped series: 2,392 are filler; 2,389 are canon or mixed
  with nothing stored (134 series: Detective Conan 497, Bleach 117, Boruto 77, Naruto 70, Kuroko's Basketball 66,
  Ranma 1/2 60, Naruto Shippuden 59, Sailor Moon 54, Food Wars 53); 37 are canon or mixed and ruled position-less
  (`A44`: a cover-page story, a side story with no chapter number); 78 are canon or mixed with a note on what
  they adapt. The reason can be worked out from what is stored (the type, the `A44` map, the notes): no new
  stored value. `A44` says today that such a row's display carries the previous position forward
- **8. A point that lands behind unmapped episodes.** 718 points land at or below the furthest chapter reached.
  On 41 of them, on 12 series, the chapter the point lands on sits in the stretch an earlier unmapped canon or
  mixed episode may hold (above the last END before that episode, below the next START after it): Detective
  Conan 20, Tougen Anki 8, Naruto Shippuden 3 (112, 119, 120), one each on nine more. 123 unmapped episodes
  stand behind the 41. Kenichi 55 adapts 106 to 109 (its list says "the exact chapters the 2006 TV series skipped
  between our eps 39-40"); 40 to 50 are canon with nothing stored, so the walk says 110 while the anime has
  reached 172. Of the 206 skips inside an episode that no later episode fills, none has a later unmapped episode
  in whose stretch the skipped chapter falls: the earlier "87 of 198" counted any later unmapped episode
- **9. How far out of order a series runs**, as the share of its mapped episodes that start below the furthest
  chapter reached (179 series with five or more mapped): none on 96; up to 5% on 26; 5 to 10% on 19; 10 to 20%
  on 16; 20 to 35% on 7; 35 to 50% on 7; over half on 8 (Sket Dance 81%, Miss Kobayashi's Dragon Maid 81%, Hayate
  the Combat Butler 74%, Space Adventure Cobra 58%, Gintama 54%, Heaven's Lost Property 54%, Detective School Q
  53%, Cells at Work 53%). Food Wars 13%, Reborn 17%, Naruto Shippuden 11%, My Hero Academia 4%, One Piece 0%.
  After Sket Dance 21 (chapter 39) the furthest chapter reached is 66 and 22 chapters below it are unread
- **13. The count of 777 was too high.** 248 of those were rows that store an END alone, with no START and no
  list, which say nothing of where the episode began. Counted without them: 538 jumps; 229 with an unmapped
  canon or mixed episode between the two (Bleach 27 ends on 89, 28 to 31 hold nothing, 32 starts at 98); 309
  with none between (100 leave one chapter, 122 two to five, 87 six or more), of which a later episode fills
  121. The Apothecary Diaries 25 "40-41", 26 "43", 27 "44-45": 42 is never adapted. The 100 Girlfriends 18
  "35-36", 19 "38-39" (37, adapted in 24), 22 "45-46" (44, never), 23 "48-49" (47, never), 24 "50, 37"

**Put to me** (recommendations, the session's):

- **7.** Three reasons, each with its own empty state: filler, both cells blank; canon or mixed not mapped, a
  dash in both; canon or mixed with no chapter number, blank with the note saying what it adapts. That last one
  changes `A44`'s sentence on carrying the position forward
- **8.** My rule stands (a chapter no mapped episode shows counts as not adapted) except on those 41 rows, where
  an unmapped episode sits exactly where the answer would be: no number, "Ep 40-50 not mapped yet", and those
  123 episodes mapped first
- **9.** Three ideas: A, every row keeps its number and a long list of unread chapters becomes a count; B, a
  series where over half the episodes go back shows "Out of order" and no number on its rows; C, on such a series
  the number becomes the furthest chapter reached. The session recommends B
- **13.** An episode that starts past unread chapters skips them, as one that jumps inside does (The Apothecary
  Diaries 26: "Continue at 42 · Skips ch 42, not adapted in later ep"); with an unmapped episode between, no
  skip is claimed

**Resume.** My answers to 7, 8, 9 and 13. Then the amendment and the prototype.

### The continue point, said once, and by the data we hold (2026-12-13, my seventh note)

**My words.** On a partial: "if something is partially adapted we dont have to identify where it continues, user
wiill be able to infer that as they look at episode list right? so i htink if something is partially adapted we
just indicate that In general, I think that'll be a cleaner approach." On the empty states: "when filler adapts
nothing, let's don't leave it blank. Let's do an M dash, and same with the continue app. I think that'll be
better for our null states. And I think it's okay if we also have an M dash for not mapped yet. Like, I don't
think we need 2 different things. Let's just keep it consistent, and users will be able to infer that if there's
a dash, it's not mapped yet. Same with the canon or mixed condition, where there's no chapter number, but we have
a note." On 8: "I think for Kenichi, like, we still go based on what our data has, because as soon as we get the
data that fills in the episodes 40 to 50 and we can map it, then the value will shift ... I don't want to make
these one-off rules that are just for very niche one-off circumstances ... We just follow our rules and note how
we should note it, and then as we get more complete data, you know, our rules will help the shape update, and
then it'll display what we now know ... we can prioritize getting data for these series so we can more
effectively, like, close the gaps too, just like we are for Paranoia Agent ... when we have incomplete data that
we need, you know, we should try to bump it up in the priority if we can". On 13, The 100 Girlfriends: "episode
19 is right ... for 20 and 21, we don't need to include the note that chapter 37 is not adapted because the
previous episode already does that ... for episode 22, I think the continue at 44 where we say skip chapter 44
not adapted in later episode. That's good. And then here we don't need the chapter 37 is not adapted. We don't
need that note because we already specified it when it happened. So we don't need to keep carrying that
forward." And asked: whether this challenges the Food Wars rows; whether the logic works on the other series
(Bleach); an example of the canon row with no chapter number; 9's three ideas as tables; 13 in the table's form.

**Ruled by this note.**

- **A partial says only that it is one:** "Ch 46 partially adapted", with no "continues in ep 20"
- **Every empty cell is an em dash**, in "Ch adapted" and in "Continue at": a filler, a canon or mixed episode not
  mapped, and a canon or mixed episode whose source has no chapter number (its note still says what it adapts)
- **8: the point is what the data we hold gives**, with no special case for a point that lands behind unmapped
  episodes (Kenichi 55 reads 110, Naruto Shippuden 120 reads 245, 41 rows in all); the number moves by itself
  when those episodes are mapped. This replaces my earlier yes to "Look again" (no number shown). The series
  whose missing data stands behind a point are mapped first (`docs/PLAN.md` RM74)
- **13: an episode that starts past unread chapters skips them** (The 100 Girlfriends 19 reads 37, 22 reads 44,
  23 reads 47), and **a skip is said once, on the row where it happens**, never carried to the rows after it

**What the session read** (`page5/scripts/render-rows.ts`, a sketch that draws a stretch by the rules as ruled;
the pieces are worded by hand):

- **Said once changes two Food Wars lines I had agreed.** 16 loses "Ch 35-39 not adapted until ep 17-18" (the
  same line as The 100 Girlfriends 20 and 21); "Ch 40-44 adapted in ep 15, 16" stood on 17 and 18 and would
  stand on 18 alone, the row whose point steps over those chapters (39, then 45)
- **The canon row with no chapter number: One Piece 453 to 456**, mixed, ruled position-less (`A44`, the cover-page
  side story); 452 holds 549 and points at 550. `A44` carries 550 forward on the four rows; my ruling shows a
  dash. Nothing is stored on those rows that a note could say: the reason is in the ruling map. 37 episodes are
  ruled this way and 78 more hold no chapters and carry a note
- **Today the app fills an unmapped canon episode with an estimate.** `src/lib/mapping.ts` works out a first
  chapter between the mapped episodes on either side (my ruling of 2026-08-23), and the row's code carries no
  mark that says it is an estimate. 1,881 canon or mixed episodes with nothing stored sit between two mapped
  episodes, 623 before the first or after the last. A dash on "not mapped" replaces that estimate
- **322 rows store an END alone**, with no START and no list (104 series: Naruto Shippuden 18, The Seven Deadly
  Sins 15, Bleach 15, Hunter x Hunter 14, Food Wars 12; 247 hand-set). The app already works out their first
  chapter (the END before, plus one); the coverage index does not, so Food Wars 18 (END 39) finishes 39 alone
  and a note worded chapter by chapter would say 38 is never adapted. The notes need the app's own working
- **Bleach is mapped thinly:** of episodes 20 to 34, three hold a position (20 ends on 70, 27 on 89, 32 holds
  98), each an END alone or a single chapter; eleven canon episodes between them hold nothing. By the data
  alone 32 would read "Skips ch 90-97, not adapted in later ep". 229 jumps have an unmapped episode between
- **A skip that is part filled takes two lines:** Kenichi 52 (158 to 166) starts past 146 to 157; 53 adapts 146
  and 148 to 150, and nothing adapts 147 or 151 to 157
- **A word in an arc's name reads as a scrap.** Kenichi 55's list is "106-109 (Apachai Flashback arc ...)"; the
  pipeline's word list has "flashback", so 107 and 108 count as scenes and stay unread (`coverage.ts` `SCRAP`)
- **Gintama 25** stores chapter 100 while the furthest chapter reached is 40: idea A's skip note would name 59
  chapters

**Put to me** (recommendations, the session's):

1. The two Food Wars lines above: said once, with the "adapted in" line on the row whose point steps over
2. A dash on an unmapped canon episode against today's estimate: keep the estimate, marked as one, and no point
3. A skip across unmapped episodes (Bleach 32): claim none, since a dash row says we do not know what it adapts
4. 9, as three tables on Sket Dance 17 to 25: A, B or C; the session recommends B
5. My go for RM74's first wave: Naruto Shippuden 1 to 27, 29 to 31 and 75 to 79, and Kenichi 40 to 50

**Resume.** My answers to the five. Then the amendment and the prototype.

### The continue point, the number flows forward and the note says what was passed (2026-12-13, my eighth note)

**My words.** On One Piece 432: "if the majority of it is adapted in 432, then yeah, we don't need the note." On
453 to 456: "a side story in mixed is a little bit misleading, because if there's no actual canon, shouldn't it be
filler? Unless the mixed represents the side story is canon, then, you know, in our notes we need to have
something that indicates that." On an unmapped canon episode: "if we know it's a canon episode, then that means
that we need to get data that lets us understand what makes it canon. Then it won't be empty anymore, right? ...
it shouldn't be a problem if we have a dash, because we know that we just need to do the data and it'll be fine.
The problem is if we have all the data and then we're still coming up with a dash for the canon episode. We need
to figure out how to resolve that. And the dash might be okay, but our notes need to indicate why." On Kenichi
38: "Wouldn't it be the previous episode, like episode 37, where they continue at 100?" On 56: "I'm wondering if
like the continue point should be 178, and then we let them know that 173, 174 were skipped and not adapted, so
that they can read that if they want, but like the continue point wouldn't necessarily be 173." On The 100
Girlfriends: "when we say continue at, it's like if they want to continue on in the story, they wouldn't
necessarily think to go back to 37. It's just, if they want to catch up on the skipped content, then we need to
be able to let them know that that's possible. But maybe the continue at is still 40 because that's what
naturally flows." On Food Wars: "the food wars table is looking good". On Naruto Shippuden: "based on our rules,
that makes sense ... just to keep our rules consistent". On 9: "I like the recommendation B ... having notes like
if something's only partially adapted or the last episode, you know, that'll still carry over." On Gintama: "if
our data set is incomplete ... then if we get more data to fill it in, then we would have to make sure it updates
to have our rules".

**Ruled by this note.**

- **Food Wars 15 to 19 as redrawn:** a skip said once on 15; no note on 16's skip or on 17; "Ch 40-44 adapted in
  ep 15, 16" on 18, the row whose point steps over them; "Ch 46 partially adapted" on 19
- **9: B.** A series out of order shows "Out of order" and no point on its rows; a partial and the last episode's
  line still show
- **8: the Naruto Shippuden rows stand as drawn** (119 reads 242, 120 reads 245), and the episodes behind such a
  point are a priority (RM74)
- **13, turned:** the point does not go back for chapters skipped before the episode starts; the row before
  already points at them (Kenichi 37 reads 100), and the skipping row says so in its note and keeps the point
  that flows (38 reads 103, 56 reads 178; The 100 Girlfriends 19 reads 40, 22 reads 47, 23 reads 50)
- **A dash on a canon episode is fine where the data is still to come; a canon episode that will never hold
  chapters needs a note that says why**

**What the session read.**

- **Correction.** The section above says nothing is stored on One Piece 453 to 456 that a note could say. Wrong:
  the session had read the file that holds four kinds of note. All four rows carry the stored `side_story`, my
  agreed label "Side story" ("Outside the main line: skipping it loses nothing"). They are mixed because the
  cover-page story is the author's own, animated beside original scenes
- **The counts for an episode with no chapters, read again with every kind of note** (216 mapped series): filler
  2,392; canon or mixed not mapped 2,226 on 129 series (Detective Conan 493, Bleach 110, Naruto 70); canon or
  mixed ruled position-less 37; canon or mixed with a note that says what it adapts 241 (Accepted 111, a part or
  a scene 86, Side story 51, Loosely follows 20, Same story, other series 9, Another work 2, Recap 1). Of the 42
  rows in the position-less map, 33 carry such a note and 9 carry none: Akame ga Kill 20 and 21, Emma 2, Sailor
  Moon 74, X 9, 10, 16, 17 and 18
- **The number rule this leaves is today's `C2`, unchanged:** the point goes back only for a skip inside the
  episode (Food Wars 15 reads 35, One Piece 425 reads 529), where no earlier row points at the chapters. The
  fully forward rule would move those two to 42 and 530, and 345 stored points of kind `hole` with them
- **One Piece 432** lists 530 and 531 and finishes 530: no note. "Partially adapted" is on each episode that
  shows a chapter before the one that finishes it; how much of a chapter an episode shows is not stored
- **Gintama is mapped whole** (345 of its 346 canon and mixed episodes) and 54% of them go back: out of order on
  full data. The flag is worked out from the rows each time, so a series that fills in is read again
- **"Out of order" is already stored on Kenichi 52, 53 and 55** and on Food Wars 15, 17 and 18 (`rearranged`);
  Naruto Shippuden 119 and 120 carry "Moved scene" (`graft`). 793 rows start below the furthest chapter reached
  and 475 of them carry the label
- **A limit of these sketches:** the session's copy of the notes names chapters for four kinds only; the
  chapters of a Shortened or a Recap note are not in it, so a row with one may walk differently in the pipeline

**Put to me** (recommendations, the session's):

1. A skip inside the episode: the point stays on the first skipped chapter (35, 529), today's rule; or flows
   forward too (42, 530). The session recommends it stays
2. A read-back: my dash on a canon episode not mapped replaces today's estimated chapter on those rows
3. A skip across unmapped episodes (Bleach 32): no skip is claimed
4. Worth adding: the stored "Out of order" shown on a row that goes back (Kenichi 55)
5. My go for RM74's first wave

**The session's own:** the nine position-less rows with no note are listed for a note through the data cycle; a
census class for a canon or mixed episode ruled position-less with no note that says why.

**Resume.** My answers to the five. Then the amendment and the prototype.

### The continue point, forward everywhere, and the page that draws it (2026-12-13, my ninth note)

**My words.** "I think we do need to also update when a skip happens inside an episode, that in the note we call
it out, but the continue at is still the forward rule. Because if the anime series is covering canon and episode
arcs that are after the skips and a user wants to continue, the user needs to be able to make that decision. So
we can make them aware of the skips, but then they would look at the episode list and decide if it's worth going
back or not ... I think this just keeps our logic the most consistent and cohesive across all series, because
we're helping keep the chronological and canonical flow of whatever the anime episode is showing. But then we're
also giving context to the user of what the episode skipped and whether they will cover it later or not." On the
side story: "that makes sense. And the user will know that, if they want more info, they'll have to search to
understand more context." On Gintama: "we can rule however it is now to be the most consistent, but let's also
add a note in a roadmap that we want to do a full pass on that later ... for now, just do whatever you think is
best, and then we can flag it as having a review later". On the label on a row: "we don't want to put out of
order on a row that goes back, because I think it's just kind of extra noise ... if a series is completely out of
order, having some kind of tag that indicates that rather than putting on every row, I think that will be more
useful." And, sent while the session worked: "if the last episode covered was like 145 and it was, you know,
partially adapted and there were some skips ... we don't increase the n+1 count because the most recent is just
partial, so the continue would be the same 145."

**Ruled by this note.**

- **The point flows forward on every row.** A skip inside an episode is a note, as a skip before it is; the point
  never goes back for either. Food Wars 15 reads 42 (it read 35), One Piece 425 reads 530 (it read 529), Kenichi
  53 reads 151 and 54 reads 173. This replaces my answer to point 1 and `C2`'s first candidate, of 2026-09-07
- **A last chapter partly adapted holds the point** on that chapter, skips or no skips (Kenichi 51 reads 145)
- **"Out of order" is a tag on the series**, never a note on a row
- **Gintama is ruled as it comes out** (out of order, no point on its rows), with a full pass later: RM75

**The rule change this makes, for my yes** (the ledger's records are edited on my yes, never before):

| Rule | Today | After |
|---|---|---|
| `C2`, the point | The first chapter not finished so far: a chapter this episode jumped over, else its last chapter while open, else the next one, stepping past chapters already adapted | Its last chapter while that is partly adapted, else the next chapter no episode so far has adapted. A jumped chapter never moves it |
| `C2` and `C5`, a skip | Inside an episode it is the point; before an episode it is nothing | A note on the row that skipped it, said once: "Skips ch N, not adapted until ep M" or "not adapted in later ep"; and on the series' list of chapters not adapted |
| `C3`, "already seen here, skip on arrival" | Required where the point sits below chapters the episode lists | Retired: the point never sits below them |
| `C6`, the stored kinds | `hole`, `open`, `walk`, `post_series` | `open`, `walk`, `post_series`; 345 stored points of kind `hole` are worked out again, and I see the dry run first |
| The generated note | Three parts, the next episode's opening among them | Only what the row's columns cannot show: a skip, "Ch N partially adapted", "Ch A-B adapted in ep X, Y" where the point steps over them, the pieces, the last episode's line |
| `A44`, a row with no chapter number | The display carries the previous point forward | An em dash, and a note that says what it adapts |
| An episode with no chapters | A filler shows a dash; a canon episode not mapped shows an estimated chapter | An em dash in both columns for every one |
| A row that stores its last chapter alone | The app works out its first chapter; the coverage index does not | Both use the one working |
| New | | A series where over half the mapped episodes go back is tagged "Out of order" and shows no point on its rows; worked out from the rows each time |

**The page** (`page6/`, https://claude.ai/artifact/BjmHv8Nerbi81ZyDx86JNr). Ten series drawn episode by
episode by these rulings: Food Wars, One Piece, Kenichi, The 100 Girlfriends, The Promised Neverland, Naruto
Shippuden, Bleach, The Apothecary Diaries, Sket Dance, Gintama. Three switches for what is still to judge: a
skip claimed across episodes not mapped, a skip carried on the rows until it is adapted, the points on an
out-of-order series.

- **Round 1** (2026-12-13). Built by `page6/scripts/build.ts` from the pulled copy, on the pipeline's own index;
  the build refuses to write the page unless 17 rows I ruled on by hand come out as ruled, and it caught one
  (Food Wars 16 drew the tail of 41 in its column). The page kit put in and checked (0 failing). The probe reads
  14 ruled rows off the drawn table and presses each switch: `PROBE ok`. Rendered at 1280 and 390 px in light
  and dark: 0 errors, no sideways overflow of the page; at 390 the table scrolls sideways inside its box. The
  published file's hash equals the built file's (`ca54a7fe`)
- **Not judged by the session:** how the rows read to my eye; the pieces are worded by a simple reading of the
  stored list ("tail" reads as "End of ch", any other piece as "Scene from ch")
- **The Promised Neverland is the hard case for the forward rule:** 16 lists 73 and 104 to 109 and reads 110
  with "Skips ch 51-72, 74-103, not adapted in later ep"; its last episode reads 179 of 181 while 95 chapters
  were never adapted

**Put to me.** My yes to the rule change above; a skip across episodes not mapped (the first switch; the session
recommends claiming none); worth adding, the count of chapters never adapted on the last episode's line; my go
for RM74's first wave.

**Resume.** My yes on the rule change and what I see on the page. Then the ledger records, the dry run of the
345 points, and the other calls (W2 to W15, W19).

### The continue point, how a note is worded and ordered (2026-12-13, my tenth note)

**My words.** "Ch 40-44 adapted in ep 15, 16 would becme Ch 40-44 previously adapted in ep 15, 16 -- i think its a
clearer signal to our users that if they want to see where those chapters went or are wondering why we are
recommending a further read ahead that they can understand previously it was adapted". On the order: "should we
work on the order being Scenes from ch 40, 50 · End of ch 44 · Ch 46 partially adapted -- the reason being is
that chronologically the flow is cohesive, so basically if something in the note happens first we have the order
first". On Kenichi 52: "as a user when reading it would be much easier to read it as Skips ch 146-157 · ch 146,
148-150 not adapted until ep 53 · ch 147, 151-157, not adapted in later ep". On 53: "even if we already specified
it, when an episode that has a range where that same skip is happening, we should make sure to still call out the
skip and even if we reeapt it, it will keep the logic cohesive". On a chapter jumped that an earlier episode
adapted: "one piece ep 510 would have a note that says Ch 592 skipped, previously adapted in ep 508, 509 ... if
the ch aaptated was 34, 38, 39 then the note would read, Skips ch 35-37, previously adapted in ep 17 · Ch 40-44
previously adapted in ep 15, 16". On the order of a skip's parts: "the order would be to say the eps skipped
first so its readable and easy, then to clarify which eps were previously adapted first, any eps that will be
adapted as second, then last would be any that are not adapted in any ep". On a franchise: "if an episode in
naruto ship has source from original naruto, we would want to be able to identify and call this out so its clear
... if this needs to be a later pass thats okay too just want to call it out now". And: "for one piece there are
some eps like 900 which say canon but no ch and no notes, is that cause our data is incomplete?"

**Ruled by this note.**

- **"Previously adapted"** is the word for chapters an earlier episode adapted: "Ch 40-44 previously adapted in
  ep 15, 16"
- **A row's notes run in the order of the chapters they name**; the last episode's line comes last
- **Every chapter an episode jumps is a skip, and each has one of three outcomes, named in this order:**
  previously adapted (in ep N), adapted later (not adapted until ep N), never (not adapted in later ep). One
  outcome is one phrase ("Skips ch 592, previously adapted in ep 508, 509"); more than one names every skipped
  chapter first, then each outcome ("Skips ch 146-157 · ch 146, 148-150 not adapted until ep 53 · ch 147, 151-157
  not adapted in later ep")
- **An episode names its own skips every time**, also where an earlier episode named the chapter (Kenichi 53
  says 147 again). "Said once" stands for the rows that do not skip it themselves: they never carry it
- **Chapters past an episode's last one that the point steps over are not a skip:** "Ch 40-44 previously adapted
  in ep 15, 16", with no "Skips"

**What the session read.**

- **There is no fourth outcome.** A skipped chapter was shown before, is shown later, or is never shown; the only
  other state is a jump across episodes not mapped, where nothing is known (still put to me)
- **The rows I named, drawn by the rule:** One Piece 510 "591, 593", 594, "Skips ch 592, previously adapted in ep
  508, 509"; Naruto Shippuden 73 "314, 318", 318, "Skips ch 315-317, previously adapted in ep 55, 56 · Ch 318
  partially adapted"; 128 "369, 372, 373, 376, 382", 383, "Skips ch 370, 371, 374, 375, 377-381 · ch 381
  previously adapted in ep 127 · ch 370, 371, 374, 375, 377-380 not adapted until ep 130-132, 134"; The 100
  Girlfriends 33 "77, 81", 82, "Skips ch 78-80 · ch 79 not adapted until ep 35 · ch 78, 80 not adapted in later
  ep"; Kenichi 59 "193-195", 196, "Skips ch 181-192 · ch 181-188 not adapted until ep 60, 61 · ch 189-192 not
  adapted in later ep"
- **One Piece 900 is not mapped.** 27 of One Piece's canon and mixed episodes hold no chapters: the four of the
  side story, and 23 with nothing stored (46, 47, 49, 68, 69, 101, 174, 265, 430, 616, 648, 657, 675, 702, 711,
  714, 715, 745, 865, 871, 900, 1045, 1109). The type comes from the filler list and the chapters from a chart
  that has no line for them. 899 holds "913, 915" and 901 "914-915"
- **The franchise today:** Naruto, Naruto Shippuden and Boruto are one franchise in the rulings
  (`lib/rulings/franchises.ts`). Naruto and Shippuden share one manga, split at chapter 245, so a Shippuden
  episode on a chapter below 245 can be told from the numbers (119 and 120 hold 239 to 244); for a different
  manga of the same story my agreed label is "Same story, other series". No row says today that its chapters
  belong to another series' part of the story
- **The 100 Girlfriends holds chapters for episodes 34 to 36, which have no episode row**

**The page, round 2** (2026-12-13, the same URL). My note; the cause: the first round worded a skip with two
outcomes only, dropped a skip an earlier row had named, and kept the notes in the order the build made them. The
change: three outcomes, an episode's own skips every time, notes ordered by chapter, "previously adapted", and a
fourth switch that joins a skip and its outcomes with a colon and semicolons (the session's suggestion). The
build's ruled rows are 20 and all come out as ruled; the probe reads 18 rows off the drawn table and presses
each switch: `PROBE ok`; rendered at 1280 and 390 px in both themes with 0 errors; the published file's hash
equals the built file's (`5b54c85a`).

**Put to me.** The colon form (the fourth switch); One Piece's 23 added to RM74's first wave; and, still open
from before: my yes to the rule change, a skip across episodes not mapped, the count on the last episode's line.

**Resume.** My answers. Then the ledger records, the dry run of the stored points, the other calls.

### The continue point, a skip is every gap in the cell (2026-12-13, my eleventh note)

**My words.** "question for the 100 girlfriends 35 -- it looks like our rule didnt trigger correctly, we have ch
adapted 79, 134, so wuold the skip be 80-133 insstead of 84-133?" On the colon: "yes that binds and makes it much
more readable so we dont have to repeat ch either, really nice suggestion lets go with it". On the count on the
last episode's line: "yes worth adding". And: "let me know if all is good and if it is if we should proceed and
how or any suggesitons or changes or gaps we need to get before moving onto the next".

**Ruled by this note.**

- **A skip is every chapter missing between two chapters of the "Ch adapted" cell**, as the reader sees it, and
  every chapter between the furthest reached and the cell's first. The 100 Girlfriends 35 reads "Skips ch 80-133:
  81-83 previously adapted in ep 33, 34; 85 not adapted until ep 36; 80, 84, 86-133 not adapted in later ep"
- **A skip with more than one outcome takes a colon, and a semicolon between its outcomes**, with "ch" said once
- **The last episode's line counts the chapters no episode adapted:** "Last episode · manga runs to ch 181 · 95
  chapters not adapted"

**The cause of 35.** Round 2 counted an episode's skips from its stored START, as the pipeline does: a chapter
more than five below the START (79, under a START of 134) was read as a chapter the episode went back for, never
where a jump begins, so 80 to 83 were left out.

**What the new rule costs.** An episode that goes back for one old chapter now explains everything between: 19
rows on the eight in-order series of the page (of 1,517 mapped). The longest: One Piece 320 ("358, 435") names
76 chapters as previously adapted across about 60 episodes; The 100 Girlfriends 36 ("56, 85, 135") names 78
chapters. A jump of more than 100 chapters inside a cell is read as another numbering and is no skip (One Piece
504 holds "1, 589").

**"Manga fully adapted" is said only where no chapter was left out**; a series that ends past its manga's last
chapter and skipped some reads "Last episode · manga runs to ch N · K chapters not adapted" (the session's own
reading of my two rulings together).

**The page, round 3** (2026-12-13, the same URL). The three rulings above; the colon switch is gone. The build
checks 21 ruled rows (35 among them, chapter by chapter); the probe reads 19 off the drawn table: `PROBE ok`;
rendered at both widths in both themes, 0 errors; the published file's hash equals the built file's
(`8a8d3093`).

**How it goes on, put to me as a plan** (depth: standard):

1. My two answers still open: a skip across episodes not mapped (the session recommends claiming none), and my
   go for RM74's first wave
2. The rules built on the branch `rm58-wave4b`, beside stage 1: the ledger's records (`C2`, `C3`, `C5`, `C6`,
   `A44`), the forward walk and a skip's outcomes in `lib/coverage.ts` as facts the screen words, the 21 ruled
   rows as its tests, a census class for a position-less row with no note and one for the episodes behind a
   point. Nothing stored changes
3. A dry run of every stored point that would change (the 345 of kind `hole`, and hand-set ones such as Naruto
   Shippuden 120), before and after, for my eye
4. On my word: the branch lands (merge, every bundle rebuilt, the five functions deployed, read back)
5. The episode table is a new screen: its design is a step of its own, with a mock
6. The other calls, W2 to W15 and W19; W1, W16, W17 and W18 close from these rulings

**Gaps the session names:** the words that make a piece ("tail", "fragment", "flashback panels") need a ruled
list before the pipeline words them; the sketch's copy lacks the chapters of Shortened and Recap notes; my dash
on an episode not mapped was taken as replacing today's estimate and is drawn so.

**Resume.** My go on the plan and its two answers.

### The continue point, a flashback in the cell, and a jump across episodes not mapped (2026-12-13, my twelfth note)

**My words.** On the cost of the cell rule: "that is okay and actually logical and makes sense even if it adds some
more info i think this will be the most consistent logic for our users". On a jump of more than 100 chapters: "a
jump more than 100 chapters wont be a skip -- we still want to make sure that for Ch adapted we include both --
but also dont we have rules on flashbacks too, and when to make sure to include? i gues in one piece if it does
include significant stuff from Ch 1 that is not a flashback and not already covered, we would include it as Ch
adapated and since its over 100 chapters no skip -- but if Ch1 is purely flashback and already material seen,
then by our rules does that mean we do not include it as Ch 1 adapted because its a flashback we already saw? if
its new material we want to make sure its included". On "Manga fully adapted" only where nothing was left out:
"yes that makes sense to me". On Bleach 32: "in the case where we do not have the data fully mapped, then i guess
it makes sense to not claim a skip -- but when we have it mapped, if ch 89 was the last canon adapted, then
whatever is the next canon if there is a skip we'd include it -- but ya when not mapped i think that makes the
most sense for now, and we'd definitely on the back end want to tag it to make sure we get data mapped for the
series to rule on it".

**Ruled by this note.**

- **The cell rule stands with its cost** (an episode that goes back for an old chapter explains all between)
- **A jump of more than 100 chapters inside a cell is no skip**, and both chapters stay in the cell
- **"Manga fully adapted" only where no chapter was left out**
- **No skip is claimed across episodes not mapped;** once they are mapped the skip is claimed as anywhere. Such a
  jump is tagged so the series is mapped (RM74's second group, 226 stretches)
- **A flashback, as my rules already have it:** material already seen, shown again, is a piece in the note and
  never in "Ch adapted"; material shown for the first time is adapted, wherever the anime places it

**What the session read** (`page6/scripts/far-back.ts`, a rough count on the pipeline's index):

- **One Piece 504 stores "1, 589" bare**, with no note of any kind. Chapter 1 was first adapted in episode 4
  ("1, 8"). Nothing stored says whether 504 shows it again or shows a part of it for the first time, so the
  pipeline reads it as adapted
- **86 rows hold, as adapted, a chapter more than five below their START.** 75 such chapters no earlier episode
  had adapted (first shown there: The 100 Girlfriends 35's 79). 46 an earlier episode had already adapted, a
  second showing; 11 of the 46 sit on an episode noted Out of order, Moved scene or Recap, and 35 have nothing
  that says why (One Piece 9, Blue Exorcist 4, Inuyasha 4, The Seven Deadly Sins 3, Hell's Paradise 3, Hunter x
  Hunter 3, Beastars 3)

**Put to me.** A census class for a second showing with nothing that says why, each ruled through the data
cycle as a piece (out of the cell) or a first showing (it stays); One Piece's nine go with its 23 in RM74's first
wave. My go on the plan, and on that wave.

**Resume.** My go.

### The continue rules: my go, and what is running (2026-12-13, my thirteenth note)

**My words.** "yes go on the plan great reocmmendations and ready to go! everything we can run in parallel lets
run and go thanks". "if you can leverage swarms or many agents without complicating taks or processes or errors
then can go for it, otherwise everything you planned is good and ready to act as you recommend -- as you go
through and we need to calrify or better strategies are found lets make sure we consider and work through". And,
for the roadmap: "in terms of all the data we have and different notes and labels, yes we will need to evaluate
if they are still valid or will benefit from a nother research and validation round -- there are many sites that
or forums that try to explain proper watch orders, or now with our new rules that we know what we are looking for
when we research so we may need to restructure quite a bit to make sure out data is the most optimal and best
architectured and structured that it can be so we can get to an automated system where our rules apply with
extreme accuracy and precesison as we gather more data" (`docs/PLAN.md` RM77).

**Running, side by side** (started 2026-12-13, sean-m1):

- **The rules build**, one builder in its own worktree, on a new branch `rm58-continue` cut from `rm58-wave4b`
  (`098e8200`) with `main` merged in: the forward point and a skip's outcomes in `lib/coverage.ts`, the ruled
  rows as its tests, the ledger's records (`C2`, `C3`, `C5`, `C6`, `A44`), the healer and the audits after it,
  four listings (a position-less row with no note, a point behind episodes not mapped, a jump across episodes
  not mapped, a second showing with nothing that says why). Three commits, each after the gate. It writes
  nothing to the database and pushes nothing
- **RM74's first mapping wave**, research batch 25 (`scripts/ingest/research/batch25/`, its protocol pinned:
  no continue points are asked, and a chapter a row only touches takes a qualifier that says what kind of touch).
  Seven research agents, one ask each: Naruto Shippuden 1 to 16; 17 to 27 and 29 to 31; 75 to 79; Kenichi 40 to
  50; One Piece's nine early rows with nothing stored; its fourteen later ones; and the far-earlier chapter of
  ten One Piece rows (18, 19, 91, 176, 256, 320, 325, 504, 642, 654). Verdicts land in `batch25/out/`; the
  contexts were generated from the live data, read only

**Then, in order:** the builder's diff read by the session; the dry run of every stored point that would change,
for my eye; the wave's verdicts validated, scanned, checked by a second model where they carry weight, and put to
me with their baseline tables; nothing stored before my ruling and its dry run.

**Resume.** If a session picks this up cold: `git branch -a` for `rm58-continue` (the builder's worktree is under
`.claude/worktrees/`), and `ls scripts/ingest/research/batch25/out/` against the seven files the protocol names.

### The continue rules, built, and the dry run of the stored points (2026-12-13)

**The build** (branch `rm58-continue`, pushed, `7a7c74bd`; not on `main`; three commits, each after the full
gate): `db520ead` the forward point and a row's facts (`lib/coverage.ts#rowFacts`: the cell, each skip with its
outcome, the chapters stepped over, the partial), the note in my wording, the ledger's records `C2`, `C3`
(superseded), `C5`, `C6`, `A44`; `237a013d` the healer and the audits after it; `7a7c74bd` four listings
(`positionless_unexplained`, `continue_behind_unmapped`, `jump_across_unmapped`, `second_showing_unexplained`).
The builder's 18 ruled rows come out as ruled, value and note, in unit tests and on the pulled copy; it broke the
code in eight places and each break failed a test. The session read `rowFacts` and the walk against my rulings:
as ruled.

**Decided by the session, mine to reverse:** a row whose point is its last chapter plus one but that skipped
chapters is stored with kind `walk`, so its note has a home (318 rows); the label of a point is worked out from
its numbers either way (W1). **Left for the labels:** the stored word `hole` ("Skipped chapter") has no rows after
this. **Not built:** the last episode's line and the pieces' wording (the screen's). **A slip:** `db520ead`'s
message says its tests are page6's 21 rows; they are the brief's 18.

**The dry run** (the healer's `--dry-run` on the live data, read only, 2026-12-13; the whole output:
`docs/restructure/2026-12-12-rm58/dryrun-continue-2026-12-13.txt`, the stored value first on every line). 314
series, 9,367 rows walked, nothing written:

| What would change | Rows |
|---|---|
| The point moves forward off a skipped chapter (stored `hole`; 224 become `walk`, 53 `open`) | 277 |
| The point moves and nothing is left to store (the row's last chapter is itself a scene; Sket Dance 11, Hayate 3) | 24 |
| A last episode's point moves (The Promised Neverland 23: 177 → 179) | 5 |
| The same point, the note rewritten in my wording | 2,385 |
| A note stored for the first time, the point unchanged (the row skipped chapters) | 318 |
| Hand-set points the walk disagrees with: listed, never touched | 73 |

The median move is 4 chapters; the largest are Kingdom 16 (49 → 101), Inuyasha 171 (392 → 437) and The Promised
Neverland 16 (74 → 110). Most moves sit on Sket Dance (18), Beastars (17), The Seven Deadly Sins (14) and Komi
Can't Communicate (13). Food Wars 15: 35 → 42, "Skips ch 35-39, not adapted until ep 17, 18". One Piece 425: 529
→ 530. Kenichi 53: 147 → 151; 54: 168 → 173.

**A row whose last chapter is marked a moved scene has no cell beyond its first chapters** (Sket Dance 19 holds
"46, 64" and 64 carries a Moved scene note): its skip is not claimed and its point is 65. 24 rows, 15 of them on
the out-of-order series, which show no point.

**RM74's first wave landed, 7 of 7** (`scripts/ingest/research/batch25/WAVE1-RECOVERY.md`): 65 new anchors, four
position-less rows, and repairs on stored neighbours. Two findings touch my examples: One Piece's chapter 529 is
adapted, in episode 430, and 425's stored "528, 530" is the error; episode 899's "913, 915" is the error and 900
adapts 914. Five verifiers on a second model are out. Nothing is applied.

**Resume.** My word on the dry run; then the landing (merge `rm58-continue`, every bundle rebuilt, the five
functions deployed, read back, the healer run). The verifiers' reports, then my rulings on the wave with their
tables.

### Landed: stage 1 and the continue rules (2026-12-14, on my go)

**My words.** "yes for the dry run to go to land it -- whatever we need to do to get our data in the best shape
possible". On the 24 rows whose last chapter is a moved scene: "for these series lets make sure to evaluate in a
later pass, we apply whatever our bset rules are now, then i can evaluate each series at a later pass" (RM75). On
the scans: "anywhere where our scans could benefit from another label or way to store alues in the backend or
restructured logics or whateer else we should ocnsider if it can improve" (RM77). On scope: "all data we had
before we started these passes, need to be reconsidered ... everything im implying is for all data we have and all
rulings made" (RM77). On sources: "it may be good to do a throughough re evaaluation of our sources" and
"anythign that refuses or blocks ... you work with me manually to see if there is any way we can get access"
(RM73).

**What the merge carried** (read from the comparison with `main`, T87): 36 files; the labels registry (stage 1,
`scripts/ingest/lib/labels/`, `docs/labels.md`), the continue rules (`lib/coverage.ts`, `continues.ts`,
`census-checks.ts`, the healer, the audit), the ledger's records, the research agent's definition and the
apply-batch skill. No migration.

| Step | When (UTC) | Read back |
|---|---|---|
| Census of the live data, before | 07:5x | 114 classes; violations 5 rows in 4 classes |
| Merge of `rm58-continue`, uncommitted; the five bundles rebuilt | 08:0x | system census OK after two one-hop cases were re-pointed at the amended `C2` (`C3` is superseded; they failed on it) |
| The full gate, then the merge commit `c1b3e9ec` | 08:07 | exit 0; browser suite 34 passed, 2 skipped |
| The healer's dry run from the merged `main` | 08:09 | the same lines as the dry run I was shown |
| Deploy of the five functions | 08:14:03 to 08:14:18 | each function's updated time 08:14:18; clear of the 08:10 run |
| One real run (`invoke_edge_refresh('refresh-mu')`) | 08:14:25 | the call answered 200; its `ingest_runs` row: ok, 08:14:26 to 08:15:00, 4 changed |
| Push of `main` | 08:15 | in sync with `origin/main` |
| The continue healer, for real | 08:15 to 08:20 | 2,985 written, 24 cleared, 0 errors; its dry run after: 0 written, 0 cleared |
| Stored rows read from the database | 08:2x | Food Wars 15: 42, "Skips ch 35-39, not adapted until ep 17, 18"; 18: 45, "Ch 40-44 previously adapted in ep 15, 16"; One Piece 425: 530; Kenichi 53: 151; Naruto Shippuden 120: 282, hand-set, untouched |
| Census after | 08:3x | 122 classes |

**Every census count that moved, explained** (P17):

- `continue_offwalk_healer` 1 → 0: the healer wrote Spy x Family 50's point
- `continue_offwalk_curated` 6 → 53: hand-set points the forward rule disagrees with; the healer never touches them. 44 of them still carry the stored kind `hole` and 11 `parity`, all hand-set
- `anchor_on_noncanon_row` 1 → 2: stage 1 widened the class to loosely mapped series; Blood Blockade Battlefront 12 was there before and is seen now
- New with stage 1, on data that stood before: `continue_source_without_kind` 4 (the four rows stage 1's record names), `original_with_source_status` 1 (Outlaw Star), `series_without_source_status` 57, `label_outside_list` 0
- New with the continue rules, listings: `continue_behind_unmapped` 37, `jump_across_unmapped` 216, `positionless_unexplained` 9, `second_showing_unexplained` 41

**Violations that stand, none made by this landing** (10 rows; `ruling_violation` should read 0 by `P18`): Soul Eater
Not 12 (2 rows, a point past the display total); My Dress-Up Darling 13 and Blood Blockade Battlefront 12 (an anchor
on a filler row); the four rows with a source and no kind; Outlaw Star's source status; Detective Conan 1223's
format. Listed with the data repairs.

**Batch 25, wave 1: all five checks back** (`scripts/ingest/research/batch25/verify/`). The anchors hold on every
verdict (within one chapter on Naruto Shippuden). What the checks say must not be applied as written: wordings our
own reader misfiles (the word "flashback" files a first showing as a scene; a "scrap of cloth" in a description
reads as a scrap; page ranges in nested parentheses read as chapters), repairs written in the wrong shape, two
annotations of one kind on one episode (the second overwrites the first), and forks that are mine. Two gaps in
the rules: which words make a piece, and which episode finishes a chapter shown in parts across far-apart
episodes (One Piece chapter 1: episode 4 and episode 504). Usage: research 1.70 million tokens, the five checks
1.70 million, the builder 0.29 million.

**Resume.** My rulings on the wave: the two gaps first, then the forks. Then the corrected verdicts, their dry
run, the apply.

### Batch 25, my rulings on the gaps and the forks (2026-12-14)

**My words.** On gap 1: "if the recommended is to store the episode chapters as rows, and that can really give us a
powerful data structure, yeah, let's definitely do it. And however we need to improve our data structure, whatever
we need to modify, rearrange to make sure that we can scale this ... we'll make it the easiest for our agents, for
our code, for everything to interact and play with each other, and also reference and have a consistent shape."
On gap 2: "I think that makes sense. Is that the most logical and sound? ... a lot of series, like, you know, they
will adapt most of the chapter or really key parts of the chapter, but they don't always do all of it. And so,
you know, sometimes if it still covers all the main points or significance, or, you know, it's never going to be
referenced again, then, you know, it can be considered like, you know, adapted in a way that still moves the story
reliably to the source ... whatever you think is the best strategy here so it's consistent". On the forks: "number
3, yeah, that one's really clear ... Row number 4, yeah, that logic makes really sense ... That would be mixed
... 5 ... if you think that's the safer, better approach, I agree. And yeah, for everything else, the only thing
I don't understand is the Kenichi one. What is meant by air dates, calendar dates, and move both? ... Everything
else I agree with." And asked: whether third-party scan readers could be read safely as a source of manga pages.

**Ruled.**

- **Gap 1: an episode's chapters are stored as rows with a kind**, not as a sentence the code reads (RM78)
- **The forks, as recommended:** One Piece 48 ends at 97 with chapter 98's scene kept as a scene; 101 is mixed
  with chapter 159; 174 ends at 265; 265 ends at 378; 1108 ends at 1076; Naruto Shippuden 13 ends at 258; 20 ends
  at 266; 23 keeps the end of 269, flagged, until the pages are read

**Put to me.**

- **Gap 2, made exact on my note:** a chapter is finished by the first episode that adapts it whole or in
  substance (most of it or its main events, cuts and all; today's "Shortened"); where no one episode does, by the
  last episode that shows a first-time part; a later first-time piece of a chapter already finished is a note and
  never reopens it. One Piece chapter 1 is then finished by episode 4 and episode 504 holds a scene first shown
  there; chapter 530 is finished by 432. This is the ledger's own "FINISHED = substantively adapted" (`C2`, `T28`)
- **Kenichi 11 and 50, explained:** the series aired after midnight. 48 of its 50 rows store the calendar date of
  the airing (a Sunday, 00:55); rows 11 and 50 store the day before, the TV schedule's Saturday. Stored 2006-12-16
  and 2007-09-29; proposed 2006-12-17 and 2007-09-30
- **Scan readers:** the session's advice is against building on them (below)
- An access sitting; the wave cap, 8 to 12; my go on RM78's plan

**What the session read for RM78** (the pulled copy): 9,091 of 9,415 positions store a list, 12,490 entries in
all. 9,598 are a bare chapter or range; 2,510 carry words in parentheses (1,256 name pages, 486 say half, part or
rest, 215 first or opening, 189 hold a scrap word, 167 tail or end, 49 flashback; 46 nest parentheses); 382 are
free prose the reader's pattern does not take. 1,935 lists hold at least one worded entry.

**On scan readers, the session's advice.** A fetch by the session or an agent reads a page's text or an image
file; no browser runs, so a page's ads and scripts never run and nothing is installed. The exception is my own
Chrome, which runs everything: such a site is never opened there. The reasons against are others: the copies are
unlicensed, which sits badly with data I mean to license to companies; their page numbers follow each scan group
(credits pages, split spreads) and do not match the printed volume; and the pages move. The licensed route gives
the same reading: a publisher's reader I sign in to, read beside me through my browser.

**Resume.** My answers: gap 2 as worded, Kenichi's two dates, the access sitting, the cap, the go on RM78.

### Sources: scan readers are in; the finishing rule and Kenichi's dates ruled (2026-12-14)

**My words.** On scan readers: "its okay to cite and source it, its okay if citations eventually disappear, its okay
if companies know where the cites come from and they can evaluate what that means -- the main purpose of the scan
readers would be to help shape and stabilize or data especially if there is no other existing way that is humanly
possible to do so, so much of the data is lost or gate kept or impossible to access, so if a scan site has access
we should utilize it to the best of our abilities ... sometimes having any data at all is what helps support this
even if its not from a verified source, we can use our common sense and logic to read the info and help decide
ourselves how valid something is, so this should definitely not be somethign that is downplayed or overlooked and
should be considered as potentially optimal in whatever situations it could be optimal ... we have to ignore
standard conventions that are widespread and known and get tactical and creative in how we source and build our
data". On publishers: "i have no problem with publisher spends ... often they have very short history of the data
they store". On gap 2: "yes that makes sense -- we can always cite if a first scene is show at a later epsidoe but
need to have smart logic that keeps our data good". And asked: "what if something is partially coverd and the rest
never gets covered, youre saying partially adapted would no longer fit that? do we have another label that does".
On Kenichi: "okay yes move both one convention". On the rows: "yes whatever it takes that is best practice lets do
it for sure, if we need to come up with more labels or better ways to categorize our data as we go through it lets
do that too, if we need to do this for our series or series franchise logic or research or literally anythign".

**Ruled.**

- **Scan readers are a source**, used wherever they are the best or the only way to read a chapter, and cited as
  what they are. This reverses the session's advice of the note before
- **Which episode finishes a chapter:** the first that adapts it whole or in substance; else the last that shows a
  first-time part; a later first-time piece is a note and never reopens it
- **Kenichi 11 and 50** take the calendar date of their airing: 2006-12-16 → 2006-12-17, 2007-09-29 → 2007-09-30
  (applied with the wave, after its dry run)
- **RM78 has my go:** chapters as rows, and more labels or better shapes wherever they help, for series, franchises
  and research too

**How the session works with scan readers** (the lines it keeps, said once): it reads a page's text or an image
file and never runs a site's scripts; a site that turns an automated fetch away is a pause put to me, never
disguised past; a page is read and cited, never kept or republished, so what is stored is the fact and its link;
and such a site is never opened in my own Chrome.

**Put to me.** A partial whose rest is never adapted reads "Ch N partially adapted, rest not adapted in later ep"
(the point stays on that chapter when it is the episode's last); worth adding, "Ch N shortened" on a row; a stored
kind for every source, so each fact says how it was read; the official readers and libraries to look into, with
their cost; the wave cap, 8 to 12.

**Resume.** My answers; then RM78's design note, shown to me before any database change.

### Six answers, and the source dive started (2026-12-14)

**My words.** On the partial's wording: "i think its okay to say partially adapted, the area we need more
clarificaiton is when there are skips or strong reorders -- but partially adapted i think will give most users
enough value -- in our backend data we can make sure we know those values if ch n partially adapted, not adapted
in later ep -- in case we ever want to surface that and btw that is how we would surface it, remove the 'rest' to
match our other language". On "shortened": "for now just showing partially adapted is sufficent enough, so ont he
ui it will look the same, but on backend we'll have classificaiton if its vailable ... the items we are looking
for when trying to evaluate what is shown would be like partial adapted, flashback, one shot/one scene/super
short, full adapted, and anythign else?" On source kinds: "yes for sure, and we need to make sure that if our
strategy calls for going beyond our sources and finding stuff outside we can also categorize it -- i think for our
rsearch pass we should also consider if any forums like MAL or reddit or whatever else could be useful as often
the most hardcore fans are in the forums and raising issues whenever there are discrepancies". On the readers:
"can you do a fresh pass on this to see if these are still valid sources ... come to me with something that is
more current than just emmory ... we do a dive into all potential sources we can utilize". On the cap: "no
conventional caps unless its the caps we've definied by understanding our technical limits on the m1/ryzen and
what we're using or the qulaity limits by if we keep having to redo work or get errors ... if we have to retrace
our steps often it means we need to readjust the formula". On Paranoia Agent's reason: "lets leave it as drafted
and when we surface in the UI I will decide probably how to shorten it or where we place it".

**Ruled.**

- **A row says "Ch N partially adapted" and no more.** What became of the rest is stored; if it is ever shown it
  reads "Ch N partially adapted, not adapted in later ep"
- **"Shortened" is stored, never shown for now.** What a visitor sees about a chapter stays the few words ruled:
  adapted (the cell), partially adapted, a scene, a flashback or recap; the finer kinds are kept in the data for a
  later screen or an API
- **Every fact stores the kind of source it was read on,** forums and other outside finds included
- **No fixed cap on a wave's width:** it is set by what a run meets (the machine, the account, rework and errors),
  widened step by step and written down; `P12`'s "6 to 8" is amended with the next wave, its before and after
  shown to me
- **Paranoia Agent's reason stands as drafted** (RM72)

**Running: the source dive** (RM73; eight gatherers, one question each; reports land in
`docs/restructure/2026-12-14-rm73-sources/reports/`): Shueisha's and VIZ's readers; the other publishers' services;
libraries, archives and bibliographic databases; scan readers; the sites that state an episode's chapters; forums
and fan communities; broadcasters' and licensors' synopses and the broadcast record; structured databases and
their terms. Each checks real series by name, quotes the terms on automated reading, and names what refused it.
Their claims on price and terms are checked before I am shown a list.

**Resume.** The dive's reports; then the checked list for me, the scorecard, and RM78's design note.

### The 53 hand-set points, sorted, and the label calls still open (2026-12-14, a new session)

**My question.** "what are the 53 set points and label calls? and anything else we need to address before moving
forward".

**The 53** (`continue_offwalk_curated`, read from the live data 2026-12-14, read only; every row, the stored value
first: `offwalk-curated-2026-12-14.txt`). Each is an episode whose continue point was set by hand under the rule
before 2026-12-13 (after a skip, point back at the first skipped chapter) and frozen, so the healer that applied
my forward rule to 2,985 rows left it alone. 26 series; stored kinds: `hole` 44, `walk` 6, `post_series` 2, `open` 1.

| group | rows | what the forward rule gives | the session's recommendation |
|---|---|---|---|
| The skip is now in the note | 40 | the point moves forward to the episode's last chapter or the one after, and the note names each skipped chapter and what became of it (Bleach 153: 257 → 262, "Skips ch 257-261, not adapted until ep 156-158 · Ch 262 partially adapted") | convert, dry run first |
| The last chapter is partially adapted | 5 | the point stays on that chapter (Naruto Shippuden 199: 458 → 457) | convert; four are Naruto Shippuden's, ruled 2026-12-12 (RM65) and held |
| The chapters between were adapted earlier | 2 | the point steps past them (Naruto 108: 178 → 181; Hayate 49: 105 → 130) | convert |
| No note: the stored lists show no skip | 6 | the plain next chapter (Sket Dance 31: 73 → 97; Hayate 21: 12 → 26; Hajime no Ippo 101: 399 → 416; Detective Conan 585: 709 → 713; Naruto Shippuden 213: 482 → 483; Naruto Shippuden 120: 282 → 245) | not converted blind: either a skip is missing from our lists or the hand-set point is wrong. Shippuden 120 waits for batch 25's wave (episodes 1 to 31); 213 is ruled (RM65); the other four are a research row each |

Nothing is changed. The conversion is `convert-curated-continues.ts`, a series at a time, its dry run put to me.

**The label calls.** The state line said nineteen. Four closed with my continue rulings of 2026-12-13 (this file,
"The continue point, said once", item 6): W1, W16, W17, W18. One was overtaken by my words of 2026-12-14: W4's
"Part adapted" is "Partially adapted". **Open: fourteen, W2, W3, W5 to W15 and W19**, on
https://claude.ai/artifact/CAJjUAHK9ARAWJ9dFZfpB2. Stage 2 waits on them.

### My answers of 2026-12-14, and the 47 converted (the same session)

**My words.** On the 53: "if we have mechanical rules that are better than what is in place just override if it has
info that we can find useful we can wait to evaluate, but if it needs more research anyway we can also clear them
and make room for our new rules and labels, so whatever is best here is okay -- and if need to resaerch fine
whatever is good here". On the label calls: "okay to go with all you recommend as you go through and figure a
better strategy or need to change lets consider that too". On the tidy, the three worktrees and the kit's ruling:
"yes lets get all those settled when you think is best time".

**Ruled.**

- **The fourteen label calls, as recommended:** W2, W3, W5 to W15 and W19 (the cards: `page5/words.py`). A better
  strategy met on the way is put to me. Stage 2 may start: first the registry's baseline with these answers in one
  dated commit and the two census classes corrected (W7), then the renames, each dry run put to me
- **The hand-set points follow the forward rule.** What a point held is kept, not cleared: each converted row's
  note ends "was <old value> [<old word>]: <the old note>"

**As it ran** (the live data; `convert-curated-continues.ts`, the script of 2026-09-07 and of RM65).

| Step | Read back |
|---|---|
| The 53 rows exported as stored | `offwalk-curated-before-2026-12-14.jsonl`, 53 rows |
| Dry run, every series | 53 would convert; kept as ruled: 16 named mid-chapter points, 3 researched finales, 1 ruling |
| Dry run, the 25 series other than Naruto Shippuden | 47, the same lines |
| Applied to the 25 | 47 converted, 0 errors; the dry run after: 0 |
| Census | `continue_offwalk_curated` 53 → 6; `label_outside_list` 0 → 1 |
| The fault read | 7 of the 47 stored the word `default`, which no label record names |
| The script fixed, the 7 repaired by it | `default` → `walk` on 7 rows |
| Census again | the only count that differs from this morning's: `continue_offwalk_curated` 53 → 6. The healer's dry run: 0 written, 0 cleared |

**The fault.** The script chose the stored word itself (`w.stored ? w.kind : kindFor(w)`). Since the forward rule
of 2026-12-13 a point that is the next chapter with a skip to note is stored, and its word is `walk`; the walk's
own word for it, `default`, is never stored. The healer was written to that; this script was not. The dry run
printed `[default]` on seven lines and the session did not read it as a stored word. The census did. The line is
now `kindFor(w)`, and the script repairs any `default` it wrote, each time it runs.

**Held: Naruto Shippuden's six** (120, 199, 211, 213, 243, 302; RM65). The script converts a series whole, and
episode 120 would be frozen at 245, which is wrong until batch 25's wave maps episodes 1 to 31.

**Four converted rows whose old value named a skip our lists do not hold** (a research row each; the old value is
in the row's note): Sket Dance 31 (was 73), Hayate the Combat Butler 21 (was 12), Hajime no Ippo 101 (was 399),
Detective Conan 585 (was 709).

**Worth adding, put to me:** a converted row stays hand-set, so it is frozen at the value the rule gave that day.
Bleach 153 has now been converted twice (2026-09-07, 2026-12-14). Released to the healer, such a row would follow
the rule as the mapping grows. That changes who owns a row (`C7`), so it is a rule's change, through `/add-rule`.

**Resume.** Stage 2's first commit (the baseline with my fourteen answers). Naruto Shippuden's six after the wave.

**Answered 2026-12-14, later** ("11 whatever is the bet optimal practice here for how we get data i wil ldefer to your
reocmmend ye"): the release of converted points is folded into RM78. Once an episode's chapters are rows with a
kind, the walk reads what a hand-set point was set for, no point is set by hand, and the healer owns them all
(`docs/PLAN.md` RM78). Nothing changes until then.

## Stage 2a: the registry's baseline with my fourteen answers (designed 2026-12-14)

**What it is.** The labels registry is held, word for word, to a frozen baseline of 2026-12-13
(`scripts/ingest/lib/labels/baseline/2026-12-13/`: `structure.json`, `map.jsonl`). My answers move the words, so
the baseline moves on my word: a new one dated 2026-12-14, made from the old by a kept script that lists every
edit with its call, the records brought to it, the test pointed at it, `docs/labels.md` generated again. No stored
value changes and nothing reads the registry in the pipeline or the app yet, so no screen and no row moves.

**In this commit** (the words are `page5/words.py`: a row's seventh field is the label and line after, `DRAFTS`
the 25 meanings):

| call | the edit |
|---|---|
| W15, W13, W8, W9, and the `halo` row of W6 | the one line of meaning corrected, on each row whose action is `meaning` |
| W2 | "Unmapped" becomes "Loosely mapped", with its line |
| W9 | an arc's "From a film" becomes "Another work" |
| W4, as I worded it on 2026-12-14 | "Part of the chapter" becomes "Partially adapted": "Only part of the chapter, or of the chapters, it covers" |
| W3 | Chapters holds four values, worked out: Mapped, Loosely mapped, Nothing to map, Not mapped yet |
| W5 | Certainty gains "Worked out": "Computed by a script from our own stored values" |
| W7 | Source status gains "Not read yet"; the two census checks corrected (below) |
| W8 | "Not known yet" for a series whose kind is not known |
| W14 | a third landing for a `divergence` note, "Recap of earlier episodes" |
| W19 | the 25 drafted meanings; High and Medium in the words of `R16` |

**The two census checks (W7).** `original_with_source_status` stops listing a series whose ruling keeps a sibling
manga's status (Outlaw Star, `G41`'s witness), read from the typed ruling and never from an id in the check: 1 → 0.
`series_without_source_status` becomes a listing, "source status not read yet", and is no longer a queue: 57 stay
listed.

**Not in this commit, and why.**
- **The continue point's words (W1, W16):** closed by my continue rulings, built on 2026-12-13 as a label worked
  out from the two numbers. The registry's continue records are read against that build first; the session's next
  piece
- **W12's four reasons:** a new stored value, its home designed in stage 3
- **W10, W11:** no word of the registry changes; W10 is a repair from AniList with a dry run
- **Every repair of rows** the rows of `words.py` name (`data`): each its own dry run, put to me

**Lineup** (standard: the census is code every session runs)
- 1 builder, Opus 5.5 high, in a worktree: the baseline script, the records, the tests, the two checks, the docs
- 1 blind checker, the session's model: every edit read against `words.py` and my words of 2026-12-14
- The session: the merge through the gate, the bundles read for a change (`P3`), the census read on the live data

**Estimate.** 45 minutes; 0.35 million agent tokens; 4 % of the session's window.

### Stage 2a, as it ran (2026-12-14; built and checked, not merged)

- **The builder** (Opus 5.5, its own worktree, branch `worktree-agent-a9c0a36832e2372f4` from `3067b449`; 44 calls,
  0.19 million, 12 minutes): the baseline of 2026-12-14 by a kept script of 63 edits, the records, the test, the
  two census checks, `docs/labels.md`. Two commits, each after the full gate. Its worktree had no `.env`, so three
  suites stopped on a missing address until it ran the gate with placeholder values; the merge's gate runs with
  the real file
- **The blind check** (the session's model, given the design, `words.py` and the diff, no note of the builder's;
  20 calls, 0.16 million, 7 minutes): 93 rows, 73 hold, 18 wrong, 2 it could not tell. **Every one of the 63
  edits carries the agreed words, character for character.** What it found:
  - six corrections the design's table asks for were not made: each changes where a stored word lands or the
    line beside it, and has no sentence in quotes (`unverified`, the five Berserk positions, `manual` on an
    episode row and on a chapter position, `wiki` on a related work, `halo`)
  - the `divergence` line counted 845 + 3 against 845, and no test added a line's parts up
  - the `publishing` line still moved Outlaw Star to None, against W7 and against the census fix beside it
  - older sentences that now contradict the new words (below), a stale date in the generator, the new ruling
    not registered for `docs/rulings.md`
- **Sent back to the builder,** the same agent, the mechanical rows: the six lines, the two counts, a test that
  every line's parts add up, the generator's date, the ruling's registration
- **Not merged.** The baseline moves once, so it waits for my words on the sentences below

**Put to me: sentences only I can word** (the stored words first; the drafts are the session's):

| # | where | stored today | draft |
|---|---|---|---|
| 1 | Chapters ▸ Nothing to map | (no meaning) | The source has no chapters: an anime-first series, a visual novel, a video game |
| 2 | Chapters ▸ Not mapped yet | (no meaning) | The series has a source, and no episode is tied to a chapter yet |
| 3 | Source status ▸ Not read yet | (no meaning) | The series has a source, and nothing reads its status yet |
| 4 | Relation to its source ▸ Not known yet | (no meaning) | Whether the anime adapts a source is not known yet |
| 5 | A parallel telling: an arc ▸ Another work | The arc retells a film | The arc retells another licensed work, named in its note |
| 6 | Chapters, its note | loose becomes Unmapped | loose becomes Loosely mapped; the answer is worked out from what the series holds |
| 7 | Source status, its note | Stored as "manga_status" today; None is wrong on 57 series that have a source | Stored as "manga_status" today; None means no source, and the 57 with a source nothing reads show Not read yet |
| 8 | A parallel telling: an arc, its note | Dragon Ball Super only, today. anime_only here is not the anime-only that means filler | Dragon Ball Super only, today. anime_only here is studio padding: its episodes are filler unless the author took them in |
| 9 | Treated, its note | divergence splits into Minor changes and Different events | divergence splits into Minor changes and Different events; a recap inside an episode lands on Recap of earlier episodes |
| 10 | Source type, its note | original becomes Anime; that the anime came first is said by the relation below | original becomes Anime; that the anime is its own source is said by the relation below |
| 11 | Relation to its source, its question | Which came first, the source or the anime? | Does the anime adapt a source, or is it its own source? |
| 12 | Relation to its source ▸ Adaptation | The source came first, and the anime adapts it | The anime adapts the source |

**Also put to me.** Outlaw Star's manga status reads `publishing`, and `G41`'s record says I confirmed the manga
complete on 2026-08-24: a repair of one row, with a dry run, if I say so.

**What the brief got wrong.** A fresh worktree has none of the ignored files a gate needs (the kit's lesson of
2026-11-30, held and not acted on a second time): the brief gave no way to `.env`. And the design's table named
rows by their action word, where six of them had no sentence to copy: a brief names each edit, not a class of rows.

**The builder's fixes are in** (2026-12-14, the same agent, 13 more calls): `4774545f` and `6e48095f`, each after
the full gate; the branch is pushed as `rm58-stage2a`. The script now holds 71 edits: the six lines the design
asked for (the five Berserk positions land on "A fan wiki", a value the registry already had; `manual` on a
chapter position lands on Researched alone), `divergence` 842 + 3, `publishing` 71 with nothing moved to None, a
test that every line's parts add up (all 119 do), one shared date for the test and the generator, and Outlaw
Star's ruling registered (`docs/rulings.md`, 2,834 rulings). Left for the merge, the session's: `divergence`'s
line of three figures still adds to 845; `manual` on a continue point still says "As on the chapter position";
no stored word lands on Derived now, where two lines' words say "Certainty: Derived" (`afg`, `mu`): each is
read again when the twelve sentences are mine. Then the fixes get their own blind read, the merge runs through
the gate with the real `.env`, the bundles are rebuilt and read for a change (`P3`: `source-kinds.ts` is in
four), and the census is read on the live data.

**My answer on the twelve sentences (2026-12-14).** "for stage 2a, what is meant by an arc? like the arc of a
series? for anime only cant remember if we came up for better label than that or not / otherwise yes to the rest".
And on Outlaw Star: "yes repair that im not sure what the actual ruling should be or not so prbably needs a recheck
to make sure its not some remake or new series in the same universe being published or whatever else".

- **Ruled: ten of the twelve as drafted** (1 to 4, 6, 7, 9 to 12), sent to the builder for the same branch
- **Open: 5 and 8,** the two on an arc, until my two questions are answered (the session's reply of the same hour:
  an arc is a named stretch of one series' story, and the question "Who tells this arc?" is asked of Dragon Ball
  Super only; the stored word `anime_only` already has the labels I agreed, "Anime alone" on an arc and "No manga
  version" on an episode)
- **Outlaw Star:** researched first (a narrow question to the research agent: what AniList's record 37438 is, the
  manga's real history, any other work that would explain "publishing"); the repair follows its verdict, a dry run
  first

**Outlaw Star's manga, researched (2026-12-14; the research agent on Opus 5.5, 33 calls, 0.12 million; the
verdict whole: `outlaw-star-status-2026-12-14.json`).** Stored: `manga_status = publishing`, read from AniList's
record 37438. What the sources say: the manga ran in Ultra Jump from 1996-09-20 to 1999-05-20, 21 chapters, 17 of
them in three volumes (1997-08, 1998-05, 1999-02), chapters 18 to 21 never collected; it stopped without an
ending and has not resumed (Japanese Wikipedia: 「3巻まで刊行したところで突如休載となる。2019年の時点においても連載は
再開されておらず」; the Media Arts Database holds three volumes; MangaUpdates: "3 Volumes (Complete) Chapter 18-21
uncollected", `completed = False`). AniList's record is the manga itself, left at RELEASING with no end date; no
remake, new edition or sequel serial was found, and Angel Links has its own record. My "complete" of 2026-08-24
rests on MangaUpdates' count of volumes, not on the story ending.

**Put to me.** Stored `publishing` → proposed `hiatus` ("The source is paused, not ended"): the nearest true value,
and the word the Japanese sources use (休載). The other way: a new value for a source that stopped and never
concluded. Either is held where AniList's next refresh cannot put RELEASING back. Not settled: no primary source
for the hiatus (the author's own site and Shueisha's pages were not reached); volume 3's month differs by source
(January or February 1999).

**The fixes' own blind read, and the last round (2026-12-14).** A second checker on the session's model read the
range `347f08f6..dc9f0052` against 28 sentences, with no note of the builder's or of the first checker's (14
calls, 0.12 million, 5 minutes): 28 hold, 0 wrong. A copy of the script run in its own folder gave both baseline
files byte for byte; the new test adds every one of the 119 lines up. Then my yes to the two arc sentences ("ok
yes to both for arc"): `e1d54ac7`, read by the session in the diff. The branch is `rm58-stage2a` on GitHub at
`e1d54ac7`, 85 edits.

**Four older sentences the checker found reading against the new ones** (none wrong on the letter; mine to word,
with stage 3): Certainty's note still says "manual splits into Researched and Ruled", true now of the 899
continue points only; the 39 related works written `wiki` still land on Wikipedia by rule beside the line "Its
source is read from the entry's own record, not assumed"; Source type's note and its own value Anime now say the
same thing as Anime-first; From's note says "Three notes today" where four stored words land on it.

**Outlaw Star, my question** ("for outlaw star its been what 20+ years? isnt it finished or?"): the session's
answer is that it is over and not finished, the story having no ending, and its recommendation changed from
`hiatus` to a new value, "Discontinued: stopped without an ending", told from Hiatus by a rule (the author or
publisher said it is over, or nothing has come out in ten years). Mine to choose: Discontinued, Finished or Hiatus.

### Landed: stage 2a (2026-12-14, on my go for the label calls)

| Step | When (UTC) | Read back |
|---|---|---|
| The merge of `rm58-stage2a`, uncommitted, then the full gate with the real `.env` | 12:1x | exit 0; browser suite 34 passed, 2 skipped; the merge commit `817d32a6` |
| The five bundles rebuilt | 12:18 | all five changed: four carry the sibling-status ruling as data no function reads, all five the new lib hash `5def2fd7…`; committed after the gate, `29e1b3e1` |
| The system census | 12:20 | OK: ledger, rosters, rulings index, the three generated docs current, the hash current in every bundle |
| Deploy of the five functions | 12:20:52 to 12:21:06 | each ACTIVE, updated 12:21:06; clear of the hourly run at :40 |
| One real run (`invoke_edge_refresh('refresh-mu')`) | 12:21:12 | the call answered 200; its `ingest_runs` row 4155: ok, 12:21:13 to 12:21:48, 20 fetched, 3 changed |
| Push of `main` | 12:23 | in sync with `origin/main` |
| Census of the live data | 12:2x | 92 classes; two differ from the read after the conversion, both as designed |

**Every census count that moved** (P17): `original_with_source_status` 1 → 0 (Outlaw Star's ruling keeps its
manga's status); `series_without_source_status` 57, a queue → 57, a listing ("source status not read yet").
Nothing else moved. No stored value changed.

**Cost.** The builder, four rounds: 62 calls, 0.22 million. Two blind reads: 0.16 and 0.12 million. The research
on Outlaw Star: 0.12 million. Estimated 45 minutes and 0.35 million for the build and one read; it ran about two
hours with my answers between rounds, and 0.50 million for the build and both reads.

**Next in stage 2:** the continue point's words (W1, W16) read against the build of 2026-12-13; then the renames
(widen, move, narrow), each dry run put to me. **Its own piece, on my word of 2026-12-14** ("i think discontinued
works better"): a Source status value "Discontinued: stopped without an ending" (`docs/PLAN.md` RM79).

## Stage 2b and three pieces beside it (designed 2026-12-14, a new session)

**On my word of 2026-12-14** ("ready to continue as you recommend ... for as many tasks as we can run in parallel we
should so will leave it to you to go to what is next"). Call 14 answered yes and done: the stage 2a builder's
worktree, its local branch and `rm58-stage2a` on GitHub are removed, every commit of theirs already in `main`.

**The pieces.** Four at once: three read and write nothing in the repo, one builds in a worktree. No stored
value changes in this sitting; each dry run is put to me.

| piece | what | who | writes | budget |
|---|---|---|---|---|
| A | the registry's continue records read against the build of 2026-12-13 and my thirteen notes (W1, W16) | 1 checker, Opus 5.5 | its scratchpad folder | 60 calls |
| B | RM78: what stores and reads an episode's chapters today, every item, counted (the list before the design note) | 1 worker, Opus 5.5 | its scratchpad folder | 90 calls |
| C | RM79: "Discontinued" as a source status, the mechanism through `/add-rule`, to a dry run | 1 builder, Opus 5.5 high, a worktree | its branch | 110 calls |
| D | RM73 (1): the source scorecard from what we hold, by script | 1 worker, Opus 5.5 | its scratchpad folder | 90 calls |

The session: the briefs, each report read against the files, RM78's design note written from B, C's dry run on
the live data (read only), the merge through the gate, this record. A's edits are built after C, since both move
the labels baseline. Scratchpad: `<the session's scratchpad>/s2b/<piece letter>/`.

**Every reader (A, B, D).** The repo is read and never written; nothing merges into the tree while you read. The
database is read only through `docs/restructure/2026-12-12-rm58/tools/q.mjs` (GET only), run as
`node --env-file=.env.ingest docs/restructure/2026-12-12-rm58/tools/q.mjs "<table>?select=..." --all --out <file>`
from the repo root; no script under `scripts/ingest/` is run. Rows are JSON lines; a quote is exact, with its
file and line; no label the source does not carry. A file that holds a contact address (`lib/http.ts`,
`lib/mangaupdates.ts`, `lib/wikipedia.ts`, `lib/match.ts`) is opened with Read, never named in a shell command.
The reply is the report as text, the answer first, then ten lines (the three strongest findings, what could not
be read and why, the tool-call count, the files written). Text I will read is in my voice ("my rulings").

**A, the continue words.** Goal: one row for every word the registry holds about a continue point, saying whether
it matches what the code now does and what I ruled. The records: `scripts/ingest/lib/labels/` (the
`continue_point` record of `chapter-position.ts`; the `continue_source` values of `any-value.ts`; the
`chapter_anchors` rows of `outside.ts`; any other record that names a continue point, found by reading every
record file). The build: `scripts/ingest/lib/coverage.ts` (`rowFacts`, the walk, the note's wording),
`lib/continues.ts`, the healer and the audit classes that name a continue, the ledger records `C2`, `C3`, `C5`,
`C6`, `C7`, `A44` (`scripts/ingest/lib/ledger/`). My rulings: this file from "The continue point, thought
through" to "My answers of 2026-12-14, and the 47 converted"; a later note wins over an earlier one. The live
counts: `chapter_anchors` by `continue_kind` and by `continue_source`, read today. A row:
`{id, file, line, stored_words, code_says: {file, line, quote}, ruling: {line, quote}, rows_today, verdict, edit}`,
the verdict one of `holds` (the words match the code and the ruling), `differs` (say which side), `no_rows`
(a stored word nothing holds any more), `missing` (the code or a ruling has a word the registry lacks),
`not_ruled` (the words are the session's draft and no ruling covers them). `edit` is the exact new words where a
ruling gives them, in my wording, and empty where it would be yours. Ruled out: proposing wording of your own;
the screen's wording (not built).

**B, RM78's list.** Goal: everything that stores, writes, reads or words an episode's chapters today, each item
with what it is, where, and its count, so the design note names nothing that is not there. Read
`docs/PLAN.md` RM78 whole first. The list: (1) every table and column that holds a chapter for an episode or a
position, with its type, its constraint and its row count, from `supabase/migrations/` and the live data; (2)
every function that reads the words of the stored sentence (`chapters_adapted`, wherever it is held) or splits
it, with file, line and what words it looks for; (3) every writer of those columns (apply scripts, healers,
edge functions, converters); (4) the shapes the stored lists take today, counted on the live data by a script of
yours and each with three examples as stored: a bare chapter, a range, a chapter with words, free prose, and
whatever else is there; say how each count is made; (5) the words for a kind that already exist (the labels
registry's records for an episode's parts and a chapter's position, the verdict vocabulary in
`.claude/agents/research-agent.md`, the shape of batch 25's verdicts under `scripts/ingest/research/batch25/`),
each quoted; (6) what my answers of 2026-12-14 add: `docs/restructure/2026-12-14-rm73-sources/READERS.md` calls
7, 9 and 11, quoted, and the ledger record `C7`; (7) every screen or app file that shows the sentence or a
chapter list. Rows: `{group, item, where, what_it_is, count, examples, quote}`. Ruled out: a proposed table, a
proposed name, a recommendation.

**C, RM79.** Read `docs/PLAN.md` RM79, `.claude/skills/add-rule/SKILL.md`, and "Every builder" of `wave4.md`
(items 1 and 3 to 9 bind as written; your rows are this paragraph; your folder is `s2b/C/`). The predicate: a
source that stopped without an ending is Discontinued, not Finished and not on Hiatus: its author or publisher
said it is over, or nothing has come out in ten years. Witness: Outlaw Star
(`docs/restructure/2026-12-12-rm58/outlaw-star-status-2026-12-14.json`). Commits, in this order, one each:
(1) the stored word `discontinued` in `MANGA_STATUS_VALUES` (`lib/rulings/source-kinds.ts`, `T22`) and every
place that lists the vocabulary (types, tests, the app's reading of it, e2e fixtures), with a migration under
`supabase/migrations/` that widens `series_manga_status_check` and changes no row, written and not applied;
(2) a typed ruling map that holds a series' source status where its outside record is wrong, empty of entries,
registered with the others (`lib/rulings/index.ts`), the gate that reads it on the one path that writes
`manga_status` (find it: the import and the AniList refresh must go through the same lib function, `P2`), failing
closed on a value outside the vocabulary, with cases; `ruling_violation` extended to a stored status that is not
the map's; a healer or an assert with `--dry-run` that prints the stored value first, joined to `rosters.ts`
(`P20`); (3) a census listing of every series the ten-year line would move, from a date we hold for a source's
latest chapter: say which column that is; if no stored column can carry it, do not invent one: leave the listing
out and say what is missing (`P6`); (4) the label: a Source status value "Discontinued" with the line "Stopped
without an ending", the labels baseline moved the way `scripts/restructure/labels-baseline-2026-12-14.ts` moved
it (a kept script that lists the edit with its call, `RM79`; a new baseline folder named `2026-12-14-rm79`, or
your own name for it if the code reads the folder's name as a date), `docs/labels.md` generated again; (5) the
ledger record, `npm run ledger:docs`; (6) LAST, alone, so it can be held out of a merge: the map's first entry,
Outlaw Star `discontinued`, its reason from the research file. Not yours: `MANGA_STATUS_MAP` (AniList's
`CANCELLED` reads `finished` today; whether it becomes `discontinued` is my call: say in your reply whether we
store AniList's raw status anywhere, so the series it would move can be counted); the bundles; the database.

**D, the scorecard.** Goal: for each source a stored value can come from, how many rows it gives, how often it
agrees with a row research has verified, and whose copy it is, from what we hold and nothing fetched. Read
`docs/PLAN.md` RM73 whole and `docs/restructure/2026-12-14-rm73-sources/SOURCES.md` first. First the list: every
table and column that records where a value came from (a `source` column, a staging table, `minted_by`,
`origin`, `basis`, a verdict file's citations), each with its values as stored and their counts. Then, where two
sources hold a value for the same key (a staging table's chapter cell beside a hand-set or researched anchor on
the same episode; a filler list's type beside a ruled type), the agreement, counted by a script of yours, with
the exact rule of comparison and ten disagreements as stored. Then whose copy: only where our own data can show
it (two sources that agree on rows a third proves wrong). A verified row is one a typed ruling or a research
verdict stands behind: say exactly how you told it. Rows: `{source, table, column, rows, compared_with, same,
differ, rule, examples}`. Ruled out: fetching any site; ranking the sources; a recommendation.

**Estimate.** 90 minutes; 0.9 million agent tokens (A 0.15, B 0.25, C 0.3, D 0.2); the session's window about a
fifth. The week before: 45 % used, Fable 65 %.

### Stage 2b, as it ran (2026-12-14): A, B and D back; C building

| piece | calls | tokens | what came back | kept in |
|---|---|---|---|---|
| A | 35 | 0.15 M | 16 records read: 5 hold, 6 differ, 4 missing, 1 with no rows | `docs/restructure/2026-12-12-rm58/s2b/A/` |
| B | 61 | 0.18 M | 100 rows: every table, reader, writer, shape and word for an episode's chapters | `docs/restructure/2026-12-12-rm58/s2b/B/` |
| D | 54 | 0.14 M | 151 rows: the list of where a value's source is stored, twelve comparisons, whose copy | `docs/restructure/2026-12-14-rm73-sources/scorecard/` |

**A, read by the session against the files** (every ruling and code line it cites opened: all stand). The live
counts, 9,415 positions: `continue_kind` empty 5,533 · `open` 2,719 · `walk` 946 · `post_series` 206 · `parity` 11 ·
`hole` 0; `continue_source` empty 5,529 · `healer` 2,987 · `manual` 899 · `source` 0. Nothing is built from it yet:
the eleven edits are one move of the labels baseline, put to me first.

| # | the registry today | what the build and my rulings say | the edit | whose |
|---|---|---|---|---|
| L1 | `open`: "Mid-chapter" | "one word, 'Partially adapted', for the label, the case and the note" (my yes, point 5) | label → "Partially adapted" | ruled |
| L2 | `post_series`: "After the finale: The anime is over, and the source goes on from here" | "the flag reads 'Last episode'"; "we dont know if anime ends here" | label → "Last episode"; the line needs words | label ruled; line mine |
| L3 | `hole`: "Skipped chapter", in use | retired in code 2026-12-13; 0 rows | status → retired | ruled |
| L4 | `manual`: "Hand-set and frozen: no healer may overwrite it. Not counted yet" | counted: 899 | drop "Not counted yet" | a fact |
| L5 | no record | "'Manga fully adapted' only where no chapter was left out" (not built) | add, status agreed | ruled |
| L6 | "Out of order" only as a part of an episode | "'Out of order' is a tag on the series, never a note on a row" | add to the series' values, status agreed | ruled |
| L7 | an empty `continue_kind`: "No continue point on that position" | 5,529 rows store no point because the display works out the plain next chapter (`C6`) | the line needs words | mine |
| L8 | `walk`: "Next chapter: The episode ended on a chapter's last page" | the label is worked out from the two numbers (W1); 728 of the 946 are the next chapter, 215 further on, 3 the same chapter; "last page" is narrower than "whole or in substance" | the line needs words; how one stored word carries two labels is the builder's | mine |
| L9 | no record for the further-on case | the W1 card says "Past adapted chapters"; my tenth note says "Previously adapted" for the note | one word to pick | mine |
| L10 | `continue_source` `source`: no label | typed in code, 0 rows; a row written with it would fail `label_outside_list` | a label, or the word retired from the code | mine |
| L11 | `post_series` as a value of the continue point | W16: the finale is a yes or no beside the case | a shape change, stage 3 | stage 3 |

**B → RM78's design note**, written by the session from B's list, awaiting my read:
`docs/restructure/2026-12-14-rm78/DESIGN.md`. What the list turned up that the roadmap did not hold: today's
reader takes 879 worded entries as the whole chapter; no one shared function writes a researched sentence
(thirteen apply scripts each write their own); the database checks no value of `continue_kind`. B's counts and the
read of 2026-12-14 differ by a few entries (12,508 against 12,490) since that read's split was not recorded.

**D, the scorecard** (`scorecard/findings.md`; no source ranked, nothing fetched). A verified row is a stored
`manual` row whose END equals the latest verdict's (batches 14 to 25): 3,950. The filler guide's END matches 425
of the 486 verified rows it also covers, and 346 of those verdicts cite the filler guide themselves; where
research did not cite it, 78 match and 11 differ. On 399 ruled types both filler lists give, they share the same
wrong type on 105. The filler guide and the Naruto wiki share the same wrong END on 12 of 96 verified rows, and
the wiki is never right where the guide is wrong. Not compared: MangaUpdates, Wikipedia's volumes, batches 1 to 13.
A checker reads the load-bearing figures of B and D next.

**What the briefs got wrong.** C's brief gave no way to run the gate without the ignored env file, the lesson of
stage 2a, logged the same day; the session sent it by message two minutes after launch. The fix is the test
config's own placeholder values, so no brief carries it (next, after C lands).

### Stage 2b, as it ran, the second half (2026-12-14): the checks, the page, RM79 landed

| piece | calls | tokens | what came back |
|---|---|---|---|
| C, RM79's builder (two rounds) | 110 | 0.23 M | ten commits: the mechanism, then a fix round after the blind read; Outlaw Star's entry last and alone |
| E, RM78's page (two rounds) | 54 | 0.21 M | the page, its build, the reading module with 31 cases, the shots |
| F, a checker over eight figures of B and D | 19 | 0.07 M | seven hold, one corrected: 211 series hold a list (223 hold a position) |
| G, a blind read of C's first five commits | 31 | 0.11 M | the empty-map claim holds; one latent fault, four weak cases, one cross-check that would flag a ruled series |

**Cost.** Estimated 90 minutes and 0.9 million agent tokens for A to D. It ran about 100 minutes and 1.1 million
for A to G: the two checks and the two fix rounds were not on the card. The session's window went from 3 % to 34 %.

**F, what it changed.** `DESIGN.md` now says 211 series. D's "3,950 verified rows" holds on one reading of "latest
verdict" (the last file that names the episode in `anchors[]` or `repairs[]`); the stricter reading (the last file
with an `anchors[]` entry) gives 3,934, and the filler guide's figures become 424 of 484.

**G, and the fix round** (`s2b/C/findings.md` holds the builder's two reports). The read's ten rows: with the map
empty no path writes another `manga_status` than the code before it. Found, and fixed before the merge:
- `chain.ts#aggregate` keyed the gate by the title's slug while four event scripts store the row under another id.
  Now `chain.ts#rekeySeries` keys it by the stored id, six keyings each with a case
- `crossCheckMangaStatus` would flag a ruled series on its first MangaUpdates run. A ruled series is no longer
  cross-checked (`mu-frontier.ts#muStatusConflict`)
- Two cases could not fail while the map is empty and two were weak: the old outputs are pinned as literals, the
  writer scan walks `scripts/ingest/` and `supabase/functions/_src/`
- **Left on purpose:** the same keying flaw for `deriveSourceKind` and `ruledChapterSpace` inside `aggregate`.
  Fixing it could move stored values; its own piece (`docs/FINDINGS.md` ▸ Sixth pass)

**Left out of RM79, honestly:** the ten-year listing. No stored column holds the date of a source's latest
chapter (AniList's relation node has none; MangaUpdates' payload is staged but no date is read from it). It
waits for `source_chapters` (RM78's step 7), where a chapter carries its date.

### Landed: RM79's mechanism (2026-12-14, the map empty; Outlaw Star's row waits for my yes)

| Step | When (UTC) | Read back |
|---|---|---|
| The merge of the builder's branch without its last commit, then the full gate with the real `.env` | 13:2x | exit 0; 59 test files, 817 tests; browser suite 34 passed, 2 skipped; `c8f60260` |
| The five bundles rebuilt | 13:21 | all five changed; committed after the gate, `934c9e36` |
| The system census | 13:22 | OK: ledger, rosters, rulings index, the three generated docs, the hash current in every bundle |
| The census of the live data, before | 13:25 | 2,471 lines kept |
| The migration `20261214120000_manga_status_discontinued.sql` | 13:26 | its dry run named this file alone; applied; the check reads `publishing, finished, hiatus, discontinued, none`; the stored values as before (finished 209, none 95, publishing 71) |
| Deploy of the five functions | 13:26:24 to 13:26:38 | each ACTIVE, updated 13:26:37; clear of the hourly run at :40 |
| One real run (`invoke_edge_refresh('refresh-mu')`) | 13:26:42 | the call answered 200; `ingest_runs` 4157: ok, 13:26:44 to 13:26:56, 7 fetched, 1 changed, 0 flagged |
| Push of `main` | 13:27 | `934c9e36` on `origin/main` |
| The census of the live data, after | 13:29 | the same 2,471 lines: nothing moved (`P17`) |

**No stored value changed.** `ruling_violation` reads 1 before and after, not from this landing: Detective Conan
episode 1223 holds no format where `T29` derives `tv` (a new episode from the cron; the healer sets it at the next
consolidate, its dry run first).

**Outlaw Star's dry run** (the healer at `4149ebfa`, read only): `outlaw-star: stored 'publishing' → ruled
'discontinued'`; 1 ruled, 1 would change, 0 refused, 0 missing. The entry is on the branch `rm79-outlaw-star`
(pushed). On my yes, in this order: merge it, rebuild and deploy the five bundles (a refresh running old code
would write `publishing` back), then `heal-source-status`, then the census (`ruling_violation` must not gain a line).

**AniList's own word in our staging** (the session's read, `ingest_anilist_media`, 280 series with a manga): one
series' manga is CANCELLED, High School of the Dead, which the code reads as `finished` today. Six series store
`publishing` where staging's word is another: High School of the Dead (CANCELLED) and In the Clear Moonlit Dusk
(FINISHED) on every staged copy; Witch Watch, The Summer Hikaru Died, Sakamoto Days and Seraph of the End on some
copies. No audit lists a stored status that staging contradicts. Cause not found.

**The page** (`docs/restructure/2026-12-14-rm78/page/`, https://claude.ai/artifact/F89TXih4MuWQDC1smk79rT, merged
`8d7da9c8`). Round 1 built by E; the session's notes after the shots at 390 and 1440: the rows stacked on a phone,
labels in words, "most" and "bulk" read as Shortened (the session's brief had them as Partially adapted, against my
ruling), "Also in ep N" on a chapter an earlier episode lists, real titles, a case from a different series for each
call. The page's counts: 9,675 of 12,508 entries become rows with no words left over; 2,188 are read from their
words (Partially adapted 1,549, A few pages 505, Shortened 61, Moved scene 59, Whole chapter 12, re-shown 2); 645
need a reading; 23,741 rows in all; 2,156 rows are a chapter an earlier episode also lists (1,897 the episode
before, 231 from 2 to 9 back, 28 from 10 or more back). Its pull failed on its last step when the session ran it
(a kept script written for another folder); the page now has its own `entry-touch.ts`, and the pull and the build
give the published page's data byte for byte.

**What the briefs got wrong, this half.** The session sent builders a placeholder address the browser suite does
not answer (26 tests, 0 rows); the line in `wave4.md` ▸ "Every builder" is corrected. The page's brief said "most"
is Partially adapted against the design note it pointed at. A brief's own figure (223 series) was wrong before
the checker's count came back.

## Stage 2c (2026-12-15): my answers, Outlaw Star landed, three builders

**My answers** to the sixth pass's fifteen calls are in `docs/FINDINGS.md` ▸ Seventh pass, in my words. In short:
yes to every recommendation; the last episode's meaning "The source goes on past the anime"; the empty point
"Nothing stored: continue at the next chapter"; Next chapter "The episode finished its last chapter: start the
next one"; the case past chapters an earlier episode adapted is "Next new chapter" ("Past adapted chapters" was
withdrawn by the session: it also reads as chapters adapted in the past), its note still "previously adapted".

### Landed: Outlaw Star's source status (2026-12-15)

| Step | When (UTC) | Read back |
|---|---|---|
| The merge of the entry (`4149ebfa`), the full gate | 08:5x | exit 0; browser suite 34 passed, 2 skipped; `50b8bef4` |
| The five bundles rebuilt, the system census, the gate | 09:03 | all five changed; lib hash `713940df7e33…` current in every bundle; `70909dd8` |
| The census of the live data, before | 09:06 | 2,469 lines; `ruling_violation` 2 (Outlaw Star's stored `publishing` against its ruling; Detective Conan 1223) |
| The healer's dry run | 09:06 | `outlaw-star: stored 'publishing' → ruled 'discontinued'`; 1 ruled, 1 would change, 0 refused, 0 missing |
| Deploy of the five functions | 09:06:41 | each ACTIVE, updated 09:06:41; clear of 09:20 |
| `heal-source-status` | 09:07:09 | 1 ruled, 1 changed (`ingest_runs` 4179); a second dry run: 0 would change; the row reads `discontinued` |
| One real run (`invoke_edge_refresh('refresh-mu')`) | 09:07:20 | `ingest_runs` 4180: ok, a batch of 0 |
| The census of the live data, after | 09:10 | 2,468 lines; the difference is Outlaw Star's violation line gone (2 → 1, the total 11 → 10) and its place in the `no_source` listing; nothing else |
| Push of `main` | 09:1x | `70909dd8` on `origin/main` |

**One stored value changed:** `series.manga_status` of `outlaw-star`, `publishing` → `discontinued`.

### Also landed, no deploy

- `.env.production` tracked (`84e4368d`, my yes on call 15): the two public browser values. The key's role claim
  reads `anon`; the built site already carries it. With `.env` set aside: build, `fields:check` and the browser
  suite pass (34 passed, 2 skipped). A builder's brief needs no env line from here on
- Removed on my yes (call 13), each read first as holding nothing `main` lacks: the worktrees `agent-a2718e06…`
  and `agent-aa687dff…` with their branches; `rm79-entry` here and on GitHub; `rm79-outlaw-star` on GitHub

### The six stale statuses: the cause (a worker, 30 calls, 0.10 M tokens; kept in `s2c/F14/`)

Read by the session at its source, and it stands: `scripts/ingest/lib/anilist-refresh.ts#resolveInputsOf` sends a
series with no filler-list page, or with more than one ranged component, down the `volatile` path;
`resolve.ts#refreshStitchedVolatile` writes episodes, dates, status and scores and never `manga_status`, then
`stampResolved` marks its components resolved, so the refresh sees no debt again. The stitched branch of
`resolveSeries` does the same. Only the full resolve, `chain.ts#aggregate` and `rekeySeries` (event scripts) store
the status.

| series | stored | staged head | would store |
|---|---|---|---|
| witch-watch | publishing | FINISHED | finished |
| the-summer-hikaru-died | publishing | FINISHED | finished |
| sakamoto-days | publishing | FINISHED | finished |
| seraph-of-the-end-vampire-reign | publishing | FINISHED | finished |
| in-the-clear-moonlit-dusk | publishing | FINISHED | finished |
| high-school-of-the-dead | publishing | CANCELLED | finished today; discontinued once the map reads it so |

- Five of the six also store no chapter total where the staged manga has one (270, 160, 284, 45, 163); four store
  no volume total. Not built: listed for me (Seventh pass)
- Five staged manga nodes read CANCELLED; one is a series' attached manga (High School of the Dead). The other
  four are ALTERNATIVE edges of light-novel series that store `none`, which no writer picks
- The map change moves no row by itself: nothing on a schedule writes the status for a series on this path
- Could not be shown: what staging said in September (it keeps the latest payload only)

### The card: three builders from `70909dd8` (launched 09:1x UTC)

- **Depth:** standard for S and R (code every session runs; a new table), light for L (words in a registry)
- **Lineup:** three builders, each in its own worktree; a blind read of S and R before either merge; the session
  runs every dry run and applies every migration
- **Budgets:** L 70 calls, S 140, R 160; about 1.1 million agent tokens in all
- **Files:** L `scripts/ingest/lib/labels/`, the baseline, `docs/labels.md`; S `lib/resolve.ts`,
  `lib/rulings/source-kinds.ts`, `lib/chain.ts`, `lib/ledger/`, `audit-ui-truth.ts`, `heal-source-status.ts`; R a
  new migration, new lib files, a new script, `docs/architecture.md`. S and R both add a line to `docs/runbook.md`
  and `rosters.ts`: merged one after the other
- **Stops:** nothing merges red; no stored value moves before I see its dry run

**Builder L, the continue point's words** (one move of the baseline to `2026-12-15-continue`, by
`scripts/restructure/labels-baseline-2026-12-15-continue.ts`):

| # | before | after |
|---|---|---|
| E1 | "Mid-chapter" | "Partially adapted" (the meaning unchanged) |
| E2 | "After the finale: The anime is over, and the source goes on from here" | "Last episode: The source goes on past the anime" |
| E3 | "Skipped chapter", in use | retired (0 rows) |
| E4 | "Hand-set and frozen: no healer may overwrite it. Not counted yet" | "Hand-set and frozen: no healer may overwrite it" |
| E5 | no record | "Manga fully adapted: The anime reached the source's last chapter and left none out", agreed, not stored |
| E6 | "Out of order" only as a part of an episode | also a value of the series' Chapters question, between Mapped and Loosely mapped: "Over half its mapped episodes go back in the source: no continue point on its rows", agreed, not stored |
| E7 | an empty point: "No continue point on that position" | "Nothing stored: continue at the next chapter" |
| E8 | Next chapter: "The episode ended on a chapter's last page" | "The episode finished its last chapter: start the next one" |
| E9 | no record | "Next new chapter: The next chapters were adapted earlier: start at the first one that was not"; the stored word `walk` lands on three values: Next chapter ("The point is the chapter after the episode's last", 728), Next new chapter ("The point is further on, past chapters an earlier episode adapted", 215), Partially adapted ("The point is the episode's last chapter", 3) |
| E10 | Discontinued's stored word: "On no series today: only a ruling stores it", 0 | "Stored by a ruling, or where AniList marks the source cancelled", 1 |

The meanings of E5 and E6, E6's place, E9's three notes and E10's note are the session's drafts: mine to see
before the merge. No screen is changed; a string under `src/` that still says an old word is listed, not changed.

**Builder S, the source status kept fresh** (through `/add-rule`): `MANGA_STATUS_MAP` reads CANCELLED as
`discontinued`, `T22` and `T32` amended; one shared function gives a standing row's status from the staged head
(the lookup `rekeySeries` does), and `refreshStitchedVolatile` and the stitched branch of `resolveSeries` write
through it before they stamp; a stored manga id not on the head's edges leaves the stored value alone (`P6`); a
census class for a stored status staging contradicts, and a listing for the missing totals; `heal-source-status`
gains the derived case with a dry run. Ruled out: the totals' writer, any ruling entry, the anime's own status map.

**Builder R, RM78's steps 1 and 2:** `supabase/migrations/20261215100000_episode_chapters.sql` (only adds; the
design note's columns, checks held to lib constants by a test, the same read policy as `chapter_anchors`); a pure
converter of the plain entries (a bare chapter is a row, a range a row a chapter; a list is converted only when
every entry gives a readable span, so `seq` is final; worded entries left out and counted); the script
`convert-episode-chapters.ts` with a dry run. **Decided by the session, mine to reverse with the dry run:** a
chapter two consecutive episodes both list plainly is Partially adapted on both, worked out (today's reading); two
episodes apart are left out for step 3. Ruled out: the labels registry (L is moving it), any reader of the table.

### Stage 2c, as it ran (2026-12-15): three builders, five blind reads, two landings

| piece | rounds | calls | tokens | what came back | read blind |
|---|---|---|---|---|---|
| L, the continue point's words | 2 | 26 | 0.10 M | ten edits as one move of the baseline to `2026-12-15-continue`; the retired `hole` line counted at 0 | by the session, line by line (words in a registry) |
| S, the source status kept fresh | 3 | 130 | 0.31 M | fifteen commits: the map, one shared lookup, both stitched paths, three census classes, the healer's derived case and `--status-only`, the totals writer, `isSourceClosed`, the MangaUpdates cross-check | twice (`s2c/checks/S-blind-read.md`, `S-blind-read-round2.md`): seven fixes, then five |
| R, RM78's steps 1 and 2 | 5 | 150 | 0.34 M | the migration, the vocabulary, the converter rebuilt on "written whole or waits whole", twelve checks by an independent pass, the writer with `--expect-rows` | twice (`R-blind-read.md`, `R-blind-read-rounds2-3.md`), a third running on rounds 4 and 5 |
| F14, the cause of the stale statuses | 1 | 30 | 0.10 M | the refresh path that never wrote the status and stamped the series resolved | read by the session at its source |
| two research questions | 1 each | 35, - | 0.10 M, - | Blue Box 250 and Project ARMS 242 hold (`s2c/totals/`); The Summer Hikaru Died's status, running | by the session |

**What the blind reads caught that the builders' own gates passed.** S, read 1: the MangaUpdates cross-check would have flagged every derived Discontinued; a row the lookup cannot tell was counted and never named; one fault listed by two violation classes; three tests that could not fail. S, read 2: Project ARMS' verified 242 overwritten by AniList's 241 (ruled the same hour); a failed scope read taken as "no scope", so a scoped series would have been given the whole manga's total. R, read 1: a plain chapter written whole beside a worded neighbor that splits it; places kept for a worded entry that can outgrow them; six of seven totals that could not fail. R, read 2: a neighbor hidden behind its first waiting reason; a boundary chapter written though the partner's stored START disputes it; four of twelve checks that could not fail. Then the new value check itself stopped the dry run on 23 whole rows a far position also names, and the converter's naming was widened to match the independent pass.

**The rules the session set for the converter, by principle (mine to reverse):** a list is written whole or waits whole for step 3; the boundary case alone writes a shared chapter, and only where the chapter is the true edge both ways and the stored END and START agree; a chapter outside the position's own START to END holds its list; a series whose source is not counted in chapters waits (RM80); a list whose neighbor cannot be read waits.

### Landed: the source status and totals on every path (2026-12-15)

| Step | When (UTC) | Read back |
|---|---|---|
| The label words merged, the full gate | 09:5x | 823 tests; browser suite 34 passed, 2 skipped; `f954e71c` |
| Blue Box 250 and Project ARMS 242 ruled (`N35`) | 10:1x | `b2389d43`; no stored value changes |
| S merged, the full gate | 10:2x | 881 tests; `d426c8af` |
| The five bundles rebuilt, the system census | 10:27 | lib hash `388530f93793…` current in every bundle; `8e4ca5be` |
| The census of the live data, before | 10:35 | 2,497 lines (a first try was cut short by a network failure and discarded); `source_status_drift` 6, `source_totals_drift` 9 |
| The healer's full dry run from `main` | 10:35 | the six status rows and the nine totals, neither Blue Box nor Project ARMS |
| Deploy of the five functions | 10:42:17 | each ACTIVE; after the hourly run of 10:40 |
| `heal-source-status --status-only` | 10:42:26 | 374 derived, 6 changed (`ingest_runs` 4185) |
| `heal-source-status`, the totals | 10:42:37 | 9 totals changed on 5 series (4186); a third dry run: 0 and 0 |
| One real run (`refresh-mu`) | 10:42:51 | `ingest_runs` 4187: ok, a batch of 20; it opened flag 1167 (below) |
| The census of the live data, after | 10:45 | the two classes read 0; the violations 24 rows → 18; `ok_full` 255 → 256, `ok_no_volume` 10 → 9 (the totals); one new open `taxonomy_conflict` |

**Stored values changed, all on my yes:** `manga_status` on six series (High School of the Dead `publishing` → `discontinued`; In the Clear Moonlit Dusk, Sakamoto Days, Seraph of the End, The Summer Hikaru Died, Witch Watch `publishing` → `finished`), and nine totals that were empty (Witch Watch 270 and 30; Sakamoto Days 284 and 31; The Summer Hikaru Died 160 and 10; In the Clear Moonlit Dusk 45 and 12; Seraph of the End 163).

**The cross-check answered within the minute.** Flag 1167, `taxonomy_conflict`, The Summer Hikaru Died: MangaUpdates reads "9 Volumes (Ongoing)" where we now store `finished` from AniList (160 chapters, 10 volumes). One of the two is wrong; a research agent is reading the publisher's pages. Until it is back, that series' three healed values are the ones in doubt.

**Not read back:** the two stitched paths under a real cron run. The daily AniList refresh of 08:10 UTC on 2026-12-16 is the first; its `ingest_runs` row and the two census classes are the proof to read.

### Landed: `episode_chapters`, empty (2026-12-15)

| Step | When (UTC) | Read back |
|---|---|---|
| R merged, the full gate | 10:4x | 997 tests in 65 files; `c8824b64` |
| The five bundles rebuilt, the system census | 10:47 | lib hash `d7069e87ed1b…` current in every bundle; `e9339a9c` |
| The migration's dry run | 10:48 | names `20261215100000_episode_chapters.sql` alone |
| The migration applied | 10:48:52 | the table exists with 0 rows; RLS on, 1 policy; 10 checks; 4 indexes; anon may select, may not insert; authenticated may not delete |
| Deploy of the five functions | 10:49:08 | each ACTIVE |
| One real run (`refresh-mu`) | 10:49:18 | `ingest_runs` 4188: ok |
| Push of `main` | 10:49 | `e9339a9c` on `origin/main` |

**The converter's dry run from `main`** (`s2c/R-dry-run-final-2026-12-15.txt`; nothing written): 9,417 positions on 223 series; 6,258 lists converted to 15,567 rows (whole 12,816; the boundary case 2,751 on 2,163 lists; `afg` 9,828, `manual` 5,739); waiting 2,835 lists (a worded entry 1,664; a chapter another position names 449; outside START to END 298; an entry that cannot be counted 261; work not stored 85; its neighbor cannot be counted 75; listed twice 3) and 324 with no sentence; twelve checks ok. The rows wait for my yes and for the third blind read.

### After the third blind read (2026-12-15, 11:1x UTC)

- **The third read** (`s2c/checks/R-blind-read-rounds4-5.md`): write the rows, on four read-only counts. Run by the session (`s2c/counts/`): a boundary row whose partner waits outside START to END on that same chapter 0; a boundary on a partner with no START 0; an END written whole while the next position's START is on it 0; a whole row whose chapter another sentence names where neither pass read, about ten real ones of 44 greedy hits (reborn 43's 98 beside ep 44's "opens on the tail of 98"; beastars 20's 68 beside ep 18's `68a`).
- **The converter's last rule** (builder R, round 6, `99a0b433`, merged `de63927c`): a greedy third reading of every other position's sentence holds a list as `shared_chapter`; it only ever holds; a second check 9, written apart from it, stops the run. Bundles rebuilt and deployed 11:13:38 (`7ca4a0d8`), one real run ok (`ingest_runs` 4189), `main` pushed.
- **The dry run from `main`, the one put to me** (`s2c/R-dry-run-final2-2026-12-15.txt`): 6,132 lists to 15,263 rows (whole 12,565; the boundary case 2,698 on 2,120 lists; `afg` 9,658, `manual` 5,605); waiting 2,961 (a worded entry 1,664; a chapter another position names 580, of them 131 held by the greedy reading alone; outside START to END 298; an entry that cannot be counted 261; work not stored 85; its neighbor cannot be counted 70; listed twice 3) and 324 with no sentence; thirteen checks ok. Many of the 131 are page lists the greedy reading takes for chapters (`159 (p.1-2, 5-17)` holds a list with chapter 5): safe, and worth narrowing before step 3 so the agents are not sent lists a rule could clear.
- **Three totals verified** by a second model with a plain client (`s2c/totals/verify-2026-12-15.md`): The Summer Hikaru Died 51 (stored 160) and Seraph of the End 161 (stored 163) hold as corrections, awaiting my ruling; In the Clear Moonlit Dusk's 45 holds at medium confidence. The research agent had sent a browser-like user agent until a hook refused it: its definition now says how a page is fetched (kit:R41).
- **Two totals corrected on my yes** (11:17 UTC): `CHAPTER_SPACE_OVERRIDES` gained the-summer-hikaru-died 51 and seraph-of-the-end-vampire-reign 161 (`925aa9c6`, the bundles rebuilt in the same commit); the healer's dry run named those two totals and nothing else; deployed 11:17:52; healed (2 totals changed on 2 series); a second dry run 0; the rows read 51 and 161. A fifth deploy of the day, each after the hourly run.
- **What the day's totals showed** (`docs/PLAN.md` RM82): four of seven AniList chapter totals checked against the publisher were wrong. Of 160 closed series holding both catalogs' figures, 94 unruled ones differ.
- **Held for me:** RM78's rows (the final dry run above) and the removal of the three builders' worktrees; my last yes named call 7 only.

### Landed: RM78's rows, step 2 (2026-12-15, on my yes to calls 8 and 9)

| Step | When (UTC) | Read back |
|---|---|---|
| The converter's dry run, the same minute | 11:36:17 | 6,132 lists, 15,263 rows, thirteen checks ok: the dry run I was shown (`s2c/R-dry-run-applied-2026-12-15.txt`) |
| `convert-episode-chapters.ts --apply --expect-rows 15263` | 11:36:33 to 11:36:45 | exit 0; `ingest_runs` 4191: ok, "15263 rows from 6132 of 9417 lists; 3285 lists wait for step 3" |
| The table read from the database | 11:36 | 15,263 rows on 181 series and 6,132 episodes; whole 12,565, partially adapted 2,698; `afg` 9,658, `manual` 5,605; worked out 2,698; re-shown 0; `seq` 1 to 28. My Hero Academia 68 reads 131 partially adapted, 132 and 133 whole, 134 partially adapted |

Nothing reads the table yet. Removed on my yes, each read first as 0 commits ahead of `main` and clean: the three builders' worktrees (`agent-ab71f222…`, `agent-ac75fec7…`, `agent-a0f9595f…`) and their branches, here and on GitHub.

### Stage 2d (2026-12-15, while I sleep): three read-only or held pieces, and step 3's card for my go

- **Out now:** builder L2, the labels the table's stored words need, as one move of the baseline to `2026-12-15-rows` (four new values: "Whole chapter", "A few pages", "Re-shown", "Scan reader"; their meaning lines are the session's drafts, so its merge waits for my eye); worker W, the list of every word we use for a source's kind, its unit, and which work a series is mapped in (RM80 step 1); worker T, the 94 closed series whose two chapter figures differ, sorted by what our own data explains (RM82 step 1). None writes to the database.
- **Budgets:** L2 80 calls, W 60, T 45; about 0.5 million agent tokens.

**Step 3's card, a draft awaiting my go (nothing started).**

- **What:** the 2,961 lists that wait, read into rows; each list whole, with its neighbors beside it
- **Depth:** full for the reading (every stated row is checked or sampled), standard for the writer
- **Before the wave, built and read blind:** the step 3 writer (an episode's rows written or rewritten whole, never part; `seq` final by construction; held to a dry run's count), and a top-up of the converter for lists a rule now clears (the greedy naming holds 131 lists, many on page numbers read as chapters: narrowed first, so agents are not sent what a rule can settle)
- **The work list, from the rows on disk:** by reason (a worded entry 1,664; a chapter another position names 580; outside START to END 298; an entry that cannot be counted 261; work not stored 85, which waits for RM80 and is not in the wave; its neighbor cannot be counted 70; listed twice 3), grouped by series so one agent holds a series' vocabulary; about 180 series
- **Each agent gets:** the series' waiting lists with each one's sentence, stored START and END, its notes, and the sentences of the positions before and after; the extent words and their meanings; the finishing rule. It returns rows in the table's shape, and for every row the words it read them from. No outside source: a list its own words do not settle is returned as "needs research", with the question
- **Checks:** a script holds every returned list to its sentence (every chapter the sentence names is a row or is named as left out, and no row names a chapter the sentence does not); a blind checker reads a sample of every extent and every "needs research"; the step 4 dry run (old reading beside new) is the last gate before anything a visitor sees moves
- **Lineup, to settle with me:** workers one series a piece (about 180), on the model the trial shows reads these sentences reliably at the least cost; a trial of 12 series on two models first, its rows read by the session
- **Estimate:** the trial 0.15 million agent tokens; the wave 1.5 to 2 million; two sittings. The week stands at 52 % used, Fable 75 %
- **Stops:** the trial's error rate above 1 row in 20 stops the wave for a better brief; no row is written before its dry run is put to me

### Stage 2d, as it ran (2026-12-15)

| piece | calls | tokens | what came back | kept in |
|---|---|---|---|---|
| L2, the labels the table's words need | 61 | 0.14 M | one move of the baseline to `2026-12-15-rows`, four new values; green at `385b731a`, pushed, its merge held for my eye | the branch `worktree-agent-aa8982c5…` |
| W, the words for a source's kind, unit and mapped work | 38 | 0.16 M | 215 rows: stored words, code words, a visitor's words, the 132 series that do not fit the simple case, the overlaps | `docs/restructure/2026-12-15-rm80/` |
| T, the sort of the totals that differ | 23 | 0.11 M | 98 series: 51 explained by what we hold, 47 for research, ranked | `docs/restructure/2026-12-15-rm82/sort/` |
| RM82 wave 1, four research agents, two series each | 36 to 40 each | 0.12 to 0.17 M each | eight verdicts: six corrections proposed, two honest gaps | `docs/restructure/2026-12-15-rm82/wave1/` |
| the verifier, a second model, a plain client | 30 | 0.16 M | five APPLY, one HOLD (a scope call), two "no change" agreed | `wave1/verify-2026-12-15.md` |

No stored value changed in stage 2d after RM78's rows. The research agent's definition gained a trap from the wave: a catalog's chapter figure is not the publisher's count until read against it.

### Landed: the labels' move and six ruled totals (2026-12-16, on my yes to calls 10 to 12)

| Step | When (UTC) | Read back |
|---|---|---|
| L2 merged, the full gate | 00:5x | 1,055 tests; browser suite 34 passed, 2 skipped; `eca21f15` |
| Six entries in `CHAPTER_SPACE_OVERRIDES`, the bundles rebuilt, the system census, the full gate | 01:00 | lib hash `43474426b07e…` current in every bundle; `7be1b54f` |
| The healer's dry run | 01:00 | the six totals and nothing else: 111 → 97, 191 → 167, 127 → 123, 54 → 49, 97 → 83, 367 → 346; no status would change |
| Deploy of the five functions | 01:00:39 | exit 0; after the hourly run of 00:40 |
| `heal-source-status` | 01:00:41 | 6 totals changed on 6 series (`ingest_runs` 4206); a second dry run 0; the six rows read back |
| One real run (`refresh-mu`) | 01:00:52 | `ingest_runs` 4207: ok |
| Push of `main` | 01:01 | `7be1b54f` on `origin/main` |
| The census of the live data | 01:0x | `label_outside_list` 0 (it reads the new table's five columns now); `source_status_drift`, `source_status_untold`, `source_totals_drift` 0; `ruling_violation` 1, Detective Conan 1223 as before |

**Stored values changed, all on my yes:** `total_chapters` on six series. Ten totals are now ruled against the publisher's numbering since 2026-12-15; 39 of RM82's 47 remain for research.

