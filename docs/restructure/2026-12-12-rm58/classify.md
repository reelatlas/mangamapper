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
