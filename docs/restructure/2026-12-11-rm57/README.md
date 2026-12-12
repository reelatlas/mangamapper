# RM57: every V1 state, seen once

The page: https://claude.ai/artifact/J14jfBxQKvJHKP1tRD63x4 (local: `index.html`, built with the kit's page kit by
`python3 -I ~/Projects/claude-kit/tooling/page-kit.py build docs/restructure/2026-12-11-rm57/index.html`).

The shots (the script retired at the tidy of 2026-12-12, its answer shipped; read it at 18ef9a26): `npm run build`, then `npx playwright test -c scripts/design/v1-states.config.ts`, which forces each state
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

**Round 2, every error and empty state in one language** (2026-12-11, the page). My words: "yes to all but for all
potential error states can i see a mock up of each to better rule on the way its presented and make sure we have a
consistent language and feel". The mocks are the app itself: the proposed part (`ErrorState`, `ErrorPage`,
`EmptyState`) built on the side branch `try-error-states`, every state forced on its build and shot by
`scripts/design/error-states.spec.ts` there, in two frames picked by `?take=` (the terminal card, the dashed block),
twelve states × two widths × two frames in `shots-r2/`. One language: a failure is `error: <word>`, one line on what to
try, the actions `retry` and `return_home`; nothing to show is `// <word>` and one quiet line. Four words change
(`route_not_found` → `page_not_found`, `fetch_failed` → `series_unavailable`, `anime_not_found` → `series_not_found`,
`back_to_home` → `return_home`); the series page's three states are shown, parked as RM55 but taking the same part.
With one retry layer the catalog error shows after 7.5 s (measured on each failing state), down from 35.2 s.

Five calls put to me: the frame (terminal card recommended), the words, the lines, the empties' second line, and the
header's guard (nothing to judge; the one case where the header goes).

Resume: my calls by number; then the side branch becomes the fixes, one commit each with a browser test, its
`?take=` and `?force=` switches taken out.

**Round 3, no header, call(word), one lowercase line** (2026-12-11, the page). My notes on round 2: the terminal card,
but without its header ("it just creates an extra layer of reading"); in place of `error:`, the call that failed with
its word in the parentheses ("it's already implied that it's an error"), `fetch_series(catalog_unavailable)`; one
sentence under it, all lowercase, the repeats cut ("the catalog didn't load.", "the catalog loads when you're back.",
"the list hit a bug.", "the view didn't load.", "this page hit a bug.", "the series didn't load.", "no series lives
here.", "no chapter map here.", "the catalog is empty.", "nothing matches "zzzz"."); the retry as it was; for the 404,
the path and `page_not_found` combined in one line of code, examples asked for; the subtext kept for now, to be judged
on this render. Changed on the branch `try-error-states`: `ErrorState` has one frame (the block take and `?take=` are
gone), its first line built from `call` and `code`, a `head` prop for the 404's takes (`?syntax=plain|named|arrow|comment`,
try branch only); the long first lines wrap at the parenthesis (`<wbr>`, `wrap-break-word`), never inside a word.
Shot: fifteen states × two widths in `shots-r3/`, 30 of 30 passing. The page drops round 2's frame switch, its table
reads first line, line, actions, the four 404s stand side by side, and the live app's shots sit in a fold named
"Live today, which this replaces" (I had read them as the new design). Checks: `node --check`, the smoke probe (12
rows, 4 calls, 4 takes, 24 proposed shots, all from `shots-r3/`), a render at 1280 and 390 in both schemes (0 errors,
no sideways scroll, no broken image), the publish read back by sha256 (index.html da1c1e24…, two shots).

Four calls put to me: the 404's first line (`open(page_not_found)` recommended), the line kept or dropped (kept
recommended), `fetch_mapping(mapping_unavailable)` as drawn, and `nothing matches "zzzz".` without what to try
(kit F73; the count and the x already show the way out).

Resume: my calls by number; then the branch becomes the fixes, one commit each with a browser test, `?syntax=` and
`?force=` taken out.

