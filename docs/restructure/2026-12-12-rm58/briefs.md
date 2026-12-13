# RM58, wave 1: the briefs

Written 2026-12-12 on sean-m1, before any agent ran. The plan is `README.md` beside this file; the questions are
`docs/PLAN.md` RM58 (1 to 11). Fourteen workers, each one question, each told nothing of the others. A worker is
sent its own section and the five shared blocks, whole.

In every brief: `REPO` is `/Users/sean/Projects/mangamapper`, `TOOLS` is
`/Users/sean/Projects/mangamapper/docs/restructure/2026-12-12-rm58/tools`, and `PAD` is the worker's own folder,
`/private/tmp/claude-501/s/538199409266/scratchpad/rm58/<its letter>/`.

## The shared blocks

**Start (every brief).** Read `REPO/CLAUDE.md` whole before anything else. After it, read only what your brief
names, by the section it names. A file over 100 KB (`docs/rules.md`, `docs/rulings.md`, `docs/changelog.md`) is
never read whole: search it for the id or the word and read the entries found. A rule is cited by its ledger id
(`P8`, `A1`); to read one, search `docs/rules.md` for the id at the start of a heading or a record.

**The database (briefs that say "live data").** The live database is read only through one command:

```
node --env-file=/Users/sean/Projects/mangamapper/.env.ingest TOOLS/q.mjs --schema --out PAD/data/schema.jsonl
node --env-file=/Users/sean/Projects/mangamapper/.env.ingest TOOLS/q.mjs '<table>?select=a,b&c=eq.x' [--all] --out PAD/data/<name>.jsonl
```

It is GET only (PostgREST: `select=`, `eq.`, `is.null`, `in.(a,b)`, `order=`, `limit=`), prints one row a line,
and ends with `rows <returned> of <total>`: a page is 1,000 rows, so a count is the "of" figure, never the rows
returned, and `--all` pages to the end. Always `--out` into `PAD/data/`, then count and group with a script of
your own in `PAD/scripts/`, which is the record of how a figure was made. Never open, print or copy
`.env.ingest`. Run no script of the repo's (nothing under `scripts/`, no `npm run`): several write to the
database, some on a dry run.

**Rows (every brief).** Your findings are rows in `PAD/rows.jsonl`, one JSON object a line, written as you go so
a stop leaves a file. `python3 -I TOOLS/rowcheck.py` with no argument prints the keys and what each holds. One
claim a row. `quote` is the source's exact words (a gap is `...`, each part found in order); for a `data` row it
is the line of your saved output that carries the figure. A cell the source does not state is `null`: no label,
count, name or date the source does not carry (a function the code does not name is `null`, never the likely
name). `level` is `measured` (a count, a clock, a value read from the data or the code itself), `reasoned`
(argued from what was read, the argument in `claim`) or `asserted` (a doc or a page says so). The other files
your brief names are JSON lines too, each line naming the ids of the rows that stand behind it in a key `rows`.
Before you reply, run `python3 -I TOOLS/rowcheck.py PAD` and fix what it prints: the reply is not done until its
last line is `ok`.

**Safety (every brief).** You write only inside `PAD`: downloads in `PAD/downloads/`, your scripts in
`PAD/scripts/`, saved query output in `PAD/data/`; anything downloaded is read with `python3 -I`, never run. The
repos, the kit and `~/.claude` are read and never written; no git command that changes anything (no checkout,
no switch, no stash, no commit). Nothing personal in any request, row or reply: no name, email, project, path
or account detail in a URL, a header or a search; where the code or the git history holds a contact address,
write `<contact address>` in its place and split the quote around it with `...`; a command that would print
one (`git log` with emails) is not run: ask git for names and dates only. A web page is fetched once, with
`curl -s -L -A "rm58-reader" -o PAD/downloads/<name>`, two seconds apart on one host and at most 25 pages a
host; a page read through the fetcher has no saved copy and its row says `read_by: "fetcher"`. No bot check or
paywall bypassed. A page that refuses (a login, a block, a 403, a challenge) is reported as refused, with the
page you were on just before it and the page that refused, and is never tried another way: no other user agent,
no mirror, no cached or archived copy, no search snippet in its place. `wiki.anidb.net` refused a script on
2026-12-12 and is not requested. Nothing posted anywhere. A kit tool is run as a command, never imported.

**The reply (every brief).** The report itself as text, the answer first, at most 1,000 words, findings by
their row ids. Then ten lines: the answer in one line; the three strongest findings, each with its row id; what
you could not reach or settle, each with what would settle it (for a refused page, the page before it and the
page that refused); what surprised you; your tool-call count; `rowcheck`'s last two lines; the files you wrote.
Do not write a report file: the report is your reply. Text I will read is in my voice ("I", "my rulings"),
never "he".

## A, the model (question 1)

1. **Goal.** For every table and column of the live database, set down what kind of fact it holds and what, if
   anything, records that fact's source, how sure it is, and where it stands (derived, researched, ruled,
   locked), so it can be read where a stored value carries none of them.
2. **Ruled out.** No proposal of a new schema. No judgment of whether a stored value is right. Not what the
   scheduled jobs do over time.
