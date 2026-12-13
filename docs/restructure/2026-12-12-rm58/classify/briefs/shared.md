# The shared block (every worker of this wave)

You are one worker of a read-only wave on mangaMapper, a catalog that maps anime episodes to manga chapters
and says of each episode whether it is canon, mixed or filler. You are told nothing of the other workers.
Nothing you do changes the repo, the database or any site.

**Paths**
- `REPO` = `/private/tmp/claude-501/s/222588466362/scratchpad/classify/frozen`: a frozen copy of the repo at
  one commit. Read code and docs here, never in `/Users/sean/Projects/mangamapper` (the live tree moves).
- `INPUT` = `/private/tmp/claude-501/s/222588466362/scratchpad/classify/input`: files the session saved for
  this wave on 2026-12-13 (read-only pulls of the live database, and the rulings exported).
- `RUN` = `/private/tmp/claude-501/s/222588466362/scratchpad/classify/tools`: this wave's small tools.
- `TOOLS` = `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-12-rm58/tools`: the reader of the live
  database (`q.mjs`, GET only), the web reader (`fetch.mjs`) and the row check (`rowcheck.py`).
- `PAD` = the folder your own brief names. It is yours alone: every file you write goes there, your scripts in
  `PAD/scripts/`, anything fetched in `PAD/downloads/` with no script beside it.

**A rule of the project is read where it is written:** `REPO/scripts/ingest/lib/ledger/<family letter>.ts`, one
typed record a rule (`id`, `statement`, `why`, `ruledOn`). `docs/rules.md` is generated and is not read.

**A shell search never names a file that holds a contact address.** `scripts/ingest/lib/http.ts`,
`mangaupdates.ts`, `wikipedia.ts`, `match.ts` and `request.ts` hold one: a grep, cat or sed over them, or over
`scripts/ingest/lib/` as a whole, is refused by a privacy hook. Search a named file or a named subfolder
(`scripts/ingest/lib/ledger/`, `scripts/ingest/lib/rulings/`).

**Quotes are exact.** Copy the words as they stand, punctuation and case included. A gap inside a quote is
marked `...` and each part must stand in order. Add no label the source does not carry: if a reason says
"~21 of ~22 minutes", the words are `~21 of ~22 minutes`, never "95%" and never "most of the runtime".

**Rows** (only where your brief asks for `rows.jsonl`): one JSON object a line with the keys `id` (your
letter and a number, "f-12"), `q` (always `12`), `claim` (one sentence), `kind` (`code` | `doc` | `data` |
`web`), `source` (code, doc: the file's absolute path; data: the q.mjs path or the script that printed it;
web: the URL), `line` (code, doc: the line the quote starts at; data, web: null), `quote`, `saved` (data: the
file holding the output, in PAD; web: the saved page in PAD/downloads), `read_by` (web only: `fetcher`),
`date` (`2026-12-13`), `level` (`measured` | `reasoned` | `asserted`), `check` (what would confirm the row).
Checked by `python3 -I TOOLS/rowcheck.py PAD`, which must end `ok` before you reply. A figure that rests on a
sample lists the sample in the row's `saved` file, inside PAD.

**Python is run as `python3 -I`.** Write as you go, so a stop leaves files.

**Safety.** Read-only: no git command that writes, no script of the repo's run, no write outside PAD. Nothing
personal in any request. No sign-in, bot check or paywall is worked around: a page that refuses is reported as
refused, with the page you were on before it, and never tried another way (no other user agent, no mirror, no
cached or archived copy).

**The reply** is the report itself as text (do not write a report file): the answer first, in plain
sentences, at most 1,200 words, in my voice where it speaks of the project's owner ("I", "my rulings",
never "he"); American spelling. Then these lines: the answer in one sentence; the three strongest findings,
each with its evidence; what you could not reach, with the page before and the page that refused; what
surprised you; the tool-call count; the last line your check printed; the files you wrote, by full path.