**Round 4, the wording lo-fi** (2026-12-11, a page of its own: https://claude.ai/artifact/12t59QjyHxAcFmWhqpBSzT,
`lofi/`). My notes on round 3: too verbose; "fetch series offline or fetch series unavailable", not
catalog_unavailable; "draw list failed", not render_failed; mapping said twice; not a fan of the parentheses; the green
beside the blue is confusing; the line a phrase with no period, none on the 404; the caret before retry in doubt. Asked
for examples to choose from, not a redraw. The page draws the nine errors' cards alone, on the app's ground in its own
colors (read from `src/index.css` by `lofi/build.py`) with four switches: the wording (`call: status`, the shell's own
form, recommended; `call() → status`; `✗ call status`; `call() // status`), the status color (amber recommended, red,
pink, none), the retry (`> retry`, as `> sign_in` in the header, recommended; `retry()`; `↻ retry`; `[retry]`), the
line on or off. The statuses are three words: failed, offline, not found. Checks: `node --check`, the smoke probe
(every switch, nine cards each time), the page kit's check, a render at 1280 and 390 in both schemes (0 errors, no
sideways scroll).

Resume: my pick on the four switches; then the branch takes it and only the changed states are shot again.

**Round 5, my picks, the 404 two ways** (2026-12-12, the lo-fi page). My picks on round 4: "call: status", amber,
"retry w the caret", the line under it on, its messages all good; for the series that does not exist, `fetch_series:
none` in place of no such series; for the 404, the colon after the status taken off and the path on its own line ("wil
lit literall read as /no-such-page"). The idea, answered: the path is what the person typed, shown as typed, so
`/anime/one-pice` reads `/anime/one-pice`. The page sets my picks as its switches and adds one for the 404's status, `no
such page` (recommended) or `none`; the path stands on the 404's line whether the line is on or off. The cards no longer
run past their panel at 390 px (`minmax(min(300px, 100%), 1fr)`; measured, the last card's right edge 326 px in a ground
ending at 342). Checks: the smoke probe over every switch (nine cards each time, the path shown with the line off), the
page kit's check, a render at 1280 and 390 in both schemes (0 errors), the publish read back by sha256 (8abe48a6…).

Still to rule, said in the reply: the loading line's parentheses (`> fetch_series() ...`); the empty states' lines
without periods; the sign-in and library errors, which are toasts in sentence case and outside this pass.

Resume: the 404's word; then the branch takes the picks and only the changed states are shot again.

**Round 6, the picks in the app** (2026-12-12, the page). My calls on round 5: the 404 reads `open_page: none` with
the address under it ("/anime/on-pcaie does not exist"); the loading line kept as `> fetch_series() ...` ("the fluidity
of how the text looks like it's actually executing"); the empty states lowercase with no period; the sign-in and library
toasts their own round later. Built on `try-error-states`: `ErrorState` takes `call` and `status` (failed, offline,
none), the status in the number color, `> retry` and `> return_home`; every line a lowercase phrase with no period; the
404's syntax takes gone. Shot: twelve states × two widths in `shots-r6/`, 24 of 24, the 404 at a typo, `/animes/one-pice`.
Contrast on the card, by the tokens: the status 9.9 to 1, the phrase 5.2, the actions 9.8. The page drops round 3's
four 404s and puts two things to me: the twelve as built, and a role token for the status color (flagged, S5).
Checks: `node --check`, the smoke probe (12 rows, 2 calls, 24 shots, all from `shots-r6/`), a render at 1280 and 390
in both schemes (0 errors), the publish read back by sha256 (index.html 58b85d89…, the 404 at 390 7caf3ff4…).

Resume: my look on the twelve and the token; then the fixes from the branch, one commit each with a browser test,
`?force=` taken out.

**Round 7, the fixes** (2026-12-12, main). My words on round 6: the 404's line is whatever wrong address was typed
("it will just match whatever the wrong url is then say does not exist", yes); no_matches reads `no results for "zzz"`;
"everything else looks good and ready to go"; "yes give the status its own color and everything else as you
recommend". Landed on main from `try-error-states`, the `?force=` and `?syntax=` switches left out, one commit each with
its browser test in `e2e/states.spec.ts` (and the last in `e2e/interfaces.spec.ts`): one retry layer (3bea4705); one
error card with `--call-status`, FetchError removed (c8cf1056); offline and its own retry (f686dbcc); `// no_series` and
`// no_matches` (96b5b05c); `// no_manga` (d0346bee); the card kept open through the search's late filter (c7cc8ace;
its test failed before the fix). RM57 Done; RM64 takes the sign-in and library toasts. The branch `try-error-states`
is the record of the rounds and is not merged.
