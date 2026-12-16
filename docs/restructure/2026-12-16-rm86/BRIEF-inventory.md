# RM86, wave 1: what exists today, listed (the brief every inventory worker is handed)

RM86 (`docs/PLAN.md`) is a design note for one model of an IP: works, their units, and the links between them. My
rule before any shape is proposed: what exists is listed first, every item, in the words as stored, each with a few
words on what it says and its count. You list one lane of what exists. You propose nothing: no shape, no table, no
opinion on what should change.

## Where you read

- **Code and docs:** the frozen copy of the repo at `/private/tmp/claude-501/s/476717970923/scratchpad/rm86/tree`
  (commit `399a1cdd`). Read `CLAUDE.md` there first. Never read code from `/Users/sean/Projects/mangamapper` itself:
  it changes under you while this wave runs.
- **The database, read-only:** a script of your own, kept in your scratch folder, run from the live repo's root:
  `cd /Users/sean/Projects/mangamapper && npx tsx --env-file=.env.ingest <your script>.ts --dry-run`
  (`--dry-run` makes the shared client refuse every write). Import the client as
  `import { db, selectAll } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/db';`. End the script by
  returning, never `process.exit()`. A walk over a table is paged against an exact count (`selectAll` does it) and
  the script fails if it read fewer rows than the count.
- You change no file in either copy of the repo, write nothing to the database, and make no web request.

## What a row is

One JSON object a line, in `<your scratch folder>/rows.jsonl`. One row for each ITEM of your lane: a table; a column
that carries structure (an identity, a kind, a link to another row, a place in an order); a stored word (one row for
the column, its words inside); a typed ruling map; a rule of the ledger that governs the lane; a doc that holds
instances; a family of facts that lives only in a sentence.

```json
{"lane": "<your lane's name>",
 "item": "<its name as the code or the table writes it>",
 "kind_of_item": "table | column | ruling_map | rule | doc | prose_fact",
 "where": "<table.column, or path:line in the frozen copy>",
 "says": "<what it holds, 25 words at most, in the source's own words where it has them>",
 "count": 54,
 "count_from": "<the query, or the command, that returned the count>",
 "stored_words": [{"word": "<as stored>", "count": 12}],
 "written_by": ["<path:line of each script or function that writes it>"],
 "read_by": ["<path:line of each place that reads it, the screen's files included>"],
 "rules": ["<ledger ids cited at that place, as written: I41, A47>"],
 "examples": ["<two real rows or entries, copied exactly, keys and values>"],
 "links_to": ["<another table, column or map this item points at, and by which key>"],
 "only_in_prose": "<a fact this item carries in a sentence and not in a column: what, how many, two examples copied exactly; or null>",
 "not_found": "<anything the lane names that you could not find, and where you looked; or null>"}
```

- `kind_of_item`, defined: `table` a database table; `column` one column of one; `ruling_map` a typed map under
  `scripts/ingest/lib/rulings/`; `rule` a record of the ledger (`docs/rules.md`); `doc` a Markdown file that holds
  instances; `prose_fact` a kind of fact found only inside sentences (a note's text, a ruling's reason).
- No label the source does not carry. Where a table has no word for a thing, do not coin one: describe it in `says`
  and leave the field that would name it empty. Example of what not to write: a season number the row does not hold.
- A count is a number a query or a command returned in this run, with that query in `count_from`. Never a count
  from a doc, a comment or this brief. A count you could not get is `null`, with why in `not_found`.
- `stored_words` lists every distinct value of a column that holds a fixed set of words, each with its count. A
  free-text column gets none; say in `says` that it is free text.
- `examples` are copied exactly, never tidied.
- Rows a blind checker will read must stand alone: a sample you counted is listed in the rows file itself.

## Before you reply

Run, and fix what it prints: `python3 -I /private/tmp/claude-501/s/476717970923/scratchpad/rm86/rowcheck.py <your rows.jsonl>`
(it holds each row to the shape, and each `path:line` to a line that exists in the frozen copy).

## Your reply

As text, at most twelve lines: rows written, by `kind_of_item`; the three items of your lane that carry the most
facts in prose instead of columns, with counts; what you could not find; the one row you are least sure of and why;
your tool-call count. No recommendation, no footer.

Budget: 45 tool calls. At 38, stop gathering and write what you have.
