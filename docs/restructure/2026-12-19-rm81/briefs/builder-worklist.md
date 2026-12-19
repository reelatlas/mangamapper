# Builder brief: RM81's first step, every ruling listed with its day's tier and what its sources are (2026-12-19)

**Goal.** A pure function that gives a ruling its tier from its day, the tier printed beside every ruling in the
generated rulings doc, and a read-only script that writes the worklist RM81 works in order: every ruling in the maps,
its day and tier, what it cites, the kinds of source those citations are, and whether a stronger kind of source is now
in reach.

**Why.** My words of 2026-12-19 (`docs/PLAN.md` ▸ RM81, whole in `docs/FINDINGS.md` ▸ Eleventh pass): "anything
ruled before 11/2026 or before should not be a hard ruling and definitely needs to be reconsiderd and reevaluated cause
that was old logics, from 12/12/2026 and onward more reliable and then from today even more reliable". RM81 says: "The
tier is worked out from `ruledOn`, never typed by hand; the rulings doc and every research context print it beside the
ruling; and a new tier is added by a dated line here when the methods move again. Its first step is a list made by a
script, no agent: every ruling in the maps with its day, the files it cites, the kinds of source those rest on (the
Read-from register), and whether a stronger kind is now in reach (a subtitle track, a publisher's page, a reader);
research then works that list in order, the weakest-sourced and most-read first."

**Ruled out.** No database read and no write anywhere but the files below. No change to any ruling, its reason or its
day. No new field typed on a ruling entry: the tier is computed. No research, no fetch of any URL (were one ever fetched, a page that refuses is reported as refused, the page before it and the one that refused, and never tried another way): a citation's kind is
read from the Read-from register (`scripts/ingest/lib/read-from/index.ts#siteOf`) and from the verdict files in the
repo, never from the web. "Most-read" needs the database and is left out: the list is ordered by tier, then by the
weakest kind cited; say so in the list's header.

**The tiers, as ruled.** `revalidate`: ruled on or before 2026-11-30 (a claim to revalidate). `reliable`: 2026-12-01 to
2026-12-18 (my words name 2026-12-12; nothing was ruled between 12-01 and 12-11 that I know of: count the entries in that
gap and say the count in your reply, and use 2026-12-12 as the boundary if the gap holds any). `more_reliable`: from
2026-12-19. The tiers are a dated list in one place in code, each line with the day and my words' source, so a new tier
is one line.

**Read first.** `CLAUDE.md` (the router, the invariants, the Profile). `docs/rules.md` ▸ `R1`, `R3`, `P10`, `P29`.
`scripts/ingest/lib/rulings/types.ts` and `index.ts` (every map and its entries). `scripts/restructure/gen-rulings.ts`
(the rulings doc's generator). `scripts/ingest/lib/read-from/index.ts` and `types.ts` (records, kinds, `siteOf`).
`scripts/ingest/research/batch26/SUB-SURVEY-3.md` (which series have a folder in the subtitle mirror: the one "in
reach" signal the repo already holds per series). `docs/read-from.md` for what each kind is.

**Your files, and no others.** `scripts/ingest/lib/rulings/tier.ts` and `tier.test.ts` (new); `scripts/restructure/gen-rulings.ts`
(prints the tier beside each ruling's day); `scripts/restructure/rulings-worklist.ts` (new: writes
`docs/restructure/2026-12-19-rm81/WORKLIST.md` and `WORKLIST.json`, with a `--check` mode the gate does not need);
a pure helper for it under `scripts/ingest/lib/rulings/` with its test if the script's logic wants one;
the ledger record's file under `scripts/ingest/lib/ledger/` only if a record's enforcement must name the new function (say which file, or none).

**What the list holds.** One row a ruling: map file, series, rule id, day, tier, the cites as written, each cite's kind
(a URL: its register record and kind, or "no record"; a repo path: "verdict" with the kinds of the URLs found inside
it when it is a JSON or markdown file in the repo, else "repo file"; a changelog §: "record"), the strongest kind among
them, and in reach: `subtitle track` where the series has a mirror folder by SUB-SURVEY-3, else "none known". Then
counts: by tier, by map, by strongest kind, by tier × strongest kind. Every count is computed from the rows.

**The tests of the thing.** A day on each side of every boundary; a malformed day refused by name; a URL to a known
record, an archived copy, an unknown host; a verdict path whose file holds URLs, one that does not exist (listed as
"missing file", never silently skipped); the counts summing to the row count. Then break each guarded line in a copy,
see its case fail, and say in your reply that you did.

**Budget.** 90 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it in your reply. Run `npm ci`
first. No `.env.ingest` is needed or present.

**The gate.** The Profile's `gate:` line in `CLAUDE.md`, through the machine's gate slots, its output in your own file,
the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-worklist/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

Another session's gate has loaded this machine tonight (load average over 200 at 02:33): a 5000 ms test timeout is read
beside `uptime` as load first, and the gate is run once more after a pause before a failure is taken as yours; report
both runs. A red gate is fixed in your own piece; never skip or weaken a test.

**Commits.** Conventional prefix, subject under 72 characters; RM81 and rule ids in the body; the body ends with
`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`. Commit the generated
`WORKLIST.md` and `WORKLIST.json` with the code.

**Not yours.** The other generated docs (`docs/rules.md`, `docs/rulings.md`, `docs/labels.md`, `docs/read-from.md`): do
not run `npm run ledger:docs` and do not commit a change to them; I regenerate at the merge. `docs/changelog.md`,
`docs/STATE.md`, `docs/FINDINGS.md`, `docs/PLAN.md`, the skills and the agents are mine. The built bundles are mine.

**Safety.** Write only in your worktree and in `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-worklist/`.
No request to any outside service; nothing personal anywhere.

**Reply.** Ten lines: what was built; the commit and branch; the gate's result word for word; the counts by tier and by
strongest kind; what was not done and why; every file changed; anything in the code that contradicts this brief. Then
your tool-call count.
