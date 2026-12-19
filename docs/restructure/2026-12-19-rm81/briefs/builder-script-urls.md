# Builder brief: URLs named in a moved apply script, read as a source of their own kind (RM81, call 5)

**Goal.** RM81's worklist reads the URLs inside a ruling's cited apply script (a `.ts` file, most of them moved to
`scripts/ingest/history/`) and lists them under a word of their own, "named in a script", kept apart from every kind of
source read from a verdict.

**Why.** My yes of 2026-12-19 to call 5 (`docs/FINDINGS.md` ▸ Eleventh pass, the last rows): 1,401 rulings cite a moved
apply script and the worklist reads kinds only from JSON and markdown, so they show no kind; 1,764 rulings show none. A
URL in a script's comment or map says that someone once read that page; it is not a verdict with its quotes. So it is
counted, and it never makes a ruling look stronger: a ruling whose only sources are named in a script still sorts with
the weakest.

**Ruled out.** No change to how a verdict's kinds are read, to `KIND_STRENGTH`'s order (my yes of 2026-12-19, call 4), or
to the tiers. A URL in a script never enters `strongest`. No fetch of any URL: kinds come from the register's `siteOf`.

**Read first.** `CLAUDE.md`. `docs/PLAN.md` ▸ RM81. `scripts/ingest/lib/rulings/worklist.ts` and its test,
`scripts/restructure/rulings-worklist.ts`, `docs/restructure/2026-12-19-rm81/WORKLIST.md`'s header (what each count means).
`scripts/ingest/lib/read-from/index.ts` ▸ `siteOf`.

**Your files.** `scripts/ingest/lib/rulings/worklist.ts` and its test; `scripts/restructure/rulings-worklist.ts`;
`docs/restructure/2026-12-19-rm81/WORKLIST.md` and `WORKLIST.json`, regenerated in the same commit.

**What changes in the list.** A row gains `named_in_script`: the kinds of the URLs found in its cited `.ts` files (by
`siteOf`; "no record" for a host with none), each once. The header gains: how many rulings have any, how many have them
and nothing else, and the counts by tier × "verdict kinds / script only / none". The order: tier, then strongest
verdict kind, weakest first, with "script only" sorting as none. A URL inside a string that is itself code (a template,
a regex) is skipped; say how you tell them apart and show three hits and one skip.

**The tests of the thing.** A script with URLs in a comment, in a map and in a regex (the last skipped); a moved script
read where it now is; a ruling with both a verdict and a script, its strongest from the verdict alone; a script-only
ruling sorting with none; the counts summing. Break each guarded line in a copy and see its case fail; say that you did.

**Budget.** 60 tool calls.

**Your worktree.** It begins at the tip of `origin/main` (`e054d1df`, "docs: the kit's worktree lesson merged"); read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed: you never reach the database.

**The gate.** The Profile's `gate:` line in `CLAUDE.md`, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-scripts/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate is run once more after a pause before a failure is taken as yours; report both runs. A red gate is fixed in your own piece; never skip or weaken a test.

**Commits.** Conventional prefix, subject under 72 characters; the RM id and rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs (`docs/rules.md`, `docs/rulings.md`, `docs/labels.md`, `docs/read-from.md`): do not run `npm run ledger:docs` or commit a change to them. `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, `docs/PLAN.md`, the skills, the agents and the built bundles are mine.

**Safety.** Write only in your worktree and in your scratch folder, `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-scripts/`. No request to any outside service (a page that refuses is reported as refused, the page before it and the one that refused, never tried another way); nothing personal anywhere.

**Reply.** Ten lines: what was built; the commit and branch; the gate's result word for word; what was not done and why; every file changed; anything in the code that contradicts this brief. Then your tool-call count.