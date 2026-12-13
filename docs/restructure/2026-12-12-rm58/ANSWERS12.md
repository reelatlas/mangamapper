# RM58 question 12: the answers, and my calls

Written 2026-12-12 on sean-m1 by the session (Fable 5.2), from thirteen workers' rows, three cross-checks and
four checkers' verdicts (`q12.md` is the plan; `q12/<worker>/` holds each worker's rows; `checks/q12-c*` the
verdicts). A figure here is one a checker counted again, unless it says "unchecked". Nothing in the data, the
schema, the rules or the code has changed.

## What stands behind this

- 13 workers, every rows file proven by `tools/rowcheck.py`: 1,014 rows, 294 rules given a verdict, 32 questions
- 3 cross-checks: the workers of the G, N and T families each answered what other workers said of their rules
  (13 claims: 10 hold, 3 hold in part), and each changed verdicts of its own
- 4 checkers over 360 rows: 314 confirmed, 34 corrected, 1 wrong, 11 not reached
- Every figure of `restates` and `overturned` was rebuilt by a checker's own script and came out the same
- The corrected rows are taken in the checker's words. The one wrong row (d-gray-man 66 "shows an
  interpolated estimate": it is filler and shows nothing) is dropped
- Not reached: 10 counts over the `method` worker's sample of 44 verdicts (the sample sits in its folder, which
  a checker does not open; the checker gave the figure over all 361 files instead)
- Read by the session at the source: nothing yet. The rows a call rests on are read before any build

## The short answer

- The data holds up better than the rules that describe it. Identity, ownership, episode counts, volume
  boundaries and the chapter-space gate all hold in what is stored
- The rules do not hold together. Of 294: 122 sound, 72 say what another says, 26 pull against another,
  24 are stale, 23 could be checked by code and are not, 15 are judgment by design, 12 read two ways
- The research method delivers what a script checks and drops what none does. Two sources an anchor: 479 of
  479. A named protocol and the rules applied (`R30`, `R31`): 0 of 361 verdicts. Independent sources (`R3`):
  never checked
- No source copies another on episode type, as far as ruled rows can show. The sources are wrong often, and
  differently
- Most of what research settled never reaches the row, and most of what is stored never reaches the screen

## 12a: the research method and its sources

**The method**
- Steps a validator checks are delivered every time: two sources, a confidence of high or medium, the shape
- Steps nothing checks are not: `rules_applied`, the protocol pin, independence, stated numbering conversions
- The newest validator (batch 24) accepts only the continue kinds `parity` and `post_series`: it refuses the
  kinds the rules now require (hole, open, walk) and passes the retired one. Over all files, batches 23 and 24
  still delivered `parity` 24 times
- `R25` gives a script two checks that no script makes (the chapters listed against the END; ENDs in order).
  The verifier, a model, is told to do them
- The apply keeps two of an anchor's sources, inside the note's prose, and stores no confidence
- 415 anchor notes are exactly 600 characters long and 20 stored links are cut off mid-address: the look of a
  writer cutting the note, and the citation with it (reasoned: the writer was not read)

**The sites**
- 231 sites cited 33,881 times. Reference wikis carry 80%: Fandom 15,714 across 156 wikis, Wikipedia about
  10,667
