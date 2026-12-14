I built five of the six commits on branch `worktree-agent-aa687dff3e8f608b3`, each made on the full gate's exit status. Commit 3, the ten-year listing, is left out because no stored column holds a date for a source's latest chapter.

**One change to the gate line.** I ran it with `VITE_SUPABASE_URL=https://placeholder.supabase.co` instead of `http://localhost:54321`. With the localhost value the browser suite failed 26 tests, every one with 0 rows loaded (`/private/tmp/claude-501/s/500411379476/scratchpad/s2b/C/gate-1.txt`). The suite only answers addresses matching `\.supabase\.co\/` (`e2e/interfaces.spec.ts` line 50), and it intercepts every request, so nothing leaves the machine. The line I ran:
`python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c 'export VITE_SUPABASE_URL=https://placeholder.supabase.co VITE_SUPABASE_PUBLISHABLE_KEY=placeholder; npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs' > /private/tmp/claude-501/s/500411379476/scratchpad/s2b/C/gate-<n>.txt 2>&1 && npx tsc -b --noEmit && git add -A && git commit ...`

**The commits**
1. `6c7c1d8e` feat: discontinued joins the source status vocabulary
   - Files: `lib/rulings/source-kinds.ts`, `src/types/anime.ts`, a new migration `supabase/migrations/20261214120000_manga_status_discontinued.sql`, a new test file `lib/rulings/source-status.test.ts`, and `src/data/catalog/assemble.test.ts`.
   - Cases: the vocabulary holds `discontinued`; the newest migration's check lists the same values; `MANGA_STATUS_MAP` is unchanged and no AniList status reaches the new word; the app reads `discontinued` as its own status with `hasManga` true; `none` and an empty status read as before.
   - The migration is written, not applied. Live, it drops and re-adds `series_manga_status_check` with the new word, and changes no row.
2. `43032ca3` feat: a ruling map holds a series' source status (gate, audit, heal)
   - Files: `source-kinds.ts` (`SOURCE_STATUS_ENTRIES`, empty; `mangaStatusFor`, the gate; `sourceStatusDrift`), `lib/rulings/index.ts`, `lib/resolve.ts`, `lib/chain.ts`, `audit-ui-truth.ts` (`ruling_violation` extended), a new `scripts/ingest/heal-source-status.ts`, and `rosters.ts` (a standard HEAL entry, dry run `reads-flag`).
   - Cases: 8 added — the gate equals the old function for unruled series; the map is empty; a ruled value wins; a value outside the vocabulary is refused; no lib file writes the old function; the entries are registered; and three for `sourceStatusDrift`.
   - The new test file passed 20 runs, 10 of them under three busy loops; the loops were ended one by one and none was left.
3. Left out: the ten-year census listing (detail below).
4. `6f9f82d3` feat: the label Discontinued, stopped without an ending
   - Files: `lib/labels/series.ts`, `types.ts` (`AgreedAt` now takes an RM item), `index.ts` (`LABELS_BASELINE = '2026-12-14-rm79'`), the folder headers of six record files, `labels.test.ts`, a new kept script `scripts/restructure/labels-baseline-2026-12-14-rm79.ts` (3 edits, each naming RM79), a new baseline folder `baseline/2026-12-14-rm79/`, and `docs/labels.md` regenerated.
   - Cases: `discontinued` lands on Source status / Discontinued; the value's label, meaning and RM79.
5. `7eeaf1cd` docs: the ledger record T32, Discontinued (stopped without an ending)
   - Files: `lib/ledger/t.ts`, with a new T32 and an amended T22. T22's statement said both writers call `mangaStatusOf`; that clause is now in `retiredPhrases`, with `amendedOn` set to 2026-12-14. `docs/rules.md` regenerated.
6. `1c99c9af` data: Outlaw Star's source status ruled Discontinued
   - Alone, so it can be held out of the merge: `source-kinds.ts` (the entry), `source-status.test.ts` (the empty-map case becomes the Outlaw Star case), `docs/rulings.md` regenerated. Passed 20 runs, 10 under load.

**How a test proves the empty map changes nothing (commits 1 to 5).** `mangaStatusOf` is unchanged, and for any series the map lacks, `mangaStatusFor` returns `mangaStatusOf(node)`. Four cases hold this:
- One checks the gate against the old function for six series ids plus null and undefined, over every AniList status, an unknown one, a null status and no node.
- At commits 2 to 5, one asserts `SOURCE_STATUS_ENTRIES` is `[]`.
- One fails if any lib file still writes `manga_status: mangaStatusOf(`.
- One pins `MANGA_STATUS_MAP` exactly.

With the map empty the healer returns before it reads anything, and the audit adds no line.

**The four things to settle**
1. **The writer.** `mangaStatusOf` was the one function both writers called; now both store through `mangaStatusFor` in `lib/rulings/source-kinds.ts`.
   - `resolve.ts#resolveSeries` carries the import (`backfill.ts`, `refix.ts`, `rebuild.ts`) and the AniList refresh: `lib/anilist-refresh.ts` calls `resolveSeries` for every series that has an AFL page.
   - `chain.ts#aggregate` carries stitch, afg-expansion, afg-extend and reconcile-structure.
   - `refreshStitchedVolatile` does not write `manga_status`, so a stitched series' status moves only at stitch, extend or reconcile.
