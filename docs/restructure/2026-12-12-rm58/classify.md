# RM58: how an episode is classed canon, mixed or filler, proven before it is built

Written 2026-12-13 on sean-m1 by the session (Fable 5.2), before any worker runs. Nothing has run: this is the
plan, and it waits for my go on the card.

My words, 2026-12-13, on the note the last session left about why a tag is earned: "i was just kind of
speaking i want to make sure we evaluate all these rules like this of what classifies canon vs mixed vs filler
and how it incorporates source or types or whatever other data that is relevant, and just having autoamted
rules in plae that when we encounter an area where we're not sure how to define an episode that we decide if we
need to add more data types to help with classifiaitons or improve the rules or evaluate what rules are in
place, so yes i want to do a pass where we can try to make sure we have sound logic in our classifications and
if that requires like a lofi artifact research pass and whatever else we do to get the most optimized and sound
structure in how we map our data".

So the next page is not a show of the structure in `model.md`. It is the answer to one question, on real
episodes: **given what an episode is made of, what is its type, why, and what happens when we cannot say.**

My go, the same day, with what to keep in mind: "Ready to proceed with your plan, and just keep in mind as
you're evaluating, like, part of what we identify is if, like our labels substantial, sliver, load bearing,
like those are probably not the best labels we need to use. So as we scan the data, pull it in, like also come
up with strategies on what are appropriate labels and classifications, and how we actually build the data
structure and hierarchy, if we need to add more change labels or remove or combine or whatever else. Just be
flexible to whatever the data says. We can build an optimal shape around it, and also allow for room for
potential shapes that we haven't identified. And so when we do come across other things that we need to
classify as shapes, we have a way to recognize that and make sure that we can incorporate it into our system
too."

What that changes in the plan: the workers' lists of words are for sorting only. Each records the measure
words my rulings and the field actually use, beside the nearest provisional word, and lists every shape the
parts model describes badly. The labels and the hierarchy are proposed from those lists after the wave, and
the page shows them with their counts. "A shape we have not seen" becomes a lane of its own in the table.

## Where this starts from (read 2026-12-13)

- The type is decided today by prose: `T26` to `T31`, with `T7`, `T8` and `T11` behind them, applied by a
  research agent's judgment and pinned by my rulings. No function works a type out. Two pairs of those rules
  pull against each other on stored rows (`T7` and `T28` on claymore 26; `T8` and `T28` on
  fist-of-the-north-star 130), and `T28` is broken by its own rows (one-piece 214, 216, 319)
  (`q12/fam-T/findings.md`).
- `model.md` proposes an episode as parts, and says the type "is worked out from its parts and its standing".
  It does not yet say how. The fit's check that the type comes back unchanged is weak by its own account: most
  facts were seeded from the stored type, so the rule was tested only where an annotation overrides the seed
  (`model/fit/findings.md`).
- The case law is large: 902 episodes in 84 series carry a pinned type
  (`scripts/ingest/lib/rulings/episode-types.ts`), each block with its reason in a comment; 3,538 annotations;
  361 verdict files.
- 604 stored episodes fit the six-fact sketch two ways, or meet a word it lacks, or are stored faults.

## What the pass answers

1. **One decision table.** Every combination of an episode's facts leads to exactly one of: canon, mixed,
   filler, or "cannot say yet" with its cause. Each outcome carries its reason as a short fixed sentence (why
   mixed; why filler with a canon scene noted), so the reason can be shown.
2. **Is the type doing two jobs?** The rules mix two questions: is this from the source (what it adapts, how
   much), and does the story depend on it (`T28`'s "job" and "load-bearing", `T30`'s load-bearing node,
   `side_story`'s "outside the mainline", a recap that "progresses nothing"). My example, the canon one-shot
   that changes nothing, is the case where the two answers differ. The pass tests keeping them as two facts,
   with the type and a skip note each worked out, against folding both into the type as today.
3. **The words that carry weight.** "Substantial", "sliver", "load-bearing", "sole adaptation": what each
   rests on (a share of runtime, of plot, of chapters), whether a script can read it from a stored fact, and
   which stay a researcher's judgment with a quote behind them.
4. **When we cannot say.** The lanes an undecided episode falls into, drawn from the real undecided rows and
   not invented: a fact nobody researched, a word the lists lack, a case no row of the table covers, two rows
   that both fit, two sources that disagree with no ruling. Each lane gets a home (a research queue, a word
   proposal, a rule proposal put to me) and a census count.
5. **What else should feed it.** The facts stored or stageable that the type does not use today and could:
   the sources' own labels (Anime Filler List, Anime Filler Guide) and where they split, the format, the
   series' source kind and relation, arcs, correspondence, air dates.

## How it is proven

Three proofs, each a script in this folder's `classify/`, none touching the database or the app:

1. **Total and exclusive, by enumeration.** The lists of words are short and closed, so every combination is
   generated and run through the table: each must land in exactly one outcome. A combination with none or two
   fails the proof.
2. **Against my rulings, blind.** Workers read each ruled block's reason, its annotations and its verdict into
   facts, with the words quoted, and are not shown the table. The script then works the type out and sets it
   beside what I ruled. A difference is one of three: the table is wrong, a word is missing, or two of my
   rulings treat one shape two ways. Each kind is listed for me.
3. **Against every stored episode.** The fit's mapping, with the facts no longer seeded from the type where
   the cases proved a better reading; the count of episodes with a worked-out type, with "cannot say", and by
   lane.

## Lineup

Depth: standard. Five read-only workers at once on Opus 5.5 at high; the session writes the table, the proofs
and the page; two checkers on Opus 5.5, blind, over every difference and a sample of agreements.

| piece | who | what |
|---|---|---|
| table v0 | session | the decision table from `T26` to `T31`, `T7`, `T8`, `T11`, `A44` and `model.md`, each row citing the rule it comes from; the lists of words tried on ten ruled blocks before any brief goes out |
| cases-a, cases-b, cases-c | worker, Opus 5.5 high | the 84 series with pinned types, 28 a worker: each block read into facts with quotes, blind to the table |
| field | worker, Opus 5.5 high, web | how the lists and wikis readers lean on define canon, mixed, filler and "anime canon", and how each treats a recap, a canon scene inside filler, a side story, a studio ending, an author-supervised original; whether any keeps "from the source" apart from "the story depends on it" |
| edges | worker, Opus 5.5 high, live data | every stored episode today's rules cannot decide or decide two ways (the 604, the census queues, the two lists' unruled splits), each sorted by what kind of not-sure it is |
| proofs | session | the three scripts above, and the differences listed |
| check-1, check-2 | checker, Opus 5.5 high | every row where the table and a ruling differ, and 60 agreeing rows, read against the reason and its sources |
| page | session | below |

Briefs are written with the kit's `skills/orchestrate/briefs.md` open: the workers read a frozen copy; every
command a brief hands out is run once by the session first; each list of words is tried on a sample and each
word defined; a sample a figure rests on is listed in its rows.