- 115 sites are cited three times or fewer
- The eight classes tried leave 1,533 citations unclassed: news outlets, fan sites, and archive.org (434,
  mostly copies of broadcasters' pages)
- The stored rows rarely carry the link: 1,236 of 4,819 researched anchors have none, 33 of 3,538
  annotations cite a site, no volume boundary has a URL. The citations live in the verdict files

**Which sources restate which**
- Episode type, Anime Filler List against Anime Filler Guide, on 340 ruled rows: 26 shared mistakes, 161 only
  the first, 112 only the second. Independent. Without Boruto (193 of the rows): 22 shared of 113
- A bias that cannot be removed: rulings were made where the two split, so the mistake both share is the one
  least likely to have been ruled. "Independent" is a lower bound on how much they share
- Chapters: no pair can be counted. An anchor table holds one row an episode, so a second source's value is
  never stored beside the settled one. Fandom's and Wikipedia's episode lists are not staged at all
- What the sites say: Anime Filler Guide's home page rewords Anime Filler List's sentence by sentence (its
  wording, not shown for its data); the One Piece Wiki says it began from Wikipedia's content; our own `R3`
  says the guide "often mirrors fandom"
- Research that names the guide agrees with the guide's chart 86% of the time; research that does not, 85%

**Where a source was overturned** (rates among rows research chose to settle, not catalog error rates)
- Anime Filler List's type differs from a typed ruling on 460 of 673 episodes. 232 of those are its
  "anime canon" label, which a ruling set to filler or mixed
- Anime Filler Guide's type: 153 of 454. Its chart's end chapter against a researched anchor: 119 of 821,
  later than the settled chapter 105 times and earlier 14; 56 are off by one
- MangaUpdates' end chapter: 13 of 43, and 9 of the 13 carry its own warning in the same string ("Skips
  chapters", "Diverges", "Abridged") that a single number drops

## 12b: the rules

| family | rules | sound | overlaps | contradicts | stale | unheld | judgment | unclear |
|---|---|---|---|---|---|---|---|---|
| A anchors | 45 | 23 | 9 | 6 | 3 | 2 | 2 | 0 |
| C continue-read | 9 | 2 | 2 | 1 | 2 | 0 | 1 | 1 |
| V volumes | 11 | 5 | 3 | 2 | 0 | 1 | 0 | 0 |
| T typing | 31 | 11 | 3 | 3 | 11 | 2 | 0 | 1 |
| N numbering | 32 | 14 | 11 | 2 | 2 | 0 | 1 | 2 |
| I identity | 48 | 29 | 14 | 1 | 0 | 1 | 1 | 2 |
| G gates, sources | 50 | 19 | 12 | 10 | 1 | 6 | 1 | 1 |
| R research | 30 | 10 | 4 | 1 | 1 | 6 | 7 | 1 |
| P process | 38 | 9 | 14 | 0 | 4 | 5 | 2 | 4 |
| all | 294 | 122 | 72 | 26 | 24 | 23 | 15 | 12 |

The rows are each worker's first verdicts; the cross-checks moved five (`G38`, `N4`, `N8`, `T14`, `T27`).

**The contradictions a checker confirmed on stored rows**
- An episode's END has two definitions (`A8`: the end of its main content in running order; `A47`: the
  furthest chapter). inuyasha 170 stores 411; the list's last segment is 410 and its highest chapter 512
- `A9` would lift mashle 24's END (72, below its START of 73) to 81, a graft `A2` forbids as a position
- `T28` says an unverified share lands as mixed with its anchor; one-piece 214, 216 and 319 are filler with none
- `N23` and `N26` say a MangaUpdates number that fails its test is stored as nothing; `G38`'s floor writes one.
  Five series store a latest chapter below their own anchors (ajin 22 under 28, cobra 17 under 76, orient 113
  under 115, soul-eater-not 41 under 42, the Slime series 140 under 142)
- `I19` says uncounted films live in the related-works ledger, never as structure; `N4` and `I27` say they
  hold a place in the series. 34 such components stand in 20 series
- `G1` against `G49` and `G56` (code closes flags: lane B of wave 4 amends it); `G3`, `G12` and `G13` (twelve
  finished series are held sparse and their own flag cannot file behind an older one of the same kind);
  `G32` against `G34`; `G47` against `G29` and `G60`; `R11` against `T27`

**What does not reach the reader**
- No screen reads a stored continue point: 3,593 of them, with their kinds and notes. The series' "continue
  from" is the furthest chapter + 1, on every series, airing ones too
