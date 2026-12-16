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

## Brief: builder T (the tests lane's fixes)

**Goal:** make the ten mechanical fixes below in the lib's test files. No lib file that is
not a test or a fixture changes, no case is weakened or removed but the one line row 9
names, and what each case asserts about the product stays as it is.

**Start from:** `6e9d943b` (pushed). Read `git log -1` before the first edit.

**Read:** `CLAUDE.md` (the hard invariants, the Profile's `gate:` line); each file below
at the lines named; `scripts/ingest/lib/episode-chapters.test.ts` lines 28 to 40 (how a
test finds the newest migration that names a thing); nothing else.

**The edits, each by its words:**

1. `scripts/ingest/lib/rulings/source-status.test.ts`: the regex literals
   `/\.manga_status\s*=(?!=)\s*([^;\n]+)/g` and `/\bmanga_status\??:\s*([^,;}\n]+)/g`
   stand at lines 118 and 122 (the scan) and again at 144 and 145 (the case "sees a write
   that bypasses the gate"). After: each literal is written once, as a named constant, and
   the scan and the case both use it, so the case runs the scan's own patterns.
2. `scripts/ingest/lib/episode-chapter-readings.test.ts:863` and
   `scripts/ingest/lib/episode-chapters-write.test.ts:145` each define a `fakeStore`. After:
   one fake in `scripts/ingest/lib/fixtures/` (the write test's, the fuller one), imported
   by both. If a case of the readings test depends on something the cut-down fake does
   differently, stop on this row and say which case.
3. `episode-chapter-readings.test.ts` lines 3 and 4. Before: "No case here rests on what
   chaptersNamedAnywhere names inside a page list with a comma (builder N narrows that
   while this is built)". After: a sentence that is so today: cases here (`157 (p.18-20,
   158 p.1-3)` among them) rest on that reading as builder N narrowed it (`8abc272c`).
4. `scripts/ingest/lib/episode-chapters-convert.test.ts:430` reads
   `docs/restructure/2026-12-16-rm78-step3/greedy-held.jsonl`. After: the same bytes
   copied to `scripts/ingest/lib/fixtures/greedy-held-2026-12-16.jsonl` (proved with
   `cmp`), and the test reads the fixture; the record's file stays where it is.
5. `episode-chapters-write.test.ts:129` reads
   `'supabase/migrations/20261216100000_replace_episode_chapters.sql'` by name. After: the
   four cases read the newest migration that defines `replace_episode_chapters`, found the
   way `episode-chapters.test.ts` finds its constraint, and fail loudly when none does.
   Today that is the same file.
6. `scripts/ingest/lib/request-callers.test.ts` says "every reader in lib/ goes through
   lib/request.ts" and has no case for `scripts/ingest/lib/match.ts`, whose AniFiller seed
   reader moved from a bare `fetch(` to `request(...)` in this stretch. After: a case for
   it in the file's own manner. If the file's manner cannot reach `match.ts` without the
   network or the database, leave the row and say why.
7. `scripts/ingest/lib/labels/labels.test.ts:1`. Before: "held to the frozen baseline of
   2026-12-14". After: held to the frozen baseline `LABELS_BASELINE` names
   (`labels/index.ts`), with no date written in the header.
8. `episode-chapters-convert.test.ts:972`. Before: "the blind read's fuzz (fuzz.ts)".
   After: "the blind read's fuzz" (no file of that name is in the repo).
9. `scripts/ingest/lib/anchors.test.ts:193`: the line `not.toBe('wikipedia')` cannot fail
   once line 192's `toBe('afg-continua')` passes. After: line 193 removed.
10. `census-checks.test.ts:13`, `census-map.test.ts:12` and `census-kinds.test.ts:9` each
    hold `const AUDIT = readFileSync(resolve(process.cwd(), 'scripts/ingest/audit-ui-truth.ts'), 'utf8');`
    with the same comment. After: one export in `scripts/ingest/lib/fixtures/`, imported by
    the three.

**Proof:** rows 1 and 5 are each shown able to fail: break the thing the case guards (a
character of the scan's pattern; a second, newer migration file that redefines the
function with one guard line taken out), read the case fail, put it back, and say what
you read. Nothing is left behind from either.

**The gate and the commits:** the Profile's `gate:` line, whole, its output sent to a file
in a folder of your own under the scratch folder with the chain in parentheses,
`(gate) > <file> 2>&1 && git add ... && git commit ...`. One gate, then three commits
staged by path: `test(tidy): shared fixtures for the store fake, the greedy list and the
census source` (rows 2, 4, 10), `test(tidy): four cases that could not fail on their
claim` (rows 1, 5, 6, 9), `test(tidy): three stale comments` (rows 3, 7, 8). A timeout is
read as load first (`uptime` beside the suite's duration, kit T30), never rerun blind.
Never push.

**Budget:** 60 tool calls.

## Brief: builder S (the lib and scripts lanes' fixes)

**Goal:** make the fixes below in `scripts/ingest/lib/` and the scripts, then rebuild the
edge bundles. Every row but the two under "Two fixes" leaves what the code stores, prints
to a run's note and returns exactly as it is: a value written twice gets one home and the
other place reads it; a dead thing goes; a comment says what is so.

**Two goals that can pull apart:** where giving a value one home would need a new import
that makes a cycle, a change to `lib/db.ts`, or an edit of a test file other than the one
row 23 names, the row is left and you say why. Leaving a row wins over forcing it.

**Start from:** `6e9d943b` (pushed). Read `git log -1` before the first edit.

**Read:** `CLAUDE.md` (hard invariants `P2`, `P3`, `P8`; the Profile's `gate:` line); each
file below at the lines named, and each constant's users (`grep -rnw <name> scripts src
supabase/functions/_src`); nothing else.

**Dead code (commit 1, `chore(tidy): dead code out of the lib and the census`):**

1. `scripts/ingest/lib/coverage.ts:407` `export const WALK_NOTE_PREFIX = 'C2 walk (2026-09-07)';`
   is used nowhere. After: `continues.ts:24`'s list `HEALER_NOTE_PREFIXES` is the one
   place its literal stands; the constant and its docblock go.
2. `scripts/ingest/lib/rulings/chapter-spaces.ts:635` `export const seriesIdsForManga`,
   used nowhere, goes with its docblock.
3. `scripts/ingest/audit-ui-truth.ts:1304` and `:1305`, the `eightySix` lookup and its
   `console.log('\n86 row:' ...)`, a debug print for one series since `c380854c`, go.
4. `scripts/ingest/audit-ui-truth.ts:34` is a second `import ... from './lib/census-checks'`;
   the first is at `:15`. After: one import.
5. `scripts/design/touch-fields.mjs:16` `for (const path of ['/']) {` loops over one path.
   After: no loop, the one path named.
6. `scripts/ingest/lib/anilist.ts:187` `(e.node as any)` strips `popularity`, which the
   node's declared type (`:93` to `:98`) already has. After: no cast.

**Comments (commit 2, `chore(tidy): comments level with the code`):**

7. `scripts/ingest/lib/episode-chapters.ts:97` names `(lib/episode-chapters-write.ts#rowFaults)`,
   removed in `fbafc655`. After: it names `listFaults`.
8. The block headers of `labels/series.ts`, `episode-and-work.ts`, `episode-parts.ts`,
   `not-in-source.ts` and `chapter-position.ts` (line 4 each) say "the frozen baseline in
   ./baseline/2026-12-15-rows/", and `labels/any-value.ts:4` says `2026-12-16-read-from`.
   After: each says the baseline `LABELS_BASELINE` names (`labels/index.ts`), no folder.
9. `labels/index.ts:8` says "Nothing in the pipeline or the app imports this yet (stage 2
   switches the readers)." After: it says who imports it today: the census
   (`audit-ui-truth.ts`, `columns` and `wordsOutsideList`).
10. `labels/index.ts:63`'s docblock writes the baseline's name, "(2026-12-16-best-estimate)".
    After: it says `LABELS_BASELINE`.
11. `scripts/ingest/lib/census-checks.ts:3`'s header says the census's one write "could
    move out of it" (it has: `audit-ui-truth.ts:9` says the census writes nothing) and
    that the healer and the class read "the same derivation" (the healer takes
    `!s.asterisk_review`, the class lists `asterisk_review !== 'approved'`). After: both
    sentences say what is so, the two tests named as they are.
12. `scripts/ingest/lib/c3.ts` lines 6 and 7 name consumers that are gone ("consumed by the
    parity healer ... and by audit-ui-truth's continue_skip_unnoted class"). After: the
    header names its one importer, `history/heal-parity-continues.ts`.
13. `scripts/ingest/lib/episode-chapter-readings.ts:462` says "(the check of a list is
    linear in its rows)". The check is not linear (its test's case 8 holds it to the
    square). After: the clause is gone; "each found once a list" stays.
14. `scripts/ingest/research/batch25/validate.ts:1` `// Batch-20 landing gate` and
    `scan.ts:1` `// Batch-20 contradiction scan`. After: Batch-25.

**One home (commit 3, `chore(tidy): one home for eight values written twice`):**

15. `anchors.ts:364` `DERIVED_SOURCES = ['afg', 'afg-continua', 'mu']`,
    `episode-chapters.ts:44` `EPISODE_CHAPTER_DERIVATION_WRITERS = ['afg', 'afg-continua', 'mu']`
    and `audit-ui-truth.ts:362` `['mu', 'afg', 'afg-continua'].includes(a.source)` are
    `P8`'s derivation tier three times. After: one list, the other two read it, both
    exported names kept so no caller changes.
16. `coverage.ts:38` `STORED_CONTINUE_KINDS = ['open', 'walk', 'post_series']` and
    `continues.ts:38` `StoredContinueKind = 'open' | 'walk' | 'post_series'`. After: the
    type is derived from the constant, in one file, and the other imports it.
17. `episode-chapter-readings.ts:322` `PAGES_NEXT` is `episode-chapters-convert.ts:248`
    `PAGE_NEXT`, written again. After: the readings import the converter's.
18. `episode-chapter-readings.ts:315` `MARKER` and `episode-chapters-convert.ts:245`
    `BEFORE` each spell out the marker words (`pp?|pages?|eps?|episodes?|vols?|volumes?`).
    After: the words stand once, in the converter, and both patterns are built from them;
    each pattern's source text is read before and after and is the same string.
19. `resolve.ts:290` (in `stitchedVolatileUpdate`) and `chain.ts:179` to `:185` hold the
    same chain-status test in the same order (`RELEASING` airing, `NOT_YET_RELEASED`
    upcoming, `HIATUS` hiatus, else finished). After: one exported function, used by both.
20. `mu-frontier.ts:274` writes a note that opens `MU frontier pin lands on`, and
    `mu-frontier.ts:262` and `audit-ui-truth.ts:306` each find it with
    `/^MU frontier pin lands on/`. After: the opening words are one exported constant
    the writer and both readers use; the note's text is the same string.
21. `scripts/ingest/heal-coverage-continues.ts:25`
    `const RESTAMPABLE = new Set(['parity', 'unseen', 'hole']);` repeats
    `lib/continues.ts:45` `UNWRITTEN_CONTINUE_KINDS`. After: the script reads the lib's.
    `scripts/ingest/heal-stuck-runs.ts:9` `export const STUCK_AFTER_MS = 6 * 60 * 60 * 1000;`
    is imported by nothing, and `audit-ui-truth.ts:138` writes `6 * 3600 * 1000` again.
    After: the constant is exported from `scripts/ingest/lib/anilist-refresh.ts` (where
    the loop `G58` governs lives) and both scripts read it.
22. Seven scripts read the flag themselves, `process.argv.includes('--dry-run')`:
    `assert-overrides.ts:33`, `convert-curated-continues.ts:24`, `heal-asterisk-review.ts:12`,
    `heal-continua-boundary-source.ts:13`, `heal-coverage-continues.ts:22`, `stitch.ts:36`,
    `heal-source-status.ts:9`. `lib/db.ts:19` exports `DRY_RUN` for this. After: each
    reads `DRY_RUN`. A script that does not import `lib/db.ts` today is left and named.

**Two fixes (commit 4, `fix: a failed delete stops the volumes backfill; a span's limit read one way`):**

23. `episode-chapter-readings.ts:307`, in `volumesWritten`: `b - a > SPAN_LIMIT`. The
    docblock (`:298`) says `SPAN_LIMIT` is "the most whole numbers one span may name", and
    `namesOf` (`:386`) tests `last - first + 1 > SPAN_LIMIT`. After: `volumesWritten`
    tests the count the same way, with one new case at the end of the volume cases of
    `episode-chapter-readings.test.ts` (a span of exactly `SPAN_LIMIT` volumes is read; one
    more is not), run once with the fix taken out to read it fail.
24. `scripts/ingest/volumes-backfill.ts:187` and `:80`:
    `await db.from('volume_boundaries').delete()...` never reads its result. After: each
    reads `error` and throws it, as the file's inserts do.

**The bundles (commit 5, `chore: the bundles rebuilt after the tidy's lib changes`):**
`npx tsx scripts/ingest/build-functions.ts` (no env file; it reaches nothing), after
commits 1 to 4, the five `supabase/functions/refresh-*/index.ts` files staged. Never
deploy.

**Proof, said in the reply:** for rows 15 to 22, `npm test` passes with no test edited;
for row 18, the two patterns' `.source` before and after; the count of test files and
tests before and after (67 files; the new case adds one test).

**The gate and the commits:** the Profile's `gate:` line, whole, its output to a file in
a folder of your own under the scratch folder, the chain in parentheses,
`(gate) > <file> 2>&1 && git add ... && git commit ...`. One gate after row 24 and the
rebuild, then the five commits staged by path. A timeout is read as load first (`uptime`
beside the suite's duration, kit T30). Never push; never run a script with
`--env-file=.env.ingest`.

**Budget:** 90 tool calls.
