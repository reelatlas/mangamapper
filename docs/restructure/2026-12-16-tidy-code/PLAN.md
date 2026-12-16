# The tidy's code half and the lessons check-in, 2026-12-16 (the fourth sitting)

The plan and every brief of the wave, written before an agent ran, so a session on any
account picks up from here. What came back and what was done with it is `RECORD.md`
beside this file.

## Scope

- **The tidy's code half:** the code changed since the tidy of 2026-12-12 at `840f5041`
  (297 commits; the docs half read the docs, skills and agents against the first 218 and
  wrote its mark at `61cac2b3`). Read at `f6a0e455`.
- **The lessons check-in:** the 100 finished pieces `upkeep.py --pieces` lists since the
  audit of 2026-12-13 at `e108a601`, and the 21 entries of `docs/LEARNINGS.md` since.
  The first nine entries were read blind in the docs half (checker E: 23 homes held, 6 in
  part, each corrected, `docs/FINDINGS.md` ▸ "Tidy pass, 2026-12-16: the docs half"); the
  mark was not moved then. This wave reads the twelve entries of 2026-12-16.
- **The kit:** open in another session at the start of this one (six uncommitted files:
  B57, B58, K167, T109, T78's added case, the brief hook's "mirror" fix). Nothing is
  written there from here; this check-in writes the pointers once that session commits.

## The wave

Five read-only agents on Opus 5.5, none told of the others. Depth: light for the
check-in, standard for the code half. Estimate: 0.8 M tokens, 40 minutes.

| lane | role | reads | budget (calls) |
|---|---|---|---|
| pieces | worker | the 100 pieces against the log and the runs' records | 50 |
| audit | checker, blind | the twelve entries of 2026-12-16 against the homes they name | 40 |
| lib | checker | `scripts/ingest/lib/**` changed since `840f5041`, tests aside | 80 |
| scripts | checker | the event scripts, `scripts/restructure`, `scripts/measure`, `scripts/design`, `supabase/migrations`, `supabase/tests`, `supabase/functions/_src` | 60 |
| tests | checker | the test files and fixtures changed since `840f5041`, `src/`, `e2e/` | 60 |

Each agent's data goes to its own folder under the session's scratchpad
(`<scratchpad>/tidy-code/<lane>/`), its report comes back as text, and the keepers are
copied beside this file at the wave's end.

## Every brief carries

1. The repo is read at commit `f6a0e455` and never written. Nothing merges while you read.
   `dist/`, `node_modules/`, `supabase/functions/refresh-*/index.ts` (generated bundles),
   `scripts/ingest/lib/labels/baseline/**` and `scripts/ingest/research/**/out/**` are not read.
2. Read `CLAUDE.md` first (the hard invariants and the router). A ledger rule is read by
   id with `python3 -I ~/Projects/claude-kit/tooling/ids.py show mm:<id>`, run as a
   command, never imported.
3. A search finds candidates; reading the file decides. Every row quotes the line it
   rests on, exactly, with `file:line`. A "not found" says where it looked.
4. Rows are JSON lines in your scratchpad folder, one finding a line, no label the source
   does not carry. Before you reply, read your file back with a script and count its lines.
5. No network. Nothing personal in any command. Scripts you write live in your folder.
6. The reply: the report as text (the answer first, at most 1,500 words), then ten lines:
   the answer, the three strongest findings with their evidence, what could not be
   reached and where you looked, the tool-call count, the files written. Text I will read
   is in my voice ("I", "my calls"), never "he".

## Brief: pieces (worker)

**Goal:** rule on each of the 100 finished pieces since the last audit: a lesson the log
holds, a rule already followed, or nothing; and name every piece that taught something
the log does not hold.

**Ruled out:** writing a lesson, proposing a rule, judging the code's quality.

**Read:** the list (`python3 -I ~/Projects/claude-kit/tooling/upkeep.py --pieces`, run in
the repo); each commit's message whole (`git show -s --format=%B <sha>`) and its file
list (`git show --stat --format= <sha>`); `docs/LEARNINGS.md` lines 370 to 537 (the 21
entries since the audit); the sections named "What the brief got wrong", "What the briefs
got wrong" and "What the blind reads caught" in
`docs/restructure/2026-12-16-rm78-step3/RECORD.md`, `docs/restructure/2026-12-12-rm58/wave4b.md`
and `docs/restructure/2026-12-15-rm82/wave2/BRIEF.md`.

**Method:** one row a commit: `{"sha","subject","verdict","ref","evidence"}`. `verdict` is
one of four words. `lesson`: the piece is the fix or the build behind an entry of the log;
`ref` is the entry's title. `followed`: the piece applies a rule that already stood;
`ref` is the id its message cites (a ledger id such as `G61`, or a kit id), and
`evidence` quotes the line of the message that cites it. `nothing`: a ruling of mine, a
label, a look or a build with no surprise; `ref` is where it is recorded (a file and
section). `missing`: the commit's message or a record says something went wrong or was
learned (a fault a blind read found, a brief that misled, a fix of a fix) and no entry of
the 21 holds it; `ref` is one sentence saying what, and `evidence` quotes the words. A
merge commit takes the verdict of the piece it merges. When in doubt between `followed`
and `missing`, say `missing` and quote.

