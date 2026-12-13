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