Estimate: 110 minutes; 1.2 million agent tokens; the session's window from 22% to about 36%. Basis: the model
wave's three workers took 9 minutes and 0.38 million; question 12's four checkers 8 minutes and 0.57 million;
the first page a session-hour.

## The page

Lo-fi, built as the first page was (`page/build.py`, the kit's page kit, rows pulled read-only by
`tools/q.mjs`), in `page2/`, published to a private artifact and opened in my Chrome after it is rendered at
my widths in both themes.

- An episode picked from a list of real ones, shown as its parts; the type and its reason worked out beside
  what is stored today
- Switches on a part (what it adapts, how much, how it is treated) and on the standing, so the type and the
  reason move as I change them
- The decision table itself, readable, each row with the rule it came from and a real episode
- Where the table and my rulings differ, grouped by kind, each with the two readings
- The lanes for "cannot say", with their counts and examples
- The two-facts question (from the source; the story depends on it) drawn both ways on the same episodes:
  claymore 26, one-piece 214, a canon side story, a recap with new canon
- Calls 3, 4, 5, 7 and 12 of `ANSWERS12.md` on their stored examples, and the About link options, as the
  third pass already planned
- My calls, numbered

## What is mine

- The thresholds and the two-facts question, on the page
- Each difference between the table and a ruling of mine: the ruling stands until I say otherwise
- The look of anything the page proposes for the app

## What follows my rulings

The table becomes typed records and one function in `scripts/ingest/lib/` (`P2`), the T family is brought
level with it through `/add-rule`, and the census gains the lanes. That is wave 4b, with the fact model.


## Wave 0, as it ran (2026-12-13, 00:25 to 00:50 PST)

- **A frozen copy** of the repo at `500ca5d8` for every reader (`git archive`), in the session's scratchpad.
- **Inputs saved once by the session**, read-only: `episodes` (20,365 rows), `episode_annotations` (3,538),
  `chapter_anchors` (9,415), `series` (375), each "rows n of n"; the census (`audit-ui-truth.ts`, read-only
  since wave 4a), 737 lines; and the typing rulings exported from
  `scripts/ingest/lib/rulings/episode-types.ts` by `classify/scripts/export.ts`: 154 blocks, 84 series, 944
  episode pins (501 filler, 309 canon, 134 mixed).
- **Three slices**, a series kept whole, balanced by the length of the reasons (`classify/scripts/slices.py`):
  a, 27 series, 45 blocks, 429 pins; b, 28, 55, 239; c, 29, 54, 276. Each block carries what is stored on
  its episodes; the notes are looked up an episode at a time (`note.py`).
- **The lists of words tried on nine blocks** before any brief went out (fist-of-the-north-star twice,
  fairy-tail, kenichi, twin-star-exorcists, beelzebub, kinnikuman, chrono-crusade, record-of-ragnarok): they
  held with one word added, `echoes` (a part that follows a thread of the source without adapting its
  scenes: chrono-crusade 17). What the nine showed of the measures in use: minutes ("~21 of ~22 minutes",
  "canon to ~14:05"), pages ("ch 380 pp.22-end"), scenes, whether another episode adapts the same pages,
  and whether the beat matters to the source's story. `T28` already says "size is not the test".
- **Every command a brief names was run once by the session**: `q.mjs` (the four pulls), `fetch.mjs` (one
  page, a 200), `rowcheck.py` with `q: 12` (ok), `note.py`, and `casecheck.py` on a hand-made line (its
  checks passed; only coverage was short, as it should be).
