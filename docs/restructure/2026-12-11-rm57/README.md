# RM57: every V1 state, seen once

The page: https://claude.ai/artifact/J14jfBxQKvJHKP1tRD63x4 (local: `index.html`, built with the kit's page kit by
`python3 -I ~/Projects/claude-kit/tooling/page-kit.py build docs/restructure/2026-12-11-rm57/index.html`).

The shots: `npm run build`, then `npx playwright test -c scripts/design/v1-states.config.ts`, which forces each state
on the build (Supabase answered from `e2e/fixtures/`; a down database is a 503, offline a refused request, an empty
catalog an empty table, the crash a text function made to throw) and writes `shots/<state>-<width>.jpg`.

**Round 1** (2026-12-11, the page). My go: "Go on RM57". Ten states shot, eight calls put to me:

1. A down or offline database shows the loading line for 35 s (measured 35.2 s): the Supabase client retries 3 times
   and React Query 3 more around it. Recommended: React Query stops retrying the catalog (about 8 s).
2. Offline says `catalog_unavailable`, as a down database does (the two shots are the same bytes). Recommended: `offline`.
3. An empty catalog says `// no_matches`. Recommended: `// no_series`.
4. Three looks for one idea, the catalog error, the crash and the 404 (RM54). Recommended: one error part.
5. The crash's words are a developer's. Recommended: "This page hit a bug. Retry, or go back home."
6. A crash inside the list says `interface_unavailable` (the slot's boundary catches every throw). Recommended:
   `render_failed` there, `interface_unavailable` for a failed load only.
7. A series with no manga shows a dash and "canon 12" (DS31). Recommended: `// no_manga`.
8. A bug: a click within 200 ms of typing opens the card and closes it again (the debounced filter remaps the list,
   and a remap closes the open; `docs/interfaces.md` §3 keeps it by id). Probed: with a search typed the dialog count
   read 1, 1, then 0 for 1.5 s; with none, 1 throughout.

Checked before publishing: rendered headless at 1280 (both themes) and 390, no page errors, no sideways scroll; the
published files' SHA-256 matched the files here.

Resume: my calls by number, then one commit per fix, each with a browser test.
