All 13 rows are fixed in the same worktree, cases first, and the gate passes. On a throttled link, first render is now within noise of fcb44337 on `/` and on `/anime/alpha`. Three new commits on `worktree-agent-a7d51ce7b6a66e8d2`, after 47aef1c7, each committed only after the full gate passed: **6ee1c27a** fix, **2b9270e2** test, **7f2cc2be** docs. Not pushed; `main` untouched.

**Per row**
1. **First render.** The default interface is bundled again by an eager Vite glob, which the build turns into a static import. `main.tsx` is back to fcb44337's text and renders at once, and the main bundle is 816 kB with the field in it (815 before). Only an interface that is not the default loads when picked. Neither a series page nor the homepage requests a separate field chunk any more.
2. **A failed load is retried.** `lazyInterface` drops a rejected lazy from its cache. `Index.tsx` draws the interface in `InterfaceSlot`: a Suspense under the header, inside a boundary that shows `interface_unavailable`. Its retry picks again and loads again.
3. **Failures are logged.** A failed load writes `console.error("interface <id> failed to load", error)`.
4. **Pre-paint test.** `prepaintScript(interfaces?, fallback?)` takes a test-only registry of two (field, plain). The case checks that a stored `plain` sets `plain` with its own default palette (`light`).
5. **Palette within the interface.** The script picks the interface first. It keeps the stored palette only if that interface allows it, else uses that interface's default. Three cases: allowed kept, not allowed refused, unknown palette refused.
6. **Lint forms.** The rule now reads `import.meta.glob` (the registry's own use is allowed), template-string imports (each expression read as `*`), `typeof import()` and `import x = require()`. Each has a RuleTester case, plus a glob case read through the real lint config.
7. **Network.** Every request off the preview server is answered or refused: Supabase from the fixture, the Google Fonts CSS with an empty sheet. Anything else is aborted, recorded, and fails the case. The within-a-pixel cases wait for `document.fonts.ready` and two frames before each read.
8. **Known failure narrowed.** The filter's steps pass as their own case. The `test.fail` case holds only the place check, read once with no poll (e2e 19.5 s down to 11.5 s). Unmarked, it fails at the place check (expected "Charlie Original", got "Alpha Chronicle").
9–11. **Docs and comments.**
   - `docs/interfaces.md` §1, §6 and §8 and `docs/architecture.md` now say what the code does.
   - The learning keeps its first claim (that splitting the field out cost nothing) and adds a bullet saying it was wrong: about 300 ms, measured. It then gives the fix's numbers.
   - The comments in `main.tsx` and `Index.tsx` that overclaimed are gone with the code they described.
   - `App.tsx`'s comment ("Index stays eager … home view plus vendor") is true again, so it is unchanged.
12. **Top-level files.** A file beside the registry at `src/interfaces/`'s top level gets its own message ("…is a file beside the registry, not an interface…"), with a case.
13. **Storage throws.** `Storage.prototype.getItem` is stubbed to throw; both defaults are set and the script does not throw.

**Timings** (the reader's throttled measure: 150 ms latency, 4 Mbps, fixture data, 5 runs each; before is fcb44337's build)

| page | run | before (ms) | after (ms) |
|---|---|---|---|
| `/`, time to 5 rows | 1 | 969–999, median 980 | 975–998, median 978 |
| `/`, time to 5 rows | 2 | 972–994, median 979 | 973–1010, median 980 |
| `/anime/alpha` | 1 | 1284–1297, median 1287 | 1278–1293, median 1286 |
| `/anime/alpha` | 2 | 1285–1390, median 1306 | 1290–1304, median 1295 |

Run 1 is the reader's spec; run 2 is my copy, `scripts/measure/first-render.{config,spec}.ts`. Asset requests are the same on both sides. The measure stays out of the gate because it needs a second build; `BEFORE=<folder> npx playwright test -c scripts/measure/first-render.config.ts` runs it.

**Proof, read again** (homepage, fixture network): 112 elements a side at 1280 and 390 px, 323,520 computed values, 44 forced states. 1280 px reads with no differences. At 390 px, 4 differ, all in the field's own motion caught mid-frame (title scramble, watermark letter); the `--null` control shows the same kinds.

**Cases and mutants**
- Unit tests: 466 passed in 42 files, up from 451; the additions include the new `src/pages/Index.test.tsx`.
- e2e: 11 passed (one of them the expected failure), 2 skipped (sort, switch).
- 11 mutants planted with `mutants.py`, all caught:
  - failed load stays cached;
  - failure not logged;
  - interface storage ignored;
  - a disallowed palette kept;
  - fallback palette fixed to `syntax`;
  - storage that throws breaks the script;
  - globs not read;
  - templates not read;
  - TypeScript forms not read;
  - a top-level file treated as an interface;
  - the default not bundled.

**Gate:** pass. Each commit ran the full Profile line into `/private/tmp/claude-501/s/500659905505/scratchpad/rm48/gate2.txt`; a re-run on the final tree took 38 s (lint 0 errors, 456 warnings as before; kit shape ok).

The interface boundary's ErrorBoundary-style class lives in `Index.tsx`, so no new part file was added.

**Files** (worktree `/Users/sean/Projects/mangamapper/.claude/worktrees/agent-a7d51ce7b6a66e8d2/`):
- **Code:** `src/interfaces/registry.ts`, `src/pages/Index.tsx`, `src/main.tsx`, `scripts/design/interface-boundaries.ts`
- **Cases:** `src/interfaces/registry.test.ts`, `src/interfaces/boundaries.test.ts`, `src/pages/Index.test.tsx`, `e2e/interfaces.spec.ts`
- **Measure:** `scripts/measure/first-render.config.ts`, `scripts/measure/first-render.spec.ts`
- **Config:** `tsconfig.node.json`, `tsconfig.scripts.json`
- **Docs:** `docs/interfaces.md`, `docs/architecture.md`, `docs/LEARNINGS.md`, `docs/PLAN.md`, `docs/STATE.md`

Outputs: proof `/private/tmp/claude-501/s/500659905505/scratchpad/rm48/proof-result2.txt` (control: `proof-null2.txt` in the same folder); timings `/private/tmp/claude-501/s/500659905505/scratchpad/rm48/perf.txt` and `perf2.txt` in the same folder.