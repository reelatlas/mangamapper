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