**Output:** `<scratchpad>/tidy-code/pieces/pieces.jsonl`, 100 lines, one per sha in the
list; a script of yours confirms every sha of the list is there once.

## Brief: audit (checker, blind)

**Goal:** say, for each of the twelve entries of `docs/LEARNINGS.md` from line 449 to
line 537, whether each home its `Promoted:` line names holds the entry's rule.

**Ruled out:** the nine entries above line 449 (read on 2026-12-16 already); rewriting an
entry; judging whether the lesson is right.

**Read:** the twelve entries; every file, section or symbol a `Promoted:` line names,
opened at that place. A home in the kit (`~/Projects/claude-kit/...`) is read from the
kit's last commit, `git -C ~/Projects/claude-kit show HEAD:<path>`, since its working
tree holds another session's unfinished work; say so on each such row.

**Method:** one row a home: `{"entry","home","verdict","quote","gap"}`. `held`: the home
says the entry's whole rule (its "What I do now" sentence), and `quote` is the home's
words. `in part`: `gap` says which clause the home lacks, with proposed words. `missing`:
the file or the section is not there, or does not speak of it. `wrong`: the home says
something else. A home that only mentions the words is not `held`. Then, for each entry,
one row with `home` set to `old wording`: search the repo's docs and skills for a
sentence that still states what the entry replaced (the old route, time, count or name),
and quote it or say "none found" with the search you ran. A phrase such as "carried to
the kit's review" or "nothing for the kit" is reported as written, in a row with verdict
`carried`, never judged.

**Output:** `<scratchpad>/tidy-code/audit/audit.jsonl`.

## Brief: lib, scripts, tests (three checkers, one brief, three scopes)

**Goal:** find what a tidy fixes in your scope: what is dead, repeated, stale or held by
nothing, each with the rule it breaks. A tidy changes no behavior; you propose and change
nothing.

**Ruled out, already known and queued:** six series whose episode counts and dates no
daily path recomputes; the scope key three event scripts read by slug; `stitch.ts`
composing scope and ruled totals the other way from the new writer; the keying flaw in
`chain.ts#aggregate`; no stored date for a source's latest chapter; the reading check's
cost growing with the square of a list's rows; eight writers that close a flag as
`dismissed` (RM85); the recap baseline stated four times (RM83); the skills not naming
`episode_chapters` (RM84). Style, naming taste and anything a formatter would change are
also out.

**Your scope's files:** `git diff --name-only 840f5041 f6a0e455 -- <paths>`, with the
paths of your lane in the table above; the lib lane leaves out `*.test.ts` and
`fixtures/`, the tests lane takes them with `src/` and `e2e/`.

**Read as the yardstick:** `CLAUDE.md` ▸ "Hard invariants"; `docs/architecture.md`, the
sections that name your files (`grep -n` for the file's name); for `src/`,
`DESIGN_SYSTEM/foundations.md` and `DESIGN_SYSTEM/parts.md`.

**Look for, and read each candidate before it is a row:**

- an export, a function, an option, a constant, a fixture, a script or a file nothing
  uses: the row carries the `grep -rnw` that shows it (`scripts`, `src`, `supabase`,
  `e2e`, `package.json`, `docs/runbook.md`, `.claude/skills`); an event script the
  runbook's rosters and the skills do not name is a row, and so is a dated one-run script
  kept in a folder of tools;
- a rule written at a call site that the lib already holds, or the same test, regex or
  constant written in two files (`P2`): both places quoted;
- a comment or a docblock that names a function, a file, a column, a word or a behavior
  that is no longer so: the comment and the fact both quoted;
- `TODO`, `FIXME`, `XXX`, a skipped or `only` test, a suppressed lint or type error, a
  cast to `any` that hides a shape: each read against the rule it excepts;
- (tests lane) a test that could not fail on its claim, one that asserts one tool's text
  or one machine's time, a test file whose subject is gone, a rule of the lib changed in
  this stretch with no case; in `src/`, a raw color, size or duration where a token
  stands, an inline style that carries a look, and the three parts the shape check says
  nothing imports (`src/components/ui/dropdown-menu.tsx`,
  `src/components/CollectionSection.tsx`, `src/interfaces/field/index.tsx`): say for each
  whether the repo's own record (a comment, a doc, a commit) says it is kept on purpose;
- (scripts lane) a migration whose table, column or function no code reads; a
  `supabase/tests` file the gate and the docs never run; a script that writes to the
  database with no dry run (`P40`, kit T46): quote how it writes.

**Method:** one row a finding:
`{"file","line","what","rule","sort","evidence"}`. `sort` is `fix` (mechanical, no
change to what anything stores, shows or does), `ask` (it would change a stored value, a
look, a behavior or copy, or the record does not say whether it is kept on purpose) or
`later` (too big for a tidy). `rule` is the id or the checklist line it breaks.
`evidence` is the quoted line and the search. At most 40 rows, the surest first; say how
many candidates you set aside and why.

**Output:** `<scratchpad>/tidy-code/<lane>/findings.jsonl`.