- **The briefs** are `classify/briefs/`: `shared.md`, `cases.md` (one text, the slice's letter filled in),
  `field.md`, `edges.md`. The week's usage read 21% before the launch.
- **Wave 1 launched 00:50 PST**: five workers at once on Opus 5.5 at high.

## Wave 1, as it ran (2026-12-13, 00:50 to 01:00 PST)

Five workers at once, none refused; 0.79 million agent tokens where 0.9 was set (147 to 170 thousand each);
21 to 42 calls where 60 to 70 were set. Every check ended `ok`. Their replies are each folder's `findings.md`,
taken from the transcript by `classify/scripts/keep.py`.

| worker | what it wrote | headline |
|---|---|---|
| cases-a | 88 groups over 429 pins | the type is mostly decided by whether anything is adapted at all; size is given on five scales |
| cases-b | 103 groups over 239 pins | weight is ruled apart from size: "2m30s of a ~16-minute body" is a sliver, one closing scene is "weight: SIGNIFICANT" |
| cases-c | 123 groups over 276 pins | eight kinds of fact decide; 89 of 177 parts have no stated amount; page ranges measure the chapter, not the episode |
| field | 83 rows, 24 pages | the two filler lists fold "not from the manga" into "does not matter"; three fan wikis keep the two apart and judge scene by scene |
| edges | 2,442 episodes in 8 kinds | 1,904 are a canon default nothing classified; 538 real edges |

Found on the way, each read at its source by the session:
- **Fifteen reasons in the rulings file are cut off mid-word** (ten at 823 characters, five at 813):
  `scripts/ingest/lib/rulings/episode-types.ts:1128` ends "An origina". The cut is in the file, not the export.
- **42 pins are superseded by a later block** for the same episode, 35 of them to another type; the file
  resolves them in order, later wins (`EPISODE_TYPE_OVERRIDES`), so 902 pins are in force of 944 written.
- **Not reached by the field worker:** Japanese Wikipedia's アニメオリジナル (404: no article at that title), and
  the canon pages of Narutopedia and the Fairy Tail Wiki (no page at "Filler" or "Canon"). Each is settled by
  my naming a title to try.

My words while it ran, 2026-12-13: "yes and all previous rulings i made may need to be re-examined or
reconsidered which i think as we define the rules helps make it so the data can surface that, but ya as we
define more we'll need to make sure what we already ruled on respects the new logic and rules and whatever
else we put in placce". What it adds: the list of rulings the table does not reproduce is kept as a standing
count, run again whenever a rule changes; each one is put to me before it changes.

## The table, first proof (the session, 01:05 to 01:25 PST)

`classify/scripts/table.py` holds the proposed facts, the table and both proofs; `merge.py` joins the three
slices and marks the pins in force; `behind.py` counts what stands behind every stored type.

- **Total and exclusive:** 60 combinations of the three summary facts, each on exactly one row: canon 18,
  filler 18, mixed 6, cannot say 18 (a fact missing 16, no row 1, no parts 1).
- **Against my rulings, 902 pins in force, before any checker:** 715 the table works out the same; 24 differ;
  110 cannot be worked out because the reason leaves a needed fact unsaid; 23 name one part of a mixed
  episode; 23 are confirmations with no content; 7 fall where no row covers them. Of the 739 it can decide, it
  agrees on 715.
- **Mixed is where the facts are missing:** of 126 pinned mixed, 25 agree outright.
- **What stands behind all 20,365 stored types** (`behind.json`): 17,123 a list's label alone, with nothing
  recorded of what the episode is made of (589 of them mixed); 1,904 a default; 902 a ruling of mine; 436
  undecided for another reason.
- The mapping from the workers' words to the proposed facts is the session's, written in `table.py`; two
  blind checkers read every difference and a sample of agreements before any of this is leaned on.

## Wave 2, as it ran: two blind checkers (2026-12-13, 01:30 to 01:42 PST)

Two checkers on Opus 5.5 at high, given each group's facts in the proposed words and nothing of what the table
made of them; 0.40 million agent tokens (0.3 was set); 23 and 31 calls where 70 were set. Their verdicts are
`classify/check-1/` and `check-2/`; `classify/scripts/recheck.py` runs the table again on their facts and
writes `proof2.jsonl`.

| | groups | facts hold | corrected | a fact nobody stated |
|---|---|---|---|---|
| check-1: every group not agreeing outright, and 30 with a fact unsaid | 68 | 7 | 58 | 3 |
| check-2: 60 agreeing groups, every mixed one among them | 60 | 19 | 37 | 4 |

- **The facts were corrected often; the type held.** On the 60 agreeing groups (137 episodes), 128 episodes
  still come out as I ruled on the checker's own facts, 6 moved to "differs" and 3 to "cannot say".
- **What was corrected most:** a part left out (the workers described the source share and often not what
  carries a filler episode), `elsewhere` put on a chapter two episodes share where each has its own pages, and
  `how` and story-weight words my reasons never state.
- **After the checkers, 902 pins in force:** 737 the table works out as I ruled; 24 differ (17 groups); 107 a
  needed fact is unsaid; 24 confirmations with no content; 10 name one part of a mixed episode. Of the 761 it
  can decide it agrees on 737.
- **Older rulings are where it differs:** ruled before 2026-09-04, the day of `T28`'s sliver clause, 22 differ
  of 569; from that day, 2 of 192.
- **128 of 295 groups were read twice.** The other 167 are one reader's facts.

## What the pass found

1. **"Substantial", "sliver" and "load-bearing" each stand for more than one measure.** My reasons measure a
   part by minutes, by pages of its chapter, by scenes, by whether another episode adapts the same pages, by
   whether the story moves in it, and by whether it carries the episode. "Sliver" appears in 36 groups and is a
   ruling that a piece does not count, never a size: 2m30s of a 16-minute episode is a sliver, and one closing
   scene is "weight: SIGNIFICANT". Half the parts carry no stated amount at all.
2. **The type is decided by few things.** Whether anything is adapted at all decides most rulings; then who
   stands behind the material; then, only where a source part and an original part meet, whether each counts.
3. **Five facts a part carry it, each one question** (the proposal on the page): where it comes from; whether
   this episode is where that material is adapted; its role in the episode; its weight in the story; how it is
   treated. Who stands behind it is a fact of the episode. A length is kept as a number and is never a label.
4. **Two readings of when a source scene counts, both run.** Counting a whole scene whenever it is adapted
   here: 737 agree, 24 differ, 107 cannot be worked out. Counting it only when the story moves in it (`T28`'s
   own sentence, "size is not the test"): 725 agree, 15 differ, 120 cannot be worked out, because my reasons
   rarely say whether the story moves. The second is closer to how I ruled and asks research for one more fact.
5. **The type is doing two jobs.** The two filler lists fold "not from the manga" into "does not matter"; the
   One Piece, Dragon Ball and Detective Conan wikis keep the two apart. The page works out a second answer,
   "does the story need it", from the same parts; on most rulings it reads "not recorded".
6. **Mixed is the weak class.** Of 126 pinned mixed, the facts as recorded reproduce 25 before the checkers;
   589 more stored mixed rows rest on a list's label with nothing recorded of why.
7. **17,123 of 20,365 stored types rest on a list's label alone**; 1,904 on a default nothing classified; 902
   on a ruling of mine; 436 are undecided for another reason (`classify/behind.json`, `edges/kinds.jsonl`).
8. **What two blind readers found hard to apply** is on the page under "The words": scene against moment
   first, then "the story turns on it", "outcome changed", "as written", "the author's outline".
9. **In the rulings file itself:** 15 reasons cut off mid-word; 42 pins superseded by a later block, 35 to
   another type, with nothing marking the older one; 24 pinned episodes whose reason only confirms; pins whose
   own block's reason concludes another type (sailor-moon 167 and 168, rosario-vampire 14, railgun 15 to 24).
10. **Faults in what is stored, found on the way:** 23 rows where Anime Filler Guide says filler sit at the
    canon default and no census class lists them (eyeshield-21, kenichi, tougen-anki, twin-star-exorcists);
    shounan-junai-gumi 1 to 5 are stored mixed with nothing behind them; blood-blockade-battlefront 12 is
    filler with an anchor and the census's `anchor_on_noncanon_row` does not see it.

## The page

https://claude.ai/artifact/RrW5sPto4suQ2xorSWEaTo, built by `page2/build.py` on the kit's page kit.

- What it shows: any of the 295 ruled groups as its parts, each part's five facts on switches, the type and its
  reason worked out beside my ruling, the second answer, the table as a grid, the words with what my rulings
  call each today, the tally under either reading, what stands behind every stored type, the lanes for "cannot
  say", who keeps the two answers apart, the shapes the facts met, my calls.
- What stands behind it: the page's working-out is `page2/scripts/logic.js`, compared with the script's on all 295
  groups under both readings (`page2/scripts/logic-test.mjs`: 0 differ); the smoke run presses every control
  (`scripts/probe.js`, PROBE ok); rendered at 1280 and 390 px in both themes and read by the session
  (`scripts/shots.mjs`).
- Not read back: the published copy in a browser. Not judged by anyone: every word of the proposal. Mine.

| round | what changed | my words |
|---|---|---|
| 1 | first publish | |

## My calls

Numbered so I can answer by number. Each is on the page.

1. **The five facts and their words.** Recommended: keep the five; rename on the page whatever reads wrong.
   The weakest pair is "a whole scene" against "a moment".
2. **When a source scene counts.** Recommended: only when the story moves in it, with "not known yet" sent to
   research. The other way: whenever it is adapted here, which needs no new fact and differs from me more.
3. **Two answers kept apart.** Recommended: yes: the type says where the material comes from, and "the story
   needs it" is its own answer, shown beside it. The other way: one label, as the two lists do.
4. **A recap counts for nothing and what is new decides** (question 12's call 12). Recommended: yes;
   fist-of-the-north-star 57 becomes canon with its recap noted, and detective-conan 128, 1000 and 1001 go to
   research for what is new in each.
5. **The source's events with another outcome.** the-promised-neverland 23 is mixed for it and soul-eater 36
   is canon with it. Recommended: one rule, mixed when the changed event is one the story turns on.
6. **An original episode that only bridges the story** (chrono-crusade 5, 7, 11, 12, ruled mixed).
   Recommended: filler, with the bridge said by the second answer.
7. **"Cannot say yet" on screen.** Recommended: the stored type stays, marked, until the fact is recorded;
   never a dash where a list's label exists.
8. **Mixed on a studio original** (70 stored rows). Recommended: retired there; the rows go to research.
9. **The rulings the table does not reproduce** (24 episodes, 22 of them ruled before 2026-09-04).
   Recommended: looked at again in one sitting, each shown before and after; and the count kept as a census
   class that is run again whenever a rule changes.
10. **Words still open:** a frame; first here against only here; what an original episode does for the story.
    Recommended: decided with call 1, after my look.

## What the session fixes without a ruling each

- The 15 cut-off reasons restored from their verdict files, and the cut found and ended
- A superseded pin marked as superseded, so one episode has one pin in force that a reader can see
- `anchor_on_noncanon_row` reads loose series too (question 12's call 4 already ruled the direction)
- A census class for an Anime Filler Guide label under a canon default (the 23 rows)
- shounan-junai-gumi 1 to 5 listed for research

## What the briefs got wrong, for the next run of this kind

- The checkers' reader of a case cut each episode's notes at 1,800 characters; six corrections rested on words
  past the cut, and both checkers wrote a full reader of their own. A tool handed to a checker shows its source whole
- The cases brief asked for "parts" and the workers set down the source share first; what carries a filler
  episode was often left out. The brief names the carrying part as the first to write
- "Also elsewhere" was read off chapter numbers; four groups whose episode has its own pages were marked
  elsewhere. The word is defined on scenes and pages, with the two-episodes-one-chapter case said
- The export handed every pin, the 42 superseded ones among them, as if in force
- No mark for a hand named and refused: the workers had `who` and `act` and nowhere to say which way I ruled

## Cost

- Agents: 5 workers 0.79 million, 2 checkers 0.40 million, the lessons audit 0.06 million: 1.25 million where
  1.2 was set
- Time: from my go to the publish, about 105 minutes where 110 was set
- The session's window: from 22% to 50% where 36% was set. The cause: the kit's gate ran five times for the
  lessons check-in (a size rule, a headline's form, two pair keys), and wave 0's tools were written here

## The labels page (2026-12-13, after my look at the first page)

My words on the first page: "On the artifact, this is too hard for me to understand. I think where we need to
start is to list out every single label and identifier we use to classify our data and give just a very concise
description of what it classifies if the labels or identifiers are similar categories or groups, make sure to
have them groups. But I just want a single page focused on that ... any potential suggestions you have in terms
of maybe what isn't currently a label, but we need to add ... alternative names to existing labels ... if
there's anything you think we should remove as a kind or data type, like that is also its own section like
within the group." My example: "We should probably have a kind that is recap, just like we have one for movies.
And then within recap, it can have different classifications. It could be filler, it could be canon, or it
could just be recap with nothing else, and then or mixed ... a toggle ... If a recap does include any canon
material, then if they wanted to toggle it off, then they wouldn't be able to because there's canon. So we
display it as like canon/recap." On levels: "like level 1 labels, and then, you know, like level 2 labels,
level 3 labels, if that's even necessary". On a word: "we have this word like an original episode. I mean,
that's confusing. Is original to what the studio created, so it's filler, or is it original to the canon?"
And on the ten calls: "I don't know if there's, any calls that we can necessarily address just yet."

So the ten calls above wait. The labels come first.

https://claude.ai/artifact/AKpssj8jHddwkfYWwa98dp, built by `page3/build.py` on the kit's page kit, from
columns `page3/scripts/pull.sh` reads (read-only), the session alone, no agents.

- What it shows: 119 labels in 29 lists, in six sections (an episode; what it is made of; where the reader
  is; a series; a related work; where a value came from). Each label: the word as stored, what it says in a
  few words, how many rows carry it, other names to consider. Under each list: what is missing, and what could
  be removed or merged. Then three short panels: one word with three meanings ("original" and "anime-only"),
  recap as my example with today's counts, and a four-level shape to react to (kind, type, how much is canon,
  notes).
- What stands behind it: every count is counted by the build from rows pulled 2026-12-13, and the build stops
  on a stored value the page has no line for (it stopped once, on the related works' relation words, and the
  lines were added); the smoke run presses every filter and counts the labels drawn against the data
  (`page3/scripts/probe.js`, PROBE ok); rendered at 1280 and 390 px in both themes and read by the session.
- The words a label "says", every other name, and the lists of what is missing or could go are the
  session's, for my eye. Not on the page: the census's class names and the flags' kinds, which sort problems
  and not data; the words of the rulings' own maps.
- Found while counting: recap lives in three places (the kind on 1 episode, a note on 29, a related work's
  kind on 72); the same four kind words are stored as three lists; `anime_only` on a parallel telling is a
  third sense of anime-only.

| round | what changed | my words |
|---|---|---|
| 1 | first publish | |
| 2 | each list is a table with my recommendation in its last column: keep, rename, split, replace or retire for a label (82, 27, 4, 4, 2 of 119); add or later for a thing missing (16, 3); do it for a thing to remove or merge (17). A switch shows only what would change. The tables fit their panel at 1280 px (measured: 0 of 48 wider than their box) and scroll sideways at 390 px | "can you also include youre recommendations to any of the proposed names, missing, or remove/merge/ or adds? maybe like a far right oclumn or whatever you decide" |
| 3 | the last card is the whole recommended structure: 23 questions in 6 blocks where there are 29 lists today, each with its values and the stored words that land in it; the build stops on a stored label with no place in it. Then what goes away, and six examples read together | "like the bottom section if yo uhave just a complete recommendation for how our structure should be completely re-ordered and remapped in an optimal way can you show what that is, like as it's own card iguess"; "or is that what the bottom is?" |
| 4 | my two renames: Kind is Format again (so `tv` stays), Place is Order with Watch order and Story order, and Counted and Listed stand as their own answers. Every value on the structure card now says what it means. Added from what AniList gives for the 1,724 works we hold (read 2026-12-13): the formats ONA (153 works) and TV short (14), which we have no word for, and the statuses Hiatus and Cancelled. "Research" is no longer a source on the card; a value corrected against its source gets its own mark | "okay i like your proposal ... for kind lets change it to format ... lets change palce to order and for the values watch order, story order"; then a question on each block (what each From, Treated and Story weight value is; what "counts" means when the type is filler; whether Standing should be Ruling; whether Fandom, Reddit or a forum is a source and how a source we corrected is marked; what the continue words add to the chapter number; what None means for a source; whether hiatus is a status; whether a locked value and a locked series differ; what Parent means; what a parallel telling is), "is there potential misses we still have", and a pasted list from another tool of formats and related works to weigh |
| 5 | every one-line description is asked as a question, on the 26 questions of the structure card and on the 29 lists above it ("Where was it read?", "Where does an episode's story come from?"); the build stops on one that is a statement | "for the framin of the values, can you frame them as a question instad of a statement ... instead of where it was read, it'd be Where was it read?" |
| 6 | "Listed" is "In the episode list", a yes or no, and Counted is a yes or no too. A work that is not in the list by default keeps its watch order, so a view by watch order can still slot it between episodes | "so im having trouble of difference between in the list vs beside the list?"; "yes change it i believe and what if its not in the episode list, but is part of the watch order, then we can have a way to toggle or trigger that in the UI if we wish? and even if its not in the episode list, we can still put it between episodes if the right toggle is on or users are trying to view by watch order" |
| 7 | Counted and In the episode list become one answer, "Place in the series", with three values: Numbered episode, Between episodes (in the list, with a number such as 12.5 or none, outside the total), Related work. The two yes-or-no answers allowed a fourth state that cannot be: a numbered episode that is not in the list | "so what is the difference between counted and in the episode list then?"; "yes that makes more sense -- and for the in the list, unnumbered (or do we have a better name cause sometimes its like decimal point or .5 or liek a fraction or something else) but yes this is good lets change it" |
| 8 | on my "otherwise i think the other options are good" (read as yes to the open points but the name of Series to series): the two Standings are "Canon status" and "Certainty"; "Counts" is "Affects the type", worked out and not stored; a lock is on the series only, so Certainty has three values; "Confidence" and a "Re-edit" relation are added. On my own words: "Main story" for "Part of the story", and "Series relation" for "Series to series" | "for story weight maybe use Main story instead of Part of the story ..."; "for series to series not exactly clear, should we name it series relation, series continuity, any suggestions here? otherwise i think the other options are good" |
| 9 | published for my look, and committed only with round 10, on my word: yes to six of the seven points below (anime-first as a relation with Anime as the source type; "Added by the studio" and "Not animated yet"; Another work with its name and medium; "Recap of earlier episodes"; "Minor changes" and "Different events"; Story weight at three values) and "None" kept for the source status. The two blocks I found unclear are rewritten: "Material that is not in the source" (Accepted as canon by the author, the studio or the fans; Credited, not canon; No longer canon), each with a stored example read 2026-12-13 (black-clover 130 to 157, beastars 44, boruto 221 to 281, black-butler 37, world-trigger 49 to 63), and a parallel telling as two questions, an arc's and an episode's | "can you help me understand these better the naming and values make it a little unclear for me"; "so yes to all 7 except for source status just keep it as none"; "also dont need to merge and publish just yet just update the artifact lpeae so i can quickly look at it then i will confirm when agree and we can update and push/commit/merge then" |
| 10 | "No longer canon" is "Rejected later"; rounds 9 and 10 committed and pushed on my confirm | "for the no longer canon, i think its more accurate to say rejected as canon, or something liek that or any other suggestions, otherwise i think this is in a great shapre now ... if all is good then lets confirm the commit push" |

Put to me in the reply of 2026-12-13 after round 8, each with the session's recommendation (answered in round 9: yes to all but the last, where "None" stays):
- **Anime-first moves to "Relation to its source"**, as its third value beside Adaptation and Parallel telling (the 39 series with no relation today are the 39 stored `original`), and "Source type" says Anime for them. A manga made after the anime adapts the anime and is not its source.
- **"Anime-only" as a From value becomes "Added by the studio"**, so the word is never read as canon on an anime-first series; chapters the anime has not reached are "Not animated yet".
- **"Another work" stays one value** with two sub-values: the work's name and its medium (novel, game, film).
- **"Earlier episodes" becomes "Recap of earlier episodes".**
- **"Changed" becomes "Minor changes" and "Departs" becomes "Different events".**
- **Story weight keeps three values**: Turning point, Main story, Side story.
- **Source status "None" becomes "No separate source".**

The earlier open points, as they stood before round 8 (kept for the record):
- **"Standing" is used twice.** For who stands behind an episode: "Canon status" (my own suggestion, "Ruling", is already the word for a decision of mine). For how settled a value is: "Certainty".
- **"Counts"** would be worked out, not stored, and named "Affects the type": a part affects the type when it is adapted only here and the story moves in it.
- **A lock is a fact of the series**, kept apart from how a value was settled, so a derived value in a locked series is locked without being ruled.
- **"Series to series"** named "Related series".
- **The pasted list** (another tool's, a lead and not a source): ONA and TV short hold and are added; OAD is an OVA sold with a manga volume and stays OVA; music video, trailers, commercials and creditless openings are not episodes; pilot, prologue, epilogue and bonus are roles the Story weight and the notes already say; cour and arc are a later question of how a season is split; manga, novels, drama CDs and live action are not works this catalog lists.
- **Possible misses the session named:** a re-edit of another series (One Piece Log, Dragon Ball Kai) as a label of its own; an arc name on an episode, for every series; research's confidence (high, medium), which no stored value keeps; a split season (a cour or a part).

**Where the labels page stands (2026-12-13):** agreed in words, nothing built. The structure is 28 questions in 6 blocks, written as data in `page3/build.py` (`STRUCT`), which also holds every stored label, the session's recommendation on each, and the check that every stored label has a place. The next piece, in a new session, is the evaluation in the settled words: the state home's pick-up says its parts.


## The evaluation in the settled words (2026-12-13, a new session)

My words closing the labels page: "do our eval with all the settled words and make sure we map all the data properly
removed old logics and words etc". My go on the plan card: "yes proceed as reocmmended". Parts (a) and (b) ran;
part (c), the builds, is wave 4b and gets its own card after my answers. Nothing in the data, the rules or the code
has changed.

**Plan card, as shown**
- Depth: standard, read-only, one page for my eye
- Lineup: the session (the map script, the page); 2 workers on Sonnet 5.5 (where each old word is read: the app, the
  pipeline with the database's rules); 1 blind checker on Opus 5.5 (the page's numbers against the stored rows)
- Estimate: 90 minutes, 30% of the session's context, 0.5 million agent tokens

**What was made** (`page4/`)
- `build.py`: runs `page3/build.py` up to its own checks, so both pages name a label the same way; holds the map,
  one line a stored label; stops on a label with no line, on a question or a value the structure does not have, and
  on targets that do not add up to the rows that carry the label
- `map.jsonl`: the map as data, the handoff to wave 4b: a line a label, its targets, who places its rows
- `sites.json`: where the old words are read, a row a stored column
- `scripts/probe.js`, `probe-run.mjs`, `shots.mjs`, `mid.mjs`: the smoke run and the renders

**What the map says** (counted from rows pulled 2026-12-13 by `page3/scripts/pull.sh`)
- 113 stored labels: 30 keep their word, 49 renamed, 11 move to another question, 7 split, 14 left as AniList
  gives them, 2 retired; and the 6 words my rulings use
- A script places 108 whole; 2 need each row read (divergence, side_source); 3 need a repair first (parity, none,
  publishing on an anime-first series)
- Of the 28 questions, 5 start with no row: How much is canon, Place in the series, Adapted, Confidence, Differs
  from its source; 28 values are new
- Not split yet: divergence (845: 430 on a canon episode, 282 on a filler one, 133 on a mixed one); manual on a
  chapter position (4,819) and on a continue point (899), Researched or Ruled; none on 57 series with a source

**Found while mapping**
- 31 notes on an episode that has no row (one-piece-log-fish-man-island-saga 16, we-never-learn-bokuben 10,
  to-love-ru 5), and 59 chapter positions the same, in 14 series. CORRECTED the same day (`wave4b.md` ▸ "As it
  ran"): both are states the census already lists under `A42`, not new faults
- 2 chapter positions on a filler episode: blood-blockade-battlefront 12 and my-dress-up-darling 13. CORRECTED: the
  census had listed my-dress-up-darling 13 and missed blood-blockade-battlefront 12, on a series it skipped
- 4 continue points with a source and no kind; outlaw-star, anime-first with a publishing source; 11 parity rows
- The database allows words no row carries, which the labels page, counting rows, did not list: source types
  manhua, doujinshi, web_novel, novel, other (`supabase/migrations/20260826000000_source_kinds.sql`, each with its
  handling in `scripts/ingest/lib/rulings/source-kinds.ts`); `source` on a continue point; `ruling` on a related
  work's origin; `locked` on a series; `hiatus` on the anime's run
- An episode row's `minted_by` is also the word that says which writer may delete the row (`G57`,
  `scripts/ingest/lib/minted.ts`): a rename there moves that rule's words with it

**Where the old words are read** (the two workers; the session read 21 of the app's 502 rows back against their
files, 21 matched, and read every database rule named here in its migration)
- The app reads 10 of the 25 stored lists, the Type's three words most (14 files), and they keep their words
- A visitor sees a stored word as it is in three places: `TypeBadge`, `StatusChip`, and `// loose_adaptation` in
  `InlinePositionRow`
- The app types every one of these columns as plain text (`src/integrations/supabase/types.ts`), so a rename fails
  no type check; `src/data/mockAnime.ts` carries 79 type words for the library views
- The database's rules hold 20 of the 25 lists; `continue_kind`, a related work's `kind` and `relation`,
  `series_relations.kind` and `volume_boundaries.source` take any text
- The writers are few: `lib/resolve.ts`, `lib/minted.ts`, `lib/anchors.ts`, `lib/annotations.ts`, `lib/chain.ts`,
  `assert-overrides.ts`, `sync-related-works.ts`, the healers, `mint-grids.ts`
- The pipeline worker's per-row file is a heuristic (its column is guessed on some rows) and is not kept; its
  migration and writer findings were read from the files. The app worker's rows are the handoff:
  `page4/inventory/app-sites.jsonl`

**My calls, in the settled words** (on the page; each keeps its number from "My calls" above)
- 1 and 10: answered by the labels page
- 2 to 9: put again, each with what is stored today, the recommendation, the other way and what it changes
- 11: "Between episodes" as the name
- 12: TV short, ONA, Hiatus, Cancelled, Confidence and Re-edit, now or with the builds
- 13 (new): the 845 divergence notes, split by a rule or read one by one
- 14 (new): the five source types the database allows and no series carries

**The blind check** (1 checker on Opus 5.5, blind to `build.py` and the template: 41 rows recounted from the pulled
rows and the record, 18 calls)
- Held: 35, among them every label's count, every target's sum, every question and value as the structure spells
  it, the splits, what a rename cannot place, and every fault with its named examples
- Wrong, fixed before the publish: call 7 said 1,845 of the 1,904 default rows are "on public series"; the record
  says they are rows made from Wikipedia or AniList that no list classified, and at least 144 are on staged series
- Differed, fixed: call 8's 138 filler and 1,501 canon are across all 39 anime-first series, not the 6 that hold
  a mixed episode; call 7's 499 named four buckets and summed seven (now 487, five named, checked by the build);
  call 13 used "Changes", a word the structure does not have; call 9's 24 are under the other way of call 2 (15
  under the recommended one)
- Calls 1 and 10 were shown as answered; nothing records me ruling them so. They read "on the labels page, mine to
  confirm", and "a frame" from call 10 is said as still without a word
- Call 4's four examples carry no stored recap note: their recap is in my rulings. Said on the page
- Rests on the record alone, since the pulled rows cannot show it: the 1,904 at the default; ONA 153 and TV short 14

**The page**: https://claude.ai/artifact/RF1u7dRnxyX8CuZyYPpLFt, built by `page4/build.py` on the kit's page kit.
- What stands behind it: the build's own checks (above); the smoke run presses every filter and the rows switch and
  counts what is drawn against the data (`scripts/probe.js`, PROBE ok: 119 labels, 28 questions, 12 calls); rendered
  at 1280 and 390 px in both themes and read by the session (0 of 8 tables wider than their box at 1280; no sideways
  overflow of the page at 390)
- Not read back: the published copy in a browser. Not judged by anyone: the recommendation on each call. Mine

| round | what changed | my words |
|---|---|---|
| 1 | first publish | |
| 2 | the calls redrawn as cards: my words, the situation in plain lines, each option as a rule with example episodes and the labels they would carry, why the pick, what changes; a switch for open calls or every call; a link from the top to the calls. Seven calls marked answered with my words, call 8 reopened by my note, call 15 new (a recap with nothing new), the 17 ruled groups of call 9 listed from `classify/proof2.jsonl`. The build checks every label a call names against the structure | "your language is confusing, do we have statuses \"adapted only here\"? -- and what is meant by the other way and what it changes, i need much more clearer explanations of what youre saying and in your recommendations how it will fit to our label or category or whatever else please be more clear" |
| 3 | the research on Paranoia Agent under call 8, with its sources as links: episodes 8, 9 and 10; Satoshi Kon's own line on KON'S TONE, 「8、9、10話とちょっと番外編的な話数が続いて11話からはいわば「妄想代理人」の本筋に戻ってくる」 (side-story-like, then back to the main line at 11); episode 9 a stopgap; no word for filler; no page on either filler list. One research agent on Opus 5.5 (26 calls, 0.10 million), the sentence read back on Kon's page by a second fetch. The verdict file: `page4/research/paranoia-agent-verdict.json`. Asked with the call: whether "side-story-like" in the creator's words is enough for Filler, or makes them Canon with Story weight: Side story | "if paranoia agent is not in database its cause it probably doesnt technically classify according to anime filler list and other guidelines btu please search it and see if you can find validating data to my claims" |
| 4 | every call answered: each card keeps its options with my pick marked, my answer in my words and what is settled; the research note's question marked ruled | my second message, whole below |
| 5 | two rows of "Found while mapping" corrected after wave 4b's stage 1: a note or a chapter position on an episode with no row is a state the census already lists (`annotation_without_row`, `anchor_without_row`, `A42`), not a new fault; and of the two positions on a filler episode the census had listed one and missed the other | none: the session's correction of its own page |

**My answers on round 1** (2026-12-13; my message whole, as I typed it)

> 1 and 10 need more clarification on what is meant
>
> okay for number 2 i think i udnerstand but will ask to be more clear -- like a source scene inside an episode the studio added so youre saying other than the source scene its all filler right? and asking when is it ocnsidered strong enough for mixed?
>
> and your language is confusing, do we have statuses "adapted only here"? -- and what is meant by the other way and what it changes, i need much more clearer explanations of what youre saying and in your recommendations how it will fit to our label or category or whatever else please be more clear
>
> 3 yes your recommend
>
> 4 i think i agree w recommend but help me understand -- so if its a recap with nothing new (meaning no filler no mixed no canon) then it stays as type recap? if it has canon is it canon+recap ? or is it mixed? I think mixed does not work cause we use that for filler can canon, it'd be mixed if it had both filelr and canon and if it was a recap with only additional filler, is that recap+filler? like we have two labels? or what is best strategy here?
>
> 5 can you better break down what is meant here and help me work through how we decide the logic of this
>
> 6. by bridges the main story, does that mean it incorporates some canon elements? or if its all filler but starts to bridge the main story wihtout canon we still classify it as filler but also have a main story weight? i think that makes sense to me
>
> 7 okay so youre saying if there is a stored type we keep it with the label it has then on the backend the look again tag means we will investigate it at some point? i think that works
>
> 8 i think there is a consideration where it can be mixed -- satoshi kon's shonen bat (cant remember jp name) was all anime series anime first/only but i cant remember which episodes exactly maybe its 7 8 9 or 8 9 10 but 3 episodes before the last few episodes are most definitely filler -- and although it may not be officially confirmed i remember reading that satoshi kon said in an interview or an article or soewhere that those episodes were part of non-essential storyline so in essence yes they were filler, so in that case i think they would be filler and not mixed or canon, and maybe filler with a note that its not confirmed or i cant remember if we have. label to help distinguish that -- like filler author decided or something -- so just to say an anime first series can potentially be mixed or filler although its likely rare and uncommon but ya can research the series to get a better sense of what i'm talking about even though many official sources dont even document as such i know for sure that there are 3 filler episodes in the series
>
> 9 can you better explain this one i think i agree but want to understand better
>
> 11 yes agree w recommended
>
> 12 yes we need to update all these or whatever you recommend
>
> 13 yes your recommended is good and in general yes as we apply all our new labels and ids to all our data for our shapes we will have to evaluate any rulings as they were all made with a more immature logic and when i was not able to be as consistent so if we have the data and notes that can still be useful, but need to make sure the rulings match up with our new logics and shape for the data
>
> 14 yes i think initially i was trying to avoid complicating the data shape but its cause i didnt have a good straegy for labeling so i think now its okay to include the source types we have and make sure theyre respresented if we have the data and figure out best strategy here
>
> so there are some answers and some i need help calrifying then i can respond w the rest

And while the round was built: "if paranoia agent is not in database its cause it probably doesnt technically classify according to anime filler list and other guidelines btu please search it and see if you can find validating data to my claims".

| call | where it stands | what is settled, or what is asked now |
|---|---|---|
| 1 | open, explained | the five questions a part answers, on a worked example; mine to confirm |
| 2 | open, explained | A: Mixed only when the scene is adapted only here and the story moves in it; B: whenever it is adapted only here |
| 3 | answered yes | Type and Story weight are two answers, stored apart |
| 4 | open, explained | what is new decides the Type; a recap never makes an episode Mixed; Format and Type are the two labels |
| 5 | open, explained | the five steps; A: Mixed when the changed outcome is a Turning point |
| 6 | answered yes | Filler with Story weight: Main story; chrono-crusade 5, 7, 11, 12 from Mixed to Filler, shown to me first |
| 7 | answered yes | the stored Type stays; Look again is a queue of ours; the 1,904 at the default are a dry run of their own |
| 8 | reopened by my note | my ruling in direction: an anime-first series can hold Filler and, rarely, Mixed. Asked now: whether a Filler there says who placed it outside the story (the creator, the studio, the fans), as "Accepted as canon" does, or the cited source and Confidence carry it. Paranoia Agent is not in the catalog; researched as the test case (round 3): my memory holds on the episodes (8, 9, 10) and on Kon placing them outside the main line; his word is side-story-like, not filler |
| 9 | open, explained | the 24 episodes in 17 groups listed; my words on call 13 read as yes to one sitting, and wider: every ruling read against the new logic; mine to confirm |
| 10 | open, explained | "a frame" is the one word left; recommended none of its own |
| 11 | answered yes | "Between episodes" |
| 12 | answered yes | the six join their lists with the builds |
| 13 | answered yes | each divergence note is read; and every ruling is re-read against the new logic as the labels are applied |
| 14 | answered yes | Manhua, Doujinshi, Web novel and Novel join Source type; Other is retired as recommended, said to me in the reply as mine to keep |
| 15 | new, open | a recap with nothing new: no Type (recommended), or Filler as the 73 rows stored today |

The record corrected by this round: call 5 above says the two rulings "go opposite ways". As the checked proof holds them,
the-promised-neverland 23 is ruled mixed where the table gives canon (its changed outcomes are not a fact the table reads),
and soul-eater 36 is ruled canon where the table gives mixed for another reason (an original plot also carries it). Both are
in call 9's list.

**My answers on rounds 2 and 3** (2026-12-13; spoken, whole, as it reached the session)

> Yeah, so for now we retire other, right? And we just need to make sure that we have logic that, like, if we start identifying another type of source, that we know that we need to create a new kind of data type, so that like our database can flag it. You know, for any of these is like, you know, we keep doing research or adding more data or making changes. If we do determine that either we don't need a label or we need an extra or we need to reorganize, like, you know, we just need to be mindful of that. For number one, yeah, that makes sense. So I guess, okay, yeah, we're gonna have to reassess all our data based on that, and I think those labels are the ones that will help. Yeah, so that makes sense to me. For number two, you're recommended makes sense. And if there is a gag or cameo scene or like one brief canon thing that doesn't move the story at all, even if we label it as filler, we still have a way to note that includes gag or includes page or do we have a way to make sure that we know that when we're flagging a filler that has one scene basically, or to have notes, or do we need an additional label? It's mainly because it'd be cool to give users the ability in the UI to only show filler, but then within that they can maybe toggle on notes or see any extra info, and then they could see filler episodes which have a single scene or a gag, and I think for power users, that won't be a feature we ship with initially, but for power users that might be a nice to have, and just people really trying to understand kind of like an Easter egg, but yeah, I guess, as we kind of get our data shape we will be having some notes and stuff. So yeah, I guess I just I'm saying yeah, that would be an instance where we might want to consider that. So let me know what you think there, if that makes sense or not, and yeah, and then if we have to do more research or anything to help validate which ones will now fit in this role, let's definitely do that. But yeah, otherwise okay to go with your recommendation. For number 4. Yeah, I agree with your recommended that when there's nothing new, we keep the type as a recap, and we can show it, and that way the UI user can decide if they want to toggle on recaps or toggle them off, and it'll be a really clean way to do it. So yeah, do not classify that as a filler unless it actually has filler in it. And yeah, for your note where there's canon with recap in it, the recap would be the noted part. That way it's oh, it's canon and it has some recap in it, or we'll figure out how we're going to display in the UI. But yeah, that makes sense to me. For number 5, I agree with your recommended. For number 8, for number 8, the recommended, I think that's right. And Satoshi Kon might not have been the one who made the statement, and I'm not sure if there was ever an official announcement, but it has long been decided, like watching the series, that episodes 8, 9, and 10 very clearly are not part of the main storyline, and even though they were, done as part of the same universe and technically canon, because they diverge so much from the story and are so clearly like one-offs, not part of the main story at all, it's just easier in the watch order to classify it as filler, and it's kind of like a community decided thing. Or there could have been someone in the studio who also confirmed it, because I'm not sure. There might be some info out there, and there are some other episodes within it, like episode 5, that some people that some people may flag as filler, but I think that is not as important, because I think there's also mixed main storyline stuff within that. So I think it's widely accepted that just 8, 9, and 10 fall in this kind of like filler distinction, even though there's nothing like technically or officially that declared it that. It's just kind of what's been understood, and I can't remember if it's someone from the studio or it's a community that have like understood that, but yeah, that would be an example where an anime first can have filler or mixed, or not just be pure canon. And for number 9, you're recommended, like all the rulings that I made, I think I mentioned this before, will need to be evaluated just because they are made with much more inferior logic and data shape. So we'll need to evaluate if, under the new shape and the new labeling, if the rule even makes sense. And if we can't determine that, with some of the logics we've defined, then let's make sure that we kind of rule on them and try to work through them. So that fits with A. For number 10, is it helpful to have a classification that's like a frame or like a scene or just a one-off where, it's added? Or actually, you know what, your recommend might be good. I guess I'm not sure. If we need a new label to help classify it, we can consider it. At the very least, like, I don't know if we should note it. If it's something that shows up a lot, then, it might be something worth considering. I don't know if frame is the best name or what, but maybe if you think your recommendation is best, I'm okay with whatever you decide is the best strategy here. Oh, and I'm just reading your Satoshi Kon results. Yeah, okay. He writes that there's somewhat side story, and that they return, but so we can make sure that we clarify that, but definitely in our classification, like, that is something I would 100% we would rule as filler, just because I've watched the series and you can tell it does not fit at all. It is definitely filler, and that's kind of like what I was saying, is kind of the community consensus that even though it wasn't directly verified, is definitely, like, the classification of filler is I think what is the clearest and makes the most sense. So this is an example where sometimes there's some information that may challenge what, like, the technicality of it is, and so further research and trying to assess and then making a ruling on this is like how we'd want to handle it. So, and like Anime Filler Guide and Anime Filler List, they don't classify it like this, and because it wasn't like official, and if you didn't read Satoshi Kon's line and you didn't kind of understand the community consensus, like, there's no way that most databases will be able to classify like that. And that's why we have an edge here, because we go the extra mile to really verify the accuracy of info and give users a more clear interpretation of what they're actually experiencing. So this is definitely a case where 8, 9, and 10 would be filler. And sometimes maybe like there'd be a similar situation, maybe it wouldn't fall into filler, but this is definitely a situation like where we can kind of confirm it together, and I can let you know like what the ruling is, and like this is definitely one where it is filler for sure. All right, so with all that, let me know if there's any other things I need to answer, or we have what we need, and if everything is good, feel free to proceed as you recommend, how many of our agents you need to use, and bust out, without creating errors, like, whatever we need to do to be efficient and get these done. And then, if we get hung up or there's questions needed, we can pause and try to evaluate. If you come up with better strategies or ideas as we're working through, let's consider those too.

**Every call, as settled 2026-12-13** (each with my words on its card on the page)

| call | settled |
|---|---|
| 1 | the five stand: From, Adapted, Treated, Story weight, and Affects the type worked out; all the data is read again against them |
| 2 | A: Mixed only when the scene is adapted only here and the story moves in it. A Filler with one source scene keeps the scene on record (How much is canon, the part with its chapter and Story weight), so a later screen can list "filler with a canon scene"; no extra label |
| 3 | Type and Story weight are two answers, stored apart |
| 4 | A: what is new decides the Type; a recap never makes an episode Mixed, and is Filler only when the studio added something new; canon with a recap stretch is Canon, the recap noted |
| 5 | A: Mixed when the changed outcome is a Turning point; otherwise Canon with Different events noted |
| 6 | Filler with Story weight: Main story |
| 7 | the stored Type stays; Look again is a queue of ours |
| 8 | A: on an anime-first series Type is read against the story its creators tell, and a Filler there says who placed it outside (new answer: the creator, the studio, the fans). Paranoia Agent 8, 9, 10: Filler, my ruling, for the day the series is added; episode 5 is not one of them. My third message the same day: the data carries a note as to why, written so a visitor understands the ruling (`docs/PLAN.md` RM72, with the draft reason); the series is brought in by a targeted sitting, since no cron reaches it; how we gather is read again after wave 4b (RM73) |
| 9 | A, and wider: every ruling of mine is read against the new shape and labels; what the logic cannot decide comes back to me |
| 10 | the session's pick on my word: no word for a frame; counted by the census (16 of 295 ruled groups today) and put to me again if it grows |
| 11 | "Between episodes" |
| 12 | TV short, ONA, Hiatus, Cancelled, Confidence and Re-edit join their lists with the builds |
| 13 | each divergence note is read |
| 14 | Manhua, Doujinshi, Web novel and Novel join; Other is retired; a source kind the list does not have is flagged by the census for a ruling, and a new kind is added by that route |
| 15 | A: a recap with nothing new has no Type and shows as "Recap"; Type may be empty only when the Format is Recap |

Three things in that message that are wider than a call:
- The labels are not frozen: "If we do determine that either we don't need a label or we need an extra or we need to reorganize ... we just need to be mindful of that". The lists are built as records a script reads, so a label is added, renamed or retired in one place, and a stored value no record names is flagged
- A case where the sources and the technicality disagree is researched, then ruled by me: "further research and trying to assess and then making a ruling on this is like how we'd want to handle it"
- My go for the builds: "if everything is good, feel free to proceed as you recommend, how many of our agents you need to use ... if we get hung up or there's questions needed, we can pause"

**Cost**
- Agents: 2 workers on Sonnet 5.5, 0.16 and 0.21 million; 1 checker on Opus 5.5, 0.11 million: 0.48 million where
  0.5 was set
- The Sonnet trial: the app inventory held on the session's sample (21 of 21 rows) and its own check file balanced;
  the pipeline inventory's per-row file was a heuristic the worker itself flagged, and its findings that the page
  uses were each read back in the migrations by the session