- Of the classification words, only the episode type, two annotation kinds and a few series words are drawn.
  Eleven annotation kinds, the continue kinds, the related works' standing and the episode's format are not
- No related work shows on any series page: none of the 854 ledger rows has a label
- A row I ruled position-less inside a series' run shows a worked-out start chapter (x 16 to 18: 42, 45, 48,
  a checker's arithmetic, not a render)

**The words**
- 24 sets of words sort an episode, an anchor, a continue point, an annotation, a series or a related work;
  they meet in 34 places
- Words that mean two things: `divergence` (a faithful change on a canon row, a studio's departure on a filler
  row: 430 and 282 rows), `recap` (an episode's format, a part of an episode, a related work), `canon` (a
  classified type, and the default on 258 rows of 34 staged series that nothing classified)
- One fact under two words: "has a source to read" (`manga_status` says none on 57 series that have one, 43 of
  them light novels, and the library reads that word); Wikipedia is `wiki` and `wikipedia`; a researched value
  is `research` in two tables and `manual` in the anchors
- A sketch from the T family's worker, for my eye, not a proposal to build: six facts an episode, each with
  its own short list of words, and canon, mixed and filler worked out from them:
  1. What it adapts: the series' source, a work on its reading chain, another work, nothing
  2. How much of the episode that is: whole, substantial, a sliver, none; and how much is recap
  3. How faithfully: faithful, altered, departs
  4. Whose standing: the author made or adopted it, the studio, the community, none
  5. Dropped from canon later: yes or no
  6. Format: tv, ova, special, movie, recap

## My calls

Numbered so I can answer by number. Four are shapes I judge on a page of real episodes (marked "page"); the
rest I can answer here.

1. **One classification structure (page).** The six facts above, with today's types and annotation kinds each
   read as one value of one fact. Recommended: yes as the direction, judged on a page that shows twenty real
   episodes both ways, before anything is built; it is the same migration as call 4's fact model.
2. **An episode's END, one definition.** Recommended: `A8` stands (the end of the episode's main content, in
   running order); `A47`'s first sentence and `A9` are brought level with it; mashle 24 goes to research
   (expected 74). The other way: the furthest chapter, which would move 300 or so anchors.
3. **A position-less row inside a run (page).** x 16 to 18 show 42, 45, 48 today. Recommended: an honest dash,
   as the product's promise says; `A44`'s "previous position carried forward" only where it says so (a row
   whose only source is a sliver).
4. **`A1` on a loose series.** blood-blockade-battlefront 12 is filler with an anchor, and the census skips
   loose series. Recommended: `A1` binds every series; the census counts it; the row goes to research.
5. **The series' one continue line (page).** Mashle after episode 24: the app says 73, the walk 74, the
   guide 75; 32 of 85 series disagree somewhere. Recommended: the walk on the last anchored episode, which is
   built and audited, in place of the furthest chapter + 1; the per-episode continue stays in the data until
   the reader phase.
6. **A latest chapter that fails its test.** Recommended: `N23` and `N26` win over `G38`'s floor: nothing is
   stored (a dash) when MangaUpdates' number fails; never a value below the series' own anchors; never a
   number taken from a string about another work. The five series heal by the rule.
7. **Films and OVAs with no episode numbers: in the series, or in the ledger.** Recommended: a component only
   where a ruling of mine names it as in the flow (Kizumonogatari is one); every other one moves to the
   ledger; `N4`, `I27` and `I19` brought level.
8. **The research protocol's two unkept rules.** `R30` (the rules a verdict applied) and `R31` (the protocol it
   ran under, by hash) are in no verdict. Recommended: both become validator checks, since call 4's citation
   trail needs them; with them: the continue kinds fixed, `R25`'s two checks made by script, an anchor whose
   sources are one site refused, independence read from the source register.
9. **The source register's classes.** Recommended: the eight tried, plus `news`, `fan-site` and
   `archive-copy` (read as the site it copies); `list-site` and `community` count as cross-checks only, never
   as one of two sources; a new cited site with no row is listed by the census.
