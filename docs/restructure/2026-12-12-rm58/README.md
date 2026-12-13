# RM58: the data and its pipeline, reviewed

The plan, written 2026-12-12 before any agent runs; awaiting my go. The ten questions are `docs/PLAN.md` RM58; the
goal they answer to is that file's "Where this is going". Nothing in the data, the schema or the crons changes in
waves 1 and 2: they read. What changes is put to me in wave 3 and built after.

## What is being reviewed (read 2026-12-12)

- 5 scheduled refresh functions (`supabase/functions/_src`: AFL, AFG, AniList, MangaUpdates, discovery)
- 47 scripts in `scripts/ingest/`, 41 shared modules in `lib/`, 41 ruling maps in `lib/rulings/`
- 61 migrations; the rules ledger (`docs/rules.md`); the census (`audit-ui-truth.ts`, 114 classes)
- the stored data itself: 375 series, 20,365 episodes, 9,415 anchors

## Depth and lineup

Full for the questions a rule of mine will rest on (1 to 5), standard for the rest. The session is the orchestrator
and stays blind to its own answers until the workers report.

| wave | who | what | budget |
|---|---|---|---|
| 1 gather | 6 workers, Opus 5.5, read-only | one question each, from the code and the live data: (a) the model: every table and column, what kind of fact each holds, what carries its source and state; (b) sources: each one's terms, limits, cadence, what it is trusted for, where two disagree today; (c) the pulls and crons: what runs when, what each may overwrite or delete, with RM68 traced to its cause; (d) validation: every census class, what is mechanical, what is a queue, what nothing checks; (e) finished series: what "pristine" would be as a checklist, tried on five finished series, and the 52 permanence candidates; (f) konomi read beside this repo: shapes, pulls, checks, what each does that the other lacks | 60 tool calls each |
| 1 gather, the seventh | 1 worker, Opus 5.5, read-only | (g) Lovable: every trace of it in the repo, its config and git history (commits it authored, files it owns, what a push triggers), what it costs and what it saves us against holding each part ourselves (plan and billing, build minutes, hosting, the deploy), and the list of what only my dashboards can show; question 11 | 40 tool calls |
| 1b practice | 2 workers, Opus 5.5 | what the field does: how reference databases hold provenance, confidence and locks (MusicBrainz, Wikidata, OpenStreetMap, AniDB, TheTVDB), and polite-crawl practice (rate limits, conditional requests, terms); by `research-practice` | 50 tool calls each |
| 2 verify | 3 checkers, a different model than wrote each report | every load-bearing claim re-read at its source: a file and line, a query run again, a page fetched | 40 tool calls each |
| 3 decide | the session, then me | the answers to the ten questions, numbered calls with a recommendation each; a mock where a call is a shape I judge by eye (the fact model, the lock) | the session |
| 4 build | builders in worktrees, after my rulings | each change through `/add-rule` or a migration, dry run first, the census before and after | sized then |
| 5 scan | scripts first | everything stored, against the answers: the "additional pass" over the data we have | sized then |

Estimate for waves 1 to 3: about 2 hours, 1.2 to 1.6 million tokens across agents. A wave that would pass its
estimate by half stops and reports.

My go, 2026-12-12: "yes ... like your plan so lets keep proceeding as recommended". It starts after the kit's R44 first stage (my question the same day: whether the orchestration work should come first "in case it can improve how we do any of our research rounds"): the limits measured and our own runs read, about an hour, so this run is staffed by what that finds.

How the waves are run is the kit's `orchestrate` skill as it stands (six to eight agents a wave, checkers apart from gatherers, files as handoffs). Whether a larger or better form of orchestration would serve (my words: "if we need to create a swarm an even more efficient orchestration ... make sure not to overextend and create mismatches we want to maintain integrity and quality") is the kit's question, claude-kit R44, researched on its own; this run's cost and misses are its first evidence (`docs/runs/depth-log.md` in the kit).

## Wave 0, as it runs (2026-12-12, the second session, on Fable 5.2)

The kit's R44 first stage ran the same day (`claude-kit/docs/runs/2026-12-12-r44-stage1.md` ▸ "What RM58's waves
change, now"), and my go for this run followed it ("yes we can start and build as you recommend"). What it
changes in the table above:

- **Wave 1 is fourteen workers at once**, not six, then one, then two: a read-only wave starts at 12 to 16
  (the kit's `orchestrate` §3, a trial through this run). The nine planned, with three split so each holds one
  question (the sources: their terms against our code, and trust and disagreement; the pulls: what may write
  what, and RM68 traced; finished series: the checklist on five, and permanence as it stands), and two
  questions that had no worker: 6 (what the app reads) and 7 (every kind of named thing).
- **A reply is ten lines over rows a script has proven**: every worker's rows pass `tools/rowcheck.py` before
  it replies (a quote stands in its file, its saved query output or its saved page), so a checker judges a
  row and does not search for its words.
- **The live data is read through `tools/q.mjs` alone**, GET only, so a worker's read cannot write. No worker
  runs a script of the repo's: the census itself writes one column.
- **Checkers (wave 2) are Opus 5.5**, three, over the load-bearing rows; the read by a different model than
  wrote a report (`R24`) is the session's, on every corrected row and every row a call of mine will rest on.
- **The estimate**, revised: wave 1 about 2.1 million tokens (fourteen at about 150k) and 25 minutes; wave 2
  about 0.4 million; the session's window from 15% to about 35% at the end of wave 3. Waves 1 to 3 about 2.5
  million, where 1.2 to 1.6 was written above for nine workers.
- **The briefs**: `briefs.md` beside this file. **The tools**: `tools/`, each tried on a known answer before
  the wave (375 series, 9,415 anchors, 20,365 episodes read back; seven test rows, the three wrong ones
  refused).

| letter | question | the worker's one question | live data | web | calls |
|---|---|---|---|---|---|
| A | 1 | every column: the kind of fact, and what records its source, standing and confidence | yes | | 60 |
| B | 2 | each source's own terms against what our code does | | yes | 60 |
| C | 2 | which source is trusted for what, and where two disagree today | yes | | 60 |
| D | 3 | every job and writer: what it may insert, update or delete | yes | | 70 |
| E | 3 | RM68 traced to its cause, and the same signature elsewhere | yes | | 60 |
| F | 4 | every census class: what settles it, what reopens a value, what nothing checks | yes | | 60 |
| G | 5 | a finished series against everything that could be open, tried on five | yes | | 60 |
| H | 5 | permanence as it stands: the rule, the column, the code, the candidates | yes | | 45 |
| I | 6 | what the app reads, and where a source shows through | schema | | 50 |
| J | 7 | every kind of named thing, and where a name clashes | yes | | 60 |
| K | 10 | konomi read beside this repo | schema | | 60 |
| L | 11 | Lovable: what it does and holds, and what holding each part takes | | yes | 45 |
| M | 1, 5, 9 | practice: how reference databases record a source, a standing and a lock | | yes | 60 |
| N | 2 | practice: what a well-behaved automated reader does | | yes | 50 |

Questions 8 (the full scan) and 9 (tiers of care) have no worker: 9 is decided from A, C, F and M in wave 3,
and 8 is wave 5, run against the answers.

**The deciding questions for the two practices (M, N), written before either worker ran** (the kit's
`research-practice` §1, so what comes back cannot shape them): what stands behind the idea (measured, reasoned
or asserted); whether it pays for one builder; whether it moves a step from memory to a check (`P30`); whether
its failure would be seen as data (`P5`); whether it uses the platform's own mechanism (Postgres, HTTP) before
one of ours; whether it fits what stands (the tiers of `P8`, the gates); what it costs to try and to undo. And
this project's own: does it keep a shown position true, an honest gap before a plausible guess.

**Could not reach, said before the wave:** `wiki.anidb.net` answered a script with 403 on 2026-12-12 (the page
before it: `https://thetvdb.com/api-information`, which answered; the pages that refused:
`https://wiki.anidb.net/HTTP_API_Definition` and `https://wiki.anidb.net/Content:Locks`). It is one of M's
five databases and is left out, not read another way. Getting in would take my go for the fetcher or a read in
my own browser. Every other page a brief names answered a plain request the same hour.

## Wave 1, as it ran (2026-12-12, 20:40 to 20:51)

All fourteen ran at once and none was refused by the harness; the last landed 9 minutes 54 seconds after the
launch. 1.77 million agent tokens where 2.1 was set; 25 to 49 tool calls a worker where 45 to 70 were set. Every
worker's rows passed `tools/rowcheck.py`, run by the worker and again by the session: 1,069 rows. Each letter's
folder beside this file holds its `findings.md` (the reply, saved from the transcript by `tools/keep.py`), its
rows and tables, its scripts, and a `MANIFEST.tsv` of what stayed in the scratchpad (pulls of whole tables, saved
pages), by hash.

The headlines below are the workers' own, **not yet checked**: wave 2 reads the rows they rest on.

| | rows | calls | tokens | headline, unchecked |
|---|---|---|---|---|
| A | 63 | 44 | 124k | of 104 columns that hold a fact, 70 record no source, 102 no standing, 104 no confidence; an anchor's `source` stores research and a ruling of mine both as `manual` |
| B | 66 | 45 | 126k | the pipeline is polite in pace and caching; AniList's terms bar mass collection and competing list or tracker services; MangaUpdates' required credit is shown nowhere; three small retry gaps |
| C | 61 | 40 | 126k | one source writes each kind of fact and a disagreement is flagged or listed, never applied; all 16 comparable pairs disagree somewhere; two paths go against the ledger (a writer closes flags; an AFG boundary is saved as `wikipedia`) |
| D | 64 | 48 | 146k | the crons can overwrite or remove researched and ruled values by four paths; eleven roster entries ignore `--dry-run` |
| E | 40 | 49 | 136k | RM68: a re-derive on 2026-09-11 deleted the AFG rows and the curated-consistency filter, tripped by the manual anchors on episodes 119 and 120, kept 29 rows out; Kowloon Generic Romance ep 11 shows the same |
| F | 225 | 43 | 165k | 121 census classes, 15 settled by a healer; the 399 open flags have no class; no class compares a manual anchor with a source; the census writes one column |
| G | 57 | 25 | 100k | no series finished on both sides has nothing open; 41 of 254 pass every countable condition but the lock |
| H | 38 | 28 | 106k | permanence is a rule, an empty map and a column null on every row; no refresh or writer reads it |
| I | 82 | 29 | 111k | 15 reads of 8 tables, none of a provenance column; AniList's ids, URLs and words reach the screen; a staging table is readable by any visitor |
| J | 106 | 33 | 132k | about 34 kinds of named thing, the rule-related ones held by a gate, five word sets by nothing; 17 name clashes |
| K | 67 | 41 | 146k | the same skeleton in both repos; mangamapper leads on staging, provenance and audits, konomi on timeouts, capped retries and the record of rejected ideas |
| L | 51 | 43 | 122k | Lovable holds the repo and the Supabase organization; that it deploys the functions is inferred, and its own docs describe no sync that does |
| M | 76 | 46 | 124k | Wikidata puts a source and a rank on the value; MusicBrainz and OpenStreetMap on the edit; TheTVDB locks a record by a moderator's ruling and reopens it by ticket |
| N | 73 | 35 | 109k | the standards ask little past robots.txt; the sites agree on a contact in the User-Agent, serial requests, validators, a wait on 429 or 503, and the bulk file |

**Walls met, each left where it stood (my rule: the first refusal is the pause).** The list, with what getting
in takes, is `docs/architecture.md` ▸ "Access".

**What the briefs got wrong, for the next run of this kind:**
- the brief's own User-Agent (`rm58-reader`) had no version and no contact, the generic kind N's sources
  penalize; one of N's extra sites refused it on the first request;
- the brief did not say that a search across the ingest lib would meet the privacy hook (a file there holds a
  contact address beside a client's name): four workers lost a command each to it, and the session two;
- F's `settled_by` words had no word for "waits on another job or source", and 16 classes came back `other`;
- M's brief did not say which question number a row of each matter takes.

## Wave 2, as it ran (2026-12-12, 20:53 to 21:01, read from the transcripts)

Four checkers on Opus 5.5, not three: the rows read off outside pages were a checker's worth by themselves. The
claims are `checks/c1.jsonl` to `c4.jsonl`, picked by `tools/select.py`; the brief is in `briefs.md`; each
checker's `verdicts.jsonl` passed `tools/verdictcheck.py`, run by the checker and again by the session.

| | claims | confirmed | corrected | wrong | not reached | calls | tokens |
|---|---|---|---|---|---|---|---|
| c1 the pipeline, RM68, the lock (D, E, H, G) | 83 | 70 | 12 | 0 | 1 | 40 | 170k |
| c2 the model, disagreements, census, names (A, C, F, J) | 96 | 83 | 13 | 0 | 0 | 43 | 198k |
| c3 terms, the app, konomi, Lovable (B, I, K, L) | 83 | 73 | 7 | 1 | 2 | 45 | 128k |
| c4 the two practices (M, N) | 37 | 24 | 13 | 0 | 0 | 28 | 85k |
| | 299 | 250 | 45 | 1 | 3 | | 581k |

- The one wrong row: B's "nothing of library or reader management is built". The library and sign-in
  routes and their two tables exist.
- The corrections are narrowings and recounts; each is in the checker's `checks/<c>-findings.md`, and the
  figures in `ANSWERS.md` are the corrected ones.
- Not reached: two rows on the MangaUpdates client (the privacy hook), and the recount of the 52 lock
  candidates (it needs the census's own logic on a copy).
- The read by a different model (`R24`), by the session at the source: the anchor writer's filter and its
  flag dismissal, the unlabeled boundary insert, the latest-chapter function and its three callers, the
  library routes, the staging table's policy and rename, AniList's terms page. The other 34 corrected rows
  are taken in the checker's words.
- Read as a visitor by the session, with the app's public key (`tools/visitor.mjs`,
  `checks/visitor-2026-12-12.txt`): the staging table, all 375 series and both id registries answer; the
  other pipeline tables give nothing.
- A checker reported that its read of two fetch files printed the contact address into its own tool output:
  the privacy hook does not catch every read, and the brief named one file where there are at least three.

A fifteenth worker, O, was added on my ask during wave 2 (Fandom as a named source, `briefs.md`), on Opus 5.5
with the browser tools: 66 rows, 29 calls, 160k tokens, 31 requests to Fandom. Its report is `O/findings.md`;
no checker has read its rows, and `ANSWERS.md` call 13 says so.

## Wave 3: the answers and my calls

`ANSWERS.md` beside this file: the eleven questions answered, fifteen calls numbered for me, what the session
fixes in wave 4 without a ruling each, and what goes to the roadmap.

Cost to here: wave 1 1.77 million agent tokens, wave 2 0.58 million: 2.35 million where 2.5 was set (2.51 with
worker O); 21 minutes of agents' clock from the first launch to the last verdict.

## The page for my eye: calls 4 and 6 (2026-12-12, the third session)

https://claude.ai/artifact/VJZ4ZrgoSknKK953BKrY58, built by `page/build.py` from rows `page/scripts/pull.sh` saves
(read-only), on the kit's page kit. Three real series: Naruto Shippuden, Beelzebub, Dr. Stone.

- What it shows: each stored anchor and episode type as it is stored today, and as it would be stored (source,
  standing, citations, history); which sources count as independent, set by hand to see what moves; what a
  refresh does to a value by its standing, with the series open or locked
- What stands behind it: every value is a stored row or a typed ruling read 2026-12-12; a second pull built
  the same bytes; the smoke run (`page/scripts/probe.js`) presses every control; rendered at 390 and 1280 px in
  both themes and read by the session
- Worked out by the page, not stored: the words `research`, `derived`, `researched` (from the stored `source`
  alone: `manual` is read as research, since no ruling map holds an anchor for these three); the 29 removed
  rows are E's trace, likely and not proven
- What it found on the way, on Naruto Shippuden's 148 researched anchors: 80 carry a link on the row and 67
  carry none; 25 of the 80 name fewer than two independent sources as cited, and 46 would if Anime Filler
  Guide restates the Fandom wiki. One link in a stored note is cut short (`naruto.fand`)
- Not judged by anyone yet: the four standings' names, `our reading` as a source, what a lock does. Mine

| round | what changed | my words |
|---|---|---|
| 1 | first publish | |

## Ways in, proven 2026-12-12

- Supabase, read and write: `.env.ingest` (the census and the heal ran through it today)
- AniList's API: answers again (a probe 200; 738 media fetched, no refusal)
- AFL, AFG, MangaUpdates, MangaDex, Wikipedia: public pages, read by the crons daily
- konomi: on this machine (`~/Projects/konomi`, branch `wip-2026-10`), read-only for this pass

## What only I can give

1. Who deploys the edge functions on a push to `main`: "most likely Lovable", never seen (`docs/PLAN.md` RM43). A look
   at the Supabase project's integrations, or Lovable's settings, in my browser.
2. The Supabase dashboard's cron and log pages, if a worker's question needs a run's history the tables do not hold.

## Carried in

RM66 (the note's unit), RM67 (a roster's dry run writes through six healers), RM68 (Shippuden's eps 1 to 31), RM65
(its six continues), the 17 series still in resolve debt, the 181 `asterisk_unreviewed` and 84
`type_default_unclassified` rows, and the kit's 28 backend principles no lesson has yet cited
(`kit-index.py --usage`): this review is their first real test.