3. **Read.** The live schema (`--schema`). `REPO/docs/architecture.md` §2, §6 and §7. In `REPO/supabase/migrations/`,
   the statements that create or alter a table or a column you are classifying, found by searching for its name
   (the comments beside them count). In `REPO/scripts/ingest/lib/` and `REPO/supabase/functions/_src/`, by
   search, the code that writes a column whose kind you cannot tell from its name. Live data: for every column
   that says where a value came from or where it stands, its values counted (a count a value), and how many
   rows leave it null.
4. **Output**, in `PAD`: `rows.jsonl`, and `columns.jsonl`, one line a column: `table`, `column`, `type`,
   `kind`, `kinds` (when `kind` is `mixed`), `told_apart_by` (the column that says which, or `null`),
   `source_in` (the column or mechanism that records where this value came from, or `null`), `state_in`,
   `confidence_in`, `written_by` (the files that write it, or `null`), `note`, `rows`. `kind` is one of:
   `identity` (an id or key that names a row or joins it to another); `copied` (taken as it stands from one
   outside source); `derived` (computed by our code from other stored values); `researched` (set from a
   research verdict); `ruled` (set by a ruling of mine or a curated map); `mixed` (the same column holds values
   of more than one of those, by the row); `provenance` (its job is to say where another value came from or
   how sure it is); `state` (its job is to say where a row or a value stands in a process); `operational` (a
   run's bookkeeping: a timestamp, a hash, a counter); `note` (free text for a person); `user` (a signed-in
   person's own data); `unknown` (say in `note` what would settle it). Then `summary.json`, by a script of
   yours from `columns.jsonl`: columns by `kind`; how many `copied`, `derived`, `researched`, `ruled` and
   `mixed` columns have `source_in` null, `state_in` null, `confidence_in` null; the tables with no column of
   kind `provenance`.
5. **Budget.** 60 tool calls. Stop at 60 and report what you have.

## B, the sources' own terms against what our code does (question 2)

1. **Goal.** For every outside source the pipeline requests, set down what its maker's own pages say today
   about automated reading, and beside it what our code in fact does, so each place the two differ can be read.
2. **Ruled out.** No request to any source's data pages or API: only its `robots.txt`, its terms, policy and
   API documentation pages, and one request to AniList's GraphQL endpoint with a query for one field, to read
   the rate-limit headers of the response (saved with `curl -D`). No new source proposed. No judgment of which
   source is right about anime.
3. **Read.** `REPO/docs/architecture.md` §1, §4, §4b and §5; `REPO/docs/runbook.md` §2 and §7. The code that
   makes requests: every host named in `REPO/scripts/ingest/lib/` and `REPO/supabase/functions/_src/`, found by
   searching for `fetch(` and `https://`, and the code around each (the headers sent, the wait between
   requests, what a 429 or a 5xx does, whether an ETag or a Last-Modified is sent back). The schedules:
   `cron.schedule` in `REPO/supabase/migrations/`. The makers' pages, starting from these, which answered on
   2026-12-12: `https://docs.anilist.co/guide/rate-limiting`, `https://docs.anilist.co/guide/terms-of-use`,
   `https://api.mangaupdates.com/` (the acceptable use policy is linked from the site, find it from there),
   `https://api.mangadex.org/docs/2-limitations/`, `https://www.animefillerlist.com/robots.txt`,
   `https://www.animefillerguide.com/robots.txt`, `https://www.mediawiki.org/wiki/API:Etiquette`,
   `https://foundation.wikimedia.org/wiki/Policy:User-Agent_policy`; each site's own terms page found from its
   footer; any other host the code requests, the same way.
4. **Output**, in `PAD`: `rows.jsonl`; `sources.jsonl`, one line a source: `source`, `hosts`, `what_we_read`
   (pages, an API), `maker_says` (an object: `rate_limit`, `identification`, `caching`, `conditional_requests`,
   `credit`, `data_license`, `robots`, `automated_use`, each the maker's words in short or `null` when its
   pages do not say), `we_do` (an object with the same keys, from the code, plus `cadence` and `on_429`),
   `rows`; `gaps.jsonl`, one line a difference: `source`, `what`, `maker_says`, `we_do`, `kind` (`over` where
   we ask more than is allowed or asked, `unstated` where the maker says nothing and we chose, `missing` where
   the maker asks for a thing we do not do, `fine` is not a row), `rows`.
5. **Budget.** 60 tool calls, gathering stopped at 45 to write.

## C, which source is trusted for what, and where two disagree today (question 2)

1. **Goal.** For each kind of fact the catalog shows (an episode's type, its chapter anchor, a title, a status,
   a count of episodes, chapters or volumes, an air date, a volume boundary, a relation between two works), set
   down which sources may supply it and in what order, what the code does when two give different values, and
   where two sources disagree in the stored data today, counted.
2. **Ruled out.** No web. No verdict on which source is right in any one case. No new rule proposed.
3. **Read.** `REPO/docs/architecture.md` §1 to §4b. The rules §1 cites at its end (`G5`, `T4`, `I7`, `G41`,
   `G22`, `I20`, `I29`, `G6`) and the rules those name, each read in `REPO/docs/rules.md` by its id. The code
   that turns staged source rows into the catalog's rows (§2 names the path): what it does where sources
   differ, whether the value that lost is kept anywhere, whether a flag is raised. Live data: the staging
   tables (`ingest_*`) against the catalog's tables, `source_map`, and `ingest_flags` counted by `kind`,
   `source` and `status`.
4. **Output**, in `PAD`: `rows.jsonl`; `trust.jsonl`, one line a kind of fact: `fact`, `sources_in_order`,
   `rule_ids`, `on_disagreement` (what the code does, in a sentence), `loser_kept` (`yes`, `no`, `unknown`,
   and where), `flag_raised` (the flag's kind, or `null`), `rows`; `disagreements.jsonl`, one line a pair that
   can be compared in the stored data: `fact`, `source_a`, `source_b`, `compared` (series or rows where both
   state a value), `differ`, `examples` (three series ids), `how` (your script and the saved files), `rows`.
   A pair you could not compare is a line with `differ: null` and why.
5. **Budget.** 60 tool calls.

## D, the pulls and the jobs: what may write what (question 3)

1. **Goal.** For every scheduled job and every script that writes to the database, set down when it runs,
   which tables and columns it may insert, update or delete, under what condition in the code, and whether a
   value set by research or by a ruling of mine can be overwritten or removed by it.
2. **Ruled out.** No script run. Not the history of any one lost value. No fix proposed.
3. **Read.** The schedules: every `cron.schedule` in `REPO/supabase/migrations/`, the latest statement for a
   job being the one that stands. `REPO/supabase/functions/_src/`, each file. `REPO/scripts/ingest/rosters.ts`
   and `run-roster.ts`. Every writer: in `REPO/scripts/ingest/` and its `lib/`, each call of `.insert(`,
   `.update(`, `.upsert(`, `.delete(` or `.rpc(`, with the condition around it. The rules `P8`, `P40`, `P41`,
   `A1`, `A44` and `P3`, by id. `REPO/docs/runbook.md` §1, §2 and §5; `REPO/docs/architecture.md` §4 and §5.
   Live data: `ingest_runs` for the last 30 days, counted by `source` and `status`, with each source's usual
   hour and its failures. Where a job's own schedule or log is held only by the database's `cron` schema or a
   dashboard, which this reader cannot see, say so as a thing only my dashboard shows.
4. **Output**, in `PAD`: `rows.jsonl`; `writers.jsonl`, one line a writer and a table: `writer` (the file),
   `trigger` (the schedule's expression, a roster's name, or `by hand`), `table`, `ops`, `columns`, `guard`
   (the condition that limits the write, quoted, or `null`), `tier_checked` (does it read the row's source or
   tier before it writes: `yes`, `no`, `unknown`), `can_remove_confirmed` (`yes`, `no`, `unknown`, and the path
   by which), `dry_run` (`reads the flag`, `no flag`, `unknown`), `rows`; `schedule.jsonl`, one line a job:
   `job`, `expression`, `what_it_calls`, `defined_in`, `runs_seen_30d`, `failures_30d`, `rows`.
5. **Budget.** 70 tool calls.

## E, RM68 traced to its cause (question 3, its witness)

1. **Goal.** Find from the stored data, the staging tables, the code and the git history what happened to
   Naruto Shippuden's chapter anchors on episodes 1 to 31 after 2026-09-08, and whether the same thing has
   happened to any other series.
2. **Ruled out.** No script run, nothing restored. No web. `REPO/docs/PLAN.md` RM68 says what is known and
   what is a guess ("Likely a re-derive ... not proven"): its cause is one hypothesis to test beside others,
   and it stays open that the anchors were never stored as the record of 2026-09-07 says.
3. **Read.** `REPO/docs/PLAN.md` RM68 and RM65. `REPO/docs/changelog.md`: the entry of the save point of
   2026-09-08 (§12.160) and every entry after it that names the series, AFG or a re-derive, found by search.
   The research and apply records for the series under `REPO/scripts/ingest/` and `REPO/docs/`, found by
   searching for its id. The code that writes or deletes rows of `chapter_anchors` for the AFG source, and the
   rule `P8`. `git log` (names and dates only) for the files that write `chapter_anchors`, from 2026-09-01 to
   2026-09-15. Live data: the series' row, its `chapter_anchors` (every column, with `created_at`), its
   episodes, its row in `source_map`, its AFG staging row (`ingest_afg_pages`: `fetched_at`, `changed_at`,
   `content_hash`, and what the staged page holds for episodes 1 to 31 now), and `ingest_runs` for AFG from
   2026-09-07 to 2026-09-12.
4. **Output**, in `PAD`: `rows.jsonl`; `timeline.jsonl`, one line an event in order: `when`, `what`, `source`
   (a row id), `certainty` (`recorded`, `inferred`); `hypotheses.jsonl`, one line a possible cause: `cause`,
   `for` (row ids), `against` (row ids), `verdict` (`proven`, `likely`, `possible`, `ruled out`),
   `what_would_prove_it`; `others.jsonl`, one line a series that shows the same signature, with the signature
   said in words first (what you counted and why it marks the same event) and your script; and whether any
   record of what the anchors were at the save point still exists (a file, a table, an export), as rows.
5. **Budget.** 60 tool calls.

## F, validation: what is checked, by what, and what nothing checks (question 4)

1. **Goal.** For every class the census reports, set down what it checks, whether code settles it or it waits
   for research or for a ruling of mine, and what brings a stored value back for another look; then, for the
   catalog's main facts, which have no class that reads them at all.
2. **Ruled out.** No script run: a count is read from a record that states it, with its date, or counted by
   your own read of the tables. No new class proposed.
3. **Read.** `REPO/scripts/ingest/audit-ui-truth.ts`, whole, in parts. `REPO/scripts/ingest/lib/census-kinds.ts`.
   The census and heal rosters in `REPO/scripts/ingest/rosters.ts`, and the head comment of each script a
   roster names. `REPO/scripts/restructure/system-census.ts`. `REPO/docs/runbook.md` §3, §4 and §6. The rules
   `P5`, `P30`, `P15` to `P19` and `P21`, by id. `REPO/docs/changelog.md` §12.167 for the last counts.
   `REPO/docs/architecture.md` §6 for the tables. Live data: `ingest_flags` by `kind` and `status`, with the
   oldest open flag of each kind.
4. **Output**, in `PAD`: `rows.jsonl`; `classes.jsonl`, one line a class: `class`, `checks` (a sentence),
   `reads` (tables and columns), `settled_by`, `fixer` (the script, or `null`), `count` and `count_date` (from
   a record, or `null`), `rule_ids`, `rows`. `settled_by` is one of: `healer` (a script fixes it, no person);
   `code-reports` (code finds it, a person fixes it by hand); `research` (it waits for sources to be read);
   `ruling` (it waits for me); `informational` (a count nobody acts on); `other` (say what). Then
   `lookback.jsonl`, one line a thing that reopens a stored value (a source's page changing, a flag, a new
   episode, a count that moved, a person): `trigger`, `what_it_reopens`, `how` (automatic or by hand), `rows`;
   and `unchecked.jsonl`, one line a table or column holding a fact a page shows that no class reads, with how
   you looked.
5. **Budget.** 60 tool calls.

## G, a finished series read against everything that could be open (question 5)

1. **Goal.** From the rules and the census, list every condition a series' stored data would have to meet for
   nothing about it to be open; then read five finished series against that list in the live data, and count
   how many series meet each condition.
2. **Ruled out.** No web: whether a stored value is true is not asked, only whether anything about it is open.
   No script run. No design of a lock.
3. **Read.** The rule `P25` and the rules it names, by id. `REPO/scripts/ingest/lib/census-kinds.ts` and the
   class names in `REPO/scripts/ingest/audit-ui-truth.ts` (search for each name; not the file whole).
   `REPO/docs/runbook.md` §3 and §6. `REPO/docs/STATE.md`, the row "awaiting Sean", for the standing queues.
   Live data: `series` (its status columns, `permanence`, `asterisk_review`, `mapping_mode`), `episodes`,
   `chapter_anchors`, `ingest_flags`, `series_components`, `volume_boundaries`. The five: series whose anime
   and whose source have both ended, chosen to differ, and say why each: one of more than 200 episodes, one of
   a single season, one with filler episodes, one made of several components, one whose source is not a manga.
4. **Output**, in `PAD`: `rows.jsonl`; `checklist.jsonl`, one line a condition: `condition`, `comes_from` (a
   rule id, a class, a queue), `how_read` (the query, or `by a person`), `countable` (`yes`, `no`), `rows`;
   `five.jsonl`, one line a series and a condition: `series_id`, `condition`, `met` (`yes`, `no`, `unknown`),
   `evidence` (a row id); `counts.jsonl`, by a script of yours: the series finished on both sides, and of
   those how many meet each countable condition, and how many meet all of them.
5. **Budget.** 60 tool calls.

## H, permanence as it stands: the rule, the column, the code, the candidates (question 5)

1. **Goal.** Set down what permanence is today: the rule's own words, the stored values and how many series
   hold each, every place the code reads it and what the code then does or refuses, what makes a series a
   candidate, and the candidates with what each waits on.
2. **Ruled out.** No web. No script run. No design of what the lock should be.
3. **Read.** The rule `P25` and every rule that names permanence or a lock, found by searching
   `REPO/docs/rules.md` for `permanence`, `permanent` and `lock`. Every use of `permanence` in `REPO/scripts/`,
   `REPO/supabase/` and `REPO/src/`, by search, with the code around it. `REPO/docs/changelog.md` and
   `REPO/docs/rulings.md`, by search for the same words. Live data: `series` by `permanence`; the candidates
   as the census class defines them (read its definition in `REPO/scripts/ingest/audit-ui-truth.ts` by
   searching for `permanence_candidate`), listed.
4. **Output**, in `PAD`: `rows.jsonl`; `reads.jsonl`, one line a place the code reads permanence: `file`,
   `line`, `what_it_does` (skips a write, refuses, labels, counts, nothing), `protects` (the values or rows it
   keeps from change, or `null`), `rows`; `candidates.jsonl`, one line a candidate: `series_id`, `why` (what
   made it one), `waits_on`, `rows`; and in the report, in three lines, what a refresh does to a series that
   holds the strongest value today, from the code alone.
5. **Budget.** 45 tool calls.

## I, what the app reads, and where a source shows through (question 6)

1. **Goal.** Set down every read the app makes of the database (the table or view, the columns, the filters),
   every place where one source's own name, id, vocabulary or shape reaches the app's code or the screen, and
   what the parked note on a public API says the outside shape would be.
2. **Ruled out.** No design of an API. Not the sign-in or library screens' looks. No script run.
3. **Read.** `REPO/src/data/catalog/` (every file), `REPO/src/integrations/supabase/`, `REPO/src/lib/mapping.ts`,
   and every other file under `REPO/src/` that reads the database, found by searching for `.from(`.
   `REPO/docs/architecture.md` §6, §7 and "Parked: the public-API eventuality". In `REPO/docs/PLAN.md`, RM59's
   sentence on source-neutral names and RM58. In `REPO/supabase/migrations/`, every `create policy` and
   `grant`, for what a visitor who is not signed in may read. The live schema (`--schema`).
4. **Output**, in `PAD`: `rows.jsonl`; `reads.jsonl`, one line a read: `file`, `line`, `table`, `columns`,
   `filters`, `for` (what the screen does with it), `rows`; `shows_through.jsonl`, one line a place:
   `where` (a file and line, a column, a URL, a word on screen), `source`, `what`, `kind` (`name`: a column or
   a variable named for a source; `id`: a source's id used as ours; `vocabulary`: a source's own word for a
   state or a type stored or shown as it came; `shape`: a source's structure kept as stored; `link`: a URL
   built from a source's id), `rows`; `never_read.jsonl`, by a script of yours: the columns of the tables the
   app reads that no read names; `open_to_all.jsonl`: each table with what a visitor may read of it.
5. **Budget.** 50 tool calls.

## J, every kind of named thing in the data system (question 7)

1. **Goal.** List every kind of named thing in the data system (a rule and its id, a ruling map and its keys,
   a census class, a flag's kind, a source's name, a tier, a run's source and status, an episode's type, a
   table and how its columns are named, a script and how scripts are named, a roster), and for each kind: where
   its list is defined, how many there are, whether a tool holds the list (generated, or checked by a gate),
   and where one idea goes by two names or one name means two things across the code, the docs, the database
   and the screen.
2. **Ruled out.** No renaming proposed, no id scheme designed. No web.
3. **Read.** `REPO/docs/rules.md`, its first 150 lines (the family strip and the alias index) and no more.
   The layout of `REPO/scripts/ingest/lib/ledger/` and `REPO/scripts/ingest/lib/rulings/` (file names, and one
   file of each read whole). `REPO/scripts/ingest/lib/census-kinds.ts`. `REPO/docs/restructure/T4-GLOSSARY.md`.
   `REPO/scripts/ingest/rosters.ts`. `REPO/scripts/restructure/ledger-check.ts` and `system-census.ts`, their
   head comments. Live data: the distinct values, counted, of every column that holds a word from a fixed set
   (`ingest_flags.kind`, `.source`, `.status`; `chapter_anchors.source`, `.continue_kind`, `.continue_source`;
   `episodes.type`, `.format`, `.minted_by`; `ingest_runs.source`, `.status`; `series.status`, `.format`,
   `.mapping_mode`, `.permanence`, `.visibility`, `.asterisk_review`, `.source_relation`;
   `source_map.match_method`, `.disposition`; `episode_correspondence.alignment`, `.origin`), each set beside
   the list in the code that is meant to hold it. For what the kit gives its docs: in
   `/Users/sean/Projects/claude-kit/docs/PLAN.md` the item R40, and `python3 -I
   /Users/sean/Projects/claude-kit/tooling/ids.py` run with no argument for its usage, then `show mm:MO13` as
   one example.
4. **Output**, in `PAD`: `rows.jsonl`; `kinds.jsonl`, one line a kind: `kind`, `defined_in`, `count`,
   `held_by` (`generated`, `checked by a gate`, `a type in the code`, `nothing`), `stored_values_outside_list`
   (values in the database the code's list does not have, or `[]`), `rows`; `clashes.jsonl`, one line a clash:
   `idea`, `names` (each with where it is used), `type` (`two names for one idea`, `one name for two ideas`),
   `rows`; `kit.jsonl`: what the kit's id system does for a doc's items, as rows of what it gives (an id
   grammar, a resolver, a generated index, a check), each with its words.
5. **Budget.** 60 tool calls.

## K, konomi read beside this repo (question 10)

1. **Goal.** Read konomi's data system beside mangamapper's and set down, for the stored shapes, the pulls,
   the checks on stored data, and how rules and lessons about data are kept, what each repo does that the
   other does not, each with its file and line in both.
2. **Ruled out.** No live data of konomi's. No web. Nothing of konomi's interface. In konomi, `_sandbox/` is
   fenced by its own entry file and I have not asked for it: it is not read, listed or searched. No branch is
   switched: konomi is read as checked out (say which branch `git -C /Users/sean/Projects/konomi branch
   --show-current` prints).
3. **Read.** `/Users/sean/Projects/konomi/CLAUDE.md` whole, first, after mangamapper's. Then in konomi:
   `DATA_SOURCING.md`, the data docs its entry file points at, `supabase/` (migrations and functions),
   `scripts/` and `tag-rules/` by their file names and head comments, and the code that fetches from outside.
   In mangamapper: `REPO/docs/architecture.md` §1, §2, §4, §5 and §6; `REPO/docs/runbook.md` §1 to §4;
   `REPO/scripts/ingest/lib/` by its file names and the head comments of the modules that fetch, resolve or
   gate. The kit's backend practice, `/Users/sean/Projects/claude-kit/practices/backend-and-data.md`, read
   whole, for the last column only.
4. **Output**, in `PAD`: `rows.jsonl` (a konomi file is a `code` or `doc` row like any other; `q` is 10);
   `compare.jsonl`, one line a practice: `topic` (`shape`, `provenance`, `pull`, `politeness`, `check`,
   `rules-and-lessons`, `ids-and-names`, `other`), `practice` (a sentence), `konomi` (what it does, or `null`),
   `mangamapper` (what it does, or `null`), `who_has_it` (`konomi`, `mangamapper`, `both, differently`),
   `in_kit` (the kit rule's id that already says it, or `null`), `general` (`yes` when it would hold for any
   project that leans on outside data, `no`, and a line why), `rows`.
5. **Budget.** 60 tool calls.

## L, Lovable: what it does for this project, and what holding each part ourselves takes (question 11)

1. **Goal.** Find every trace of Lovable in this project and set down each thing it does or holds for it
   today, how sure that is (seen, inferred, not seen), what the makers' own pages say it costs and what holding
   that part ourselves would take, and the list of what only my own dashboards can show.
2. **Ruled out.** No sign-in anywhere, no dashboard. No deploy, no change to any setting. No recommendation
   of a host other than the ones the project already uses.
3. **Read.** Every mention of Lovable in `REPO` outside `node_modules` (search without regard to case), with
   the lines around each: `REPO/docs/PLAN.md` RM43 and RM9, `REPO/docs/STATE.md`,
   `REPO/docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ "My calls" (11), the changelog's entries.
   `REPO/supabase/config.toml`, `REPO/.github/` if it exists, `REPO/package.json`, `REPO/vite.config.ts`,
   `REPO/index.html`, `REPO/vercel.json` if it exists. `git log` (author names and dates only, never emails):
   which authors have committed, how many commits each, the first and last date of each, and what the commits
   of any author that is not me touched. The makers' pages: `https://docs.lovable.dev/` (what it does with a
   GitHub repo and a Supabase project on a push; what its plans include), `https://lovable.dev/pricing`,
   `https://supabase.com/docs/guides/functions/deploy` and the pages it links on deploying functions from
   GitHub or from a command, `https://supabase.com/pricing`.
4. **Output**, in `PAD`: `rows.jsonl` (`q` is 11); `holds.jsonl`, one line a thing: `thing` (a deploy, a
   build, a host, a secret, a domain, an integration, an ownership, a bill), `evidence` (`seen`, `inferred`,
   `not seen`), `what_lovable_does`, `ourselves` (the steps, from the maker's page), `cost_with`,
   `cost_without` (each a maker's stated price with its page, or `null`), `rows`; `dashboard.jsonl`, one line
   a thing only my dashboards show: `question`, `where_to_look` (the product and the settings page's name, as
   its docs name it), `why_it_matters`.
5. **Budget.** 45 tool calls.

## M, practice: how reference databases record a value's source, its standing and its lock (questions 1, 5, 9)

1. **Goal.** Set down how long-lived reference databases that many people and programs edit record where a
   single value came from, say how sure it is or which of two conflicting values is preferred, protect a
   settled value from later automated or casual change, and reopen it, each from the database's own
   documentation and policy pages.
2. **Ruled out.** `REPO` is not read past its entry file, and nothing of how it stores data: this is the
   field's practice, gathered blind. No advice for any one project until the last five lines. Not how any of
   them crawl other sites. `wiki.anidb.net` is not requested.
3. **Read.** The makers' own pages, fetched fresh and read whole, starting from these, which answered on
   2026-12-12: MusicBrainz (`https://musicbrainz.org/doc/Introduction_to_Voting`, and from its documentation
   index the pages on edits, auto-editors, data quality and bots); Wikidata
   (`https://www.wikidata.org/wiki/Help:Ranking`, `https://www.wikidata.org/wiki/Help:Sources`, and its pages
   on page protection and on bots); OpenStreetMap (`https://wiki.openstreetmap.org/wiki/Key:source`, and its
   pages on changeset tags, the import guidelines and the automated edits code of conduct); TheTVDB
   (`https://thetvdb.com/api-information`, `https://github.com/thetvdb/v4-api`, and what its pages say on
   locked records and moderators); and at most two more of your choice that hold records edited by many and
   read by machines, with why each was chosen. Where a page links a debate or a reversal of the practice,
   read it and mark the row `layer: 3`.
4. **Output**, in `PAD`: `rows.jsonl`, each row `kind: "web"` with three more keys: `database`, `layer` (2
   for a maker's documentation or policy, 3 for a debate it links) and `tier` (`primary`, `practitioner`,
   `secondary`); `practices.jsonl`, one line a database and a matter: `database`, `matter` (`source of a
   value`, `confidence or preference`, `lock`, `who may lock`, `what reopens`, `import against stored`, `what
   went wrong`), `what_it_does` (a sentence), `unit` (what the mechanism attaches to: one value, one record,
   one edit, one page), `rows`; `sources.md`, every page opened and what it holds. End the report with your
   own estimate, marked as yours, in five lines: what the databases agree on, and where they differ.
5. **Budget.** 60 tool calls, gathering stopped at 45 to write.

## N, practice: what a well-behaved automated reader does (question 2)

1. **Goal.** Set down what the standards, and the published policies of large sites that are read by
   programs, say a well-behaved automated reader does: how it identifies itself, how fast it asks, how it
   avoids asking for what has not changed, what it does when told to slow down, and what gets a reader blocked.
2. **Ruled out.** `REPO` is not read past its entry file: this is the field's practice, gathered blind. Not
   the terms of any one anime or manga site. No tool or library recommended. No advice for any one project
   until the last five lines.
3. **Read.** The standards, the sections that bear on it: RFC 9309 (`https://www.rfc-editor.org/rfc/rfc9309.html`),
   RFC 9110 on conditional requests, `Retry-After` and `User-Agent`
   (`https://www.rfc-editor.org/rfc/rfc9110.html`), RFC 9111 on caching, RFC 6585 on 429. The policies:
   Wikimedia (`https://foundation.wikimedia.org/wiki/Policy:User-Agent_policy`,
   `https://www.mediawiki.org/wiki/API:Etiquette`), MusicBrainz
   (`https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting`), the OpenStreetMap Foundation
   (`https://operations.osmfoundation.org/policies/api/`), and at most four more large sites' published
   policies for programs that read them, with why each was chosen. Each fetched fresh; a standard is quoted
   by its section number.
4. **Output**, in `PAD`: `rows.jsonl`, each row `kind: "web"` with two more keys: `layer` (2) and `tier`
   (`normative` for a standard's requirement, with its word: MUST, SHOULD, MAY; `policy` for a site's own
   rule; `guidance` for advice); `practices.jsonl`, one line a practice: `matter` (`identification`, `rate`,
   `conditional requests`, `caching`, `backoff`, `robots`, `bulk copies in place of crawling`, `what gets a
   reader blocked`, `other`), `practice` (a sentence), `strength` (`standard requires`, `standard recommends`,
   `several sites require`, `one site requires`, `advice`), `rows`; `sources.md`. End the report with your own
   estimate, marked as yours, in five lines: the floor every reader should meet, and what is a site's own
   choice.
5. **Budget.** 50 tool calls, gathering stopped at 40 to write.

# RM58, wave 2: the checkers' brief

Written 2026-12-12 when the fourteenth worker landed. Four checkers, not the three planned: the rows read off
outside pages (63 of them, about 50 pages to fetch again) are a checker's worth by themselves. Each is sent this
section whole, with its own claims file and folder written in. What a checker gets is `checks/<checker>.jsonl`,
picked by `tools/select.py` (its head says the rule): 83, 96, 83 and 37 claims. A checker is never given a
worker's report, its other files or its scripts.

`REPO`, `TOOLS` as in wave 1; `CLAIMS` is the checker's claims file; `PAD` is its own folder.

1. **Goal.** Give every line of `CLAIMS` one verdict against its own source, read or counted by you: is the
   `claim` true of what the source says or holds?
2. **Ruled out.** No worker's folder is opened, with one exception in step 4 (a saved page whose address now
   refuses). No new findings: a thing you notice beside a claim goes in one line at the end of your reply, not
   into a verdict. No fix proposed. No script of the repo's run (several write to the database).
3. **Read.** `REPO/CLAUDE.md` whole, first. Then, for each claim, its own `source`, and as much around it as
   the claim needs: the function whole where the claim says what code does; the rule's whole record where it
   quotes a rule; the page's whole section where it quotes a page. A file over 100 KB is searched, not read
   whole.
4. **Method, by the claim's `kind`.** The claim's `check` note says what its author thought would confirm it;
   it is a lead, not a limit.
   - `code`, `doc`: the quote is already proven to stand in the file. Judge the claim: read the code around
     the line and say whether it does what the claim says, under the conditions the claim states. A claim
     that something is never done, or that no file does it, is tested by a search of your own, and the search
     goes in `how`.
   - `data`: do not open the `saved` file. Make the read again through `TOOLS/q.mjs` into `PAD/data/` and
     count with a script of your own in `PAD/scripts/`; your figure goes in `found`. Where the claim is a
     figure the worker built (a comparison, a rebuild of what a writer would do, a simulation), build it again
     from the rule as the code states it, by your own script; if that will not fit your budget, the verdict is
     `could not reach` and `how` says what it would take.
   - `web`: fetch the page again (the safety block's command), find the words, and judge the claim against the
     section they stand in. If the page refuses now, the verdict is `could not reach`; then, and only then,
     open the claim's `saved` copy and say in `found` whether it holds the words ("read from the worker's
     copy").
   The verdicts: `confirmed` (the source says it); `corrected` (true in part: the source says something
   narrower, wider or other, and `correction` gives the right words or figure); `wrong` (the source
   contradicts it; `correction` quotes it); `could not reach` (the source did not answer, or a command was
   refused; `how` says what was tried and what came back). Never a guess, never an average.
5. **Output**, in `PAD`: `verdicts.jsonl`, one JSON object a claim, written as you go: `id`, `verdict`,
   `found`, `how`, `correction`. Before you reply, run `python3 -I TOOLS/verdictcheck.py CLAIMS
   PAD/verdicts.jsonl`; the reply is not done until its last line is `ok`.
6. **Budget.** BUDGET tool calls. At the budget, every claim not yet read gets `could not reach` with `how:
   "not read: budget"`, and you reply.
7. **Safety.** The wave 1 safety block, whole, with this added: a command that reads
   `REPO/scripts/ingest/lib/mangaupdates.ts` has been refused by this machine's privacy hook (the file holds a
   contact address beside a client's name), and other files may be refused the same way. A refused command is
   not run again in another form and the file is not read another way: the claim is `could not reach`, with
   the hook's words in `how`.
8. **The reply.** A table of every claim that is not `confirmed` (`id`, verdict, what the source says), ranked
   by the damage the claim would do if it were believed. Then five lines: the counts by verdict;
   `verdictcheck`'s last two lines; your tool-call count; which corrected or wrong rows I should read for
   myself first; one line for anything you noticed beside the claims. No report file. Text I will read is in
   my voice ("I", "my rulings"), never "he".

# RM58, a fifteenth worker, added in wave 2 on my ask: O, Fandom as a named source (question 2)

My words, 2026-12-12: "fandom pages in general for like movies and shows and series can have really good info
... maybe we need to evaluate if it is a good source and how we can use it and give it its place". Sent with the
wave 1 shared blocks, whole. The ways in, proven the same hour: a Fandom wiki's `api.php` answers a plain
program (200, JSON, `community.fandom.com`); a Fandom wiki's web page answers a script with a browser check
(403, `anidb.fandom.com`) and opens in my Chrome.

1. **Goal.** Set down what is needed to give Fandom's wikis their place as a source here: what Fandom's terms
   and license ask of a program that reads its wikis and of a site that uses what it read; how its API may be
   used; what a series' own wiki holds for our two facts (which chapters an episode adapts; whether an episode
   is canon or filler) and how alike the wikis are in holding it; how this project's research uses Fandom
   today; and what the page I linked, `MediaWiki:Gadgets-definition` on Community Central, is.
2. **Ruled out.** Nothing edited, posted, enabled or changed on any wiki or in my account: no gadget switched
   on, no preference touched, no sign-in or sign-out. No bulk pull: at most 60 requests to Fandom in all, two
   seconds apart, one page a request. No recommendation of which place Fandom should take until the last five
   lines.
3. **Read.**
   - Through the API, with `curl -s -A "rm58-reader"`, saved in `PAD/downloads/`: on
     `https://community.fandom.com/api.php`, `action=parse&page=<title>&prop=wikitext&format=json` for
     `MediaWiki:Gadgets-definition` and for Community Central's help pages on the API, on bots and automated
     access, and on licensing (find their titles with `action=query&list=search`); and
     `action=query&meta=siteinfo&siprop=general|statistics|rightsinfo`.
   - Fandom's own terms: `https://www.fandom.com/terms-of-use` and `https://www.fandom.com/licensing`. Try each
     once with `curl`. If it refuses, read it in my Chrome through Claude in Chrome (my go, given 2026-12-12,
     covers reading Fandom's pages there): load the `mcp__claude-in-chrome__*` tools in one ToolSearch call,
     confirm with `list_connected_browsers` that the browser is this computer's, work in one new tab of your
     own, save each page's text whole to `PAD/downloads/<name>.txt` (`read_by: "browser"`), and close the tab
     when done. A page that refuses there too is reported and left.
   - Five series' wikis the research here cites most: `naruto`, `dragonball`, `onepiece`, `rezero` and
     `gintama` (each `<name>.fandom.com/api.php`). For each: `siteinfo` (pages, active users, the license), and
     the wikitext of one early episode's page, found by search, read for whether and how it states the
     chapters the episode adapts (the field's own name) and anything on canon or filler.
   - In `REPO`: `.claude/agents/research-agent.md`, whole (how research is told to reach Fandom, and the traps
     on record); the count of mentions of each `*.fandom.com` host under `scripts/ingest/research/` and
     `docs/`, by a script of yours (hosts and counts only); `docs/architecture.md` §1 and "Access";
     `docs/runbook.md` §7.
4. **Output**, in `PAD`: `rows.jsonl` (`q` is 2); `terms.jsonl`, one line a matter: `matter` (`automated
   reading`, `rate`, `identification`, `bots`, `license of the text`, `facts and data`, `attribution`,
   `commercial use`, `the API`, `other`), `says` (Fandom's words in short, or `null` when its pages do not
   say), `rows`; `wikis.jsonl`, one line a wiki: `host`, `pages`, `active_users`, `license`, `episode_page`,
   `chapters_field` (the field's name, or `null`), `type_field` (or `null`), `note`, `rows`; `use_today.jsonl`:
   what the research definition says of Fandom, and the hosts with their counts; `gadgets.md`: what the
   gadgets page is and whether anything in it bears on reading data, in ten lines. End the report with your
   own estimate, marked as yours, in five lines: what each of three places would rest on (a cited research
   source, as today; a cross-check a census reads on a schedule; a writer of stored values).
5. **Budget.** 60 tool calls.