10. **Keep each source page as fetched.** Anime Filler List's pages are stored only as our parse of them,
    though `G51` says the raw page is kept. Recommended: store the raw page from now on (it is how a parser
    fix is replayed without a refetch), and say in `G51` which sources have it.
11. **The asterisk sign-off.** 181 series wait and none was ever approved. Recommended: retire it as a queue;
    its job passes to the standings of call 4 (researched, ruled) and to the lock, which is where I sign.
12. **A recap segment with new canon (page).** fist-of-the-north-star 130 is canon with a note; detective-conan
    128, 1000 and 1001 are mixed. Recommended: one rule, canon when all that is new is source, mixed
    otherwise, shown on the page with one-piece 214, 216 and 319 (`T28`'s unverified rows).
13. **A flag's key.** One open flag of a kind hides every later one of that kind for the series. Recommended:
    the key takes the flag's condition as well as its kind, as lane B's new flags already do.
14. **A relation's direction.** 86 pairs are stored both ways and a ruled pair clears one. Recommended: one
    direction stored (newer to base), the mirror worked out when read; the pairs healed.
15. **The 72 overlaps.** Rules that say what another says. Recommended: merged or retired as RM70's first
    piece, each put to me with its before and after, in batches of a family.

## My rulings, 2026-12-12 (my words, as spoken)

| call | my words | what it rules |
|---|---|---|
| 1 | "I think that's a good shape, and if you can think of any others that we want to include ... so we give us the most flexibility in terms of how we classify episodes and sources and rules ... let's make it like, you know, kind of foolproof if we can, and ... if we also identify ways to improve it in the future, we want to make sure we can incorporate that in an automated way" | yes to the direction. The session widens it (every fact worth carrying, for episodes, works, sources and rules), proves it against every stored row by script, and gives it a way to grow by a generated list, not a hand edit. A page before any build |
| 2 | "that makes sense" | `A8` is the definition of an episode's END; `A47`'s first sentence and `A9` brought level; mashle 24 to research |
| 3 | "I think that makes sense" | a position-less row inside a run shows an honest dash |
| 4 | "help me rethink what the best strategy is for this. I'm not sure if that's the best strategy ... if anchors will make it easier to classify or filler against source ... Or if we need a separate tag or kind ... we need to make sure we have the easiest way where, you know, if we need to identify filler or anchors or source or whatever, we can, you know, work with that in a consistent, systemized way" | not ruled. The session comes back with a strategy and one recommendation, on the page |
| 5 | "I guess that's okay ... it's only as reliable as our sources, and sometimes sources are wrong, so ... if there is conflict or confusion, you know, we should just try to make sure we can research it or validate it ... if we're not entirely sure but we decide to validate it for now, you know, it can also be flagged as like a future pass to reevaluate ... we can kind of write off on it but still have a tag that maybe it's something we want to eventually check again" | the walk is the series' continue line. Added by my words: a value can be accepted for now and marked to be looked at again, with why; the mark is part of the fact model (call 4 of the first fifteen) and its queue is counted |
| 6 | "whatever the best practice is, if we have to create a new data type or kind or shape ... so it's consistent and reliable" | `N23` and `N26` win over `G38`'s floor: nothing stored when the number fails its test; the five series heal by the rule |
| 7 | "existing data, you know, it probably varies quite a bit, so eventually when we get all this data, we'll want to do it in a very consistent way, so even if, like, other organizations or companies don't do it that way, like, you know, the way we do it will become the standard ... films and how it fits into the canon order, and also do we surface it in the episode list ... making sure that just all our data tags and types can identify this shape" | not a yes to the recommended split as worded: a film or an OVA carries, as facts of its own, where it stands in the order, its standing in canon, and where it is shown (in the episode list, or beside it as a related work). It is part of call 1's structure, on the page |
| 8 | "whatever you recommend here is the best practice and fits our logic" | `R30` and `R31` become validator checks, with the validator's other fixes |
| 9 | "any additional types we can do to help us classify, yeah, we should make sure we have" | the register's classes as recommended, with news, fan site and archive copy |
| 10 | "that makes sense. Yeah, whatever we can do to just have the most reliable data" | each source page is kept as fetched from now on |
| 11 | "the asterisk sign off, we can retire that and do it at the lock, or like I said, you know, sometimes we might have something that we kind of sign off on, but ... we want to make sure that when we get time, we can re-evaluate it" | the asterisk queue is retired; I sign at the lock; the "look again" mark of call 5 carries what I accept for now |
| 12 | "whatever you think is best practice here, and you know, we might have to have an extra data type when it's for recap segments ... one rule we definitely need to try to enforce" | one rule for a recap segment with new canon; how much of an episode is recap is a fact of its own in call 1's structure |
| 13 | "whatever you think is the best strategy here, I'm okay with" | a flag's key takes its condition |
| 14 | "I do want to be consistent, but I want to make sure it's like the UX is logical and flows ... if we need to, like, you know, create different classifications or ways to tag or group the data ... let's make sure we consider that" | one direction stored, the mirror worked out when read, and what a reader is shown of a relation is weighed with the works on the page |
| 15 | "let's get our rules in order ... maybe some of the rules need to be reconsidered, or, you know, we'll need to reevaluate our data" | the overlaps merged or retired a family at a time, each shown before and after |

And on how the work is run: "if you have a best strategy or ways to research or strategize, or, you know, talk with your agent team to figure things out and really get us to, you know, our goal ... let me know if you need suggestions or help, or if there's any gaps".

## What the session fixes without a ruling each

Each is decided by a rule the project already has. None starts before the calls above are answered where
they touch it.

1. The verdict validator: the continue kinds the ledger names, `R25`'s two checks, `anime-only-canon` refused
   as now (`C6`, `R25`, `T27`)
2. The 24 stale records brought level with the later rule each was replaced by, the before and after in the
   commit (`T2`, `T10`, `T17`, `T21`, `R10`, `R11`, `N19`, `C7`, `C9`, `P27`, `P31`, `P36`, `G57` among them)
3. Dead citations: five G rules cite the retired S family, `R8` cites an `R9` that does not exist, `P40` cites
   two rules that do not say its clause, `T8` cites `C3`; and the ledger check learns to read an id in prose
4. New census classes, each a list, no ruling: an anchor or an annotation on an episode with no row (59 and
   31), an adopted row with an anchor, a continue kind outside its list (with the column's constraint)
5. `G6`'s integrity check on the hourly path, where it is missing
6. The note that is cut at 600 characters: the writer found and the cut ended
7. One function for each rule copied inline: `I25`'s test (four copies), the 0.8 band (four), the +10 margin
   (four) (`P2`)
8. The nine writers that still dismiss flags, moved to `resolved` by condition (`G1` as amended)
9. `P12` brought level with my ruling of 2026-12-12 on a wave's width

## What the briefs got wrong, for the next run of this kind

- The row check refused `q: 12`: a command handed to every worker was not run once by the session first
- Workers read the live tree while the session merged into it: five reported lines moving. The checkers were
  given a frozen copy; the workers should have been
- The `method` worker counted a sample kept in its own folder, which a checker may not open: ten rows not
  reached. A sample a figure rests on is listed in the row
- The eight site classes had no word for a news outlet, a fan site or an archive copy
- A worker's kept script failed the lint step twice: kept scripts are now outside it

## Cost

13 workers on Opus 5.5, about 9 minutes from launch to the last reply; 3 cross-checks, about 90 seconds each;
4 checkers, about 8 minutes. Agent tokens as each agent's own count: workers 1.91 million, cross-checks 0.05
million more, checkers 0.57 million: 2.5 million where 2.6 was set.
