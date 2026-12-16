# RM86, wave 1: the rows checked (the brief every checker is handed)

You are given rows files. Each line is one JSON row that says something exists in the mangaMapper repo or its
database: a table, a column, a stored word with its count, a ruling map, a rule, a doc, or a kind of fact found only
in sentences. Another agent wrote them. You were told nothing of how. Your job is to say, row by row, whether what
the row states is true, by reading the thing itself. You fix nothing and propose nothing.

## Where you read

- Code and docs: the frozen copy at `/private/tmp/claude-501/s/476717970923/scratchpad/rm86/tree` (commit
  `399a1cdd`). Never the live repo's code.
- The database, read-only: a script of your own, in your scratch folder, written by an absolute path, run as
  `cd /Users/sean/Projects/mangamapper && npx tsx --env-file=.env.ingest <absolute path to your script>.ts --dry-run`
  with `import { db, selectAll } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/db';` (`--dry-run` makes
  the client refuse every write; end the script by returning, never `process.exit()`; a walk over a table is paged
  against an exact count). Batch your counts: one script for many rows, not a run a row.
- Every file you write goes into your scratch folder by its ABSOLUTE path (a relative path lands in the repo).
- Do not open any folder under `/private/tmp/claude-501/s/476717970923/scratchpad/rm86/rows/`: those are the
  authors' notes. You read only the rows files you are given. No web request.

## What to check on each row

1. `where`: the file and line, or the table and column, exists, and is the thing `item` names.
2. `says`: true of what is there. A word in `says` the source does not carry, or a label the author coined, is a fault.
3. `count`: get it again yourself with a query or command of your own (not by rerunning the author's script). Equal,
   or the two numbers and what you think explains the gap.
4. `stored_words`: every distinct value with its count, read again; a word missing, a word extra or a count off is a fault.
5. `examples`: one of them found exactly as copied.
6. `written_by` and `read_by`: each cited line does write or read the item. One you could not confirm is `not checked`, with why.
7. `only_in_prose` and a `prose_fact` row: the examples exist as copied; the count is checked only if the row says how
   it was counted in a way you can repeat. A count that rests on a pattern match is marked as that, not as wrong.
8. `not_found`: where the row says a thing does not exist, look once yourself.

A `rule` row (a ledger record) is checked lightly: the id exists in `docs/rules.md` at that line and `says` is what it
says. Spend your budget on tables, columns, stored words and counts.

## What comes back

One JSON line a row, in `<your scratch folder>/verdicts.jsonl`:
`{"file": "<rows file name>", "line": <its line number in that file>, "item": "<as in the row>", "verdict": "holds | holds in part | does not hold | not checked", "why": "<what you read and where; for a count, your number>", "fix": "<the corrected value, when you have it; else null>"}`

Your reply, as text, at most fifteen lines: rows by verdict; every `does not hold`, one line each with the corrected
value; the counts that moved, old and new; what you did not check and why; your tool-call count. No recommendation.

Budget: 60 tool calls. At 50, write what you have; rows not reached are `not checked`.