2. **AniList's raw status.** It is stored only in staging, `ingest_anilist_media.raw`, as `relations.edges[].node.status` (the relation node's query asks for `status`). It is not on `series`. So the series a `CANCELLED → discontinued` call would move can be counted from staging with `pickManga(raw, id)?.status === 'CANCELLED'`. I could not count them without the database.
3. **The app.** No file under `src/` or `e2e/` shows the source status. `src/data/catalog/assemble.ts` reads it into `mangaStatus`, which no component reads, and into `hasManga`, which is true for anything but null or `none`. So a discontinued series looks exactly like a finished one: it has a source. The e2e fixtures hold only `'finished'` and `null`; I left them unchanged.
4. **The baseline folder's name.** The labels code does not read it as a date. `LABELS_BASELINE` is only a path segment and a word in `docs/labels.md`'s header, so the folder is named `2026-12-14-rm79`.

**Why commit 3 is left out.** Nothing we store gives the date of a source's latest chapter:
- The staged AniList relation node carries status, chapters, volumes and country, with no date. The manga list fields have `startDate` only.
- `ingest_mangaupdates.raw` holds MU's whole series payload, but the code reads no date from it, and I could not read a row.
- `ingest_mangaupdates.changed_at` is when our hash of that payload changed, not a release.
- `series.latest_known_chapters` is a count.

The table that would carry it is the manga-keyed `ingest_mangaupdates`, filled from MU's release records. AniList's manga `endDate` would not catch Outlaw Star, since it is null there.

**Every place the vocabulary is listed, before and after**
- `MANGA_STATUS_VALUES`: `['publishing', 'finished', 'hiatus', 'none']` → `['publishing', 'finished', 'hiatus', 'discontinued', 'none']`
- `MangaStatus` in `src/types/anime.ts`: `'publishing' | 'finished' | 'hiatus' | 'none'` → `'publishing' | 'finished' | 'hiatus' | 'discontinued' | 'none'`
- The check: `('publishing', 'finished', 'hiatus', 'none')` (`20260826000000_source_kinds.sql`) → `('publishing', 'finished', 'hiatus', 'discontinued', 'none')` (new file)
- The Source status values in `series.ts`: Finished, Publishing, Hiatus, None, Not read yet → Discontinued added after Hiatus
- The baseline's `today` list: `["finished","publishing","hiatus","none"]` → `["finished","publishing","hiatus","discontinued","none"]`, plus the new value and one new map line
- T22's statement: "(MANGA_STATUS_MAP / mangaStatusOf) and both writers call it" → "(MANGA_STATUS_VALUES; AniList's word read by MANGA_STATUS_MAP / mangaStatusOf), and both writers store it through mangaStatusFor, which holds a ruled status over AniList's (T32); no AniList status maps to 'discontinued'"

**Left as they are, and why**
- `mu-frontier.ts#muPublicationStatus` returns `'publishing' | 'finished' | 'hiatus' | null`. Changing it would move MU's cross-check flags.
- These read only `'finished'`: `census-checks.ts` line 28, `audit-ui-truth.ts` line 1250, `volumes-backfill.ts` line 65. Outlaw Star moving from publishing to discontinued reads the same in each.
- `src/integrations/supabase/types.ts` types the column as `string | null`, with no list.

**Words that are mine, not yours, for you to rule on**
- The map line's change word `added`; the map had only renamed, same, kept, moved, split and retired.
- The note "On no series today: only a ruling stores it".
- T32's statement and why.

**Before you merge commit 6**
- If commit 6 merges without `heal-source-status` being run, `ruling_violation` reads 1 (`outlaw-star: manga_status 'publishing' ≠ ruled 'discontinued' (RM79, T22) — run heal-source-status`).
- At commit 6, the healer's dry run would print `  outlaw-star: stored 'publishing' → ruled 'discontinued'`, then `[heal-source-status] heal-source-status: 1 ruled, 1 would change, 0 refused, 0 missing — DRY RUN`. At commits 2 to 5 it prints that the map is empty and there is nothing to assert.
- Every bundle needs rebuilding (P3), since `source-kinds.ts`, `resolve.ts` and `chain.ts` changed.
- G41's line "Outlaw Star confirmed complete by Sean 2026-08-24" is untouched; the research flags it for your call (S15).
- No line was needed in another lane's file.

Built: vocabulary, gate and map, audit, healer, label and baseline, ledger record, Outlaw Star's entry (5 commits).
Not built: commit 3, the ten-year listing (no stored latest-chapter date); a one-hop case (optional in `/add-rule` step 7).
Gate, last run (`/private/tmp/claude-501/s/500411379476/scratchpad/s2b/C/gate-6.txt`): `Test Files  58 passed (58)`, `Tests  797 passed (797)`, `[ledger-check] OK`, e2e `34 passed (47.8s)` with 2 skipped, kit-shape `ok   the repo has the kit's shape: profile, learnings, roadmap`.
No database read, no script under `scripts/ingest/` run, no bundle built, no push.
The env placeholder was the coordinator's addition, except the URL, which I changed to a `.supabase.co` address.
Tool calls: about 55 of 110.
Branch: `worktree-agent-aa687dff3e8f608b3`
Worktree: /Users/sean/Projects/mangamapper/.claude/worktrees/agent-aa687dff3e8f608b3
Commits: `6c7c1d8e`, `43032ca3`, `6f9f82d3`, `7eeaf1cd`, `1c99c9af`.