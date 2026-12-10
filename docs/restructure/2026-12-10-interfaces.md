# The interface system: designed, prototyped, and its first two steps (RM44, RM45)

2026-12-10 · sean-m1. Started in the session that ran R31 here (`2026-12-10-r31-level-with-kit.md`), on my questions
about the theme labs of 2026-09-02 (`theming` branch, never merged).

## What I asked, in my words

- "all the code and data is the same, just how we present it may vary by theme"; "for theme i want plain, terminal,
  abyss, tankobon, and then also the default page we have now"
- "the main page has good logic around the keyboard funcitonality/interactions/etc so that is a core part of the
  page just the search and keyboard logic"
- "part of the theme was to give flexibility in how we handled different animations/motions/really aestehtic ideas
  ... a much later roadmap item"
- My go: "yes okay to proceed with recommended". On Playwright: "Yes, install it". On the five color names: "yea
  names look good".

## What was decided, and where it stands

- **The design** (`docs/interfaces.md`): a person picks an interface and a palette from one registry; density apart.
  The data, the browser hook (search, focus, open, by series id), the keymap and the honest answer are shared; each
  interface owns its view, how it opens a series, its motion and atmosphere. One suite every interface passes.
- **The roadmap** (`docs/PLAN.md`): RM44 to RM50 in Next, RM51 (each interface's look and motion) in Later.

## Step 1: Tailwind reads the app's source only (`bb6912b8`)

- Tailwind 4 scanned every file git does not ignore: the docs, the ingest scripts and their scraped HTML fixtures
  made 35 utilities and 10 theme variables no element wore. `source(none)` with `@source` on `src` and `index.html`.
- The CSS: 68,082 to 65,639 bytes. The proof (the kit's `proof.mjs`, the harness of the R31 record): seven routes,
  1280 and 390 px, light and dark, forced states; 23,316 elements, 672 forced states, 0 differences.

## The prototype (`4de82c04`)

- https://claude.ai/artifact/DjvsHBnS1KaikDvSBZHJwc, its source `docs/interfaces-prototype/`: the five interfaces
  over the 341 public series (read from the live catalog that day), one search, keymap and selection under all of
  them, the palettes of the labs mapped onto the app's color roles, density, and a panel that says what is shared
  and what the interface owns.
- Its check, `check.mjs`, on Playwright 1.65.2 (installed that day as a dev dependency): 36 checks in Chromium and
  36 in WebKit, at 1280 and 390 px, all passing. Among them: a switch of interface keeps the query, the focus and
  the open series; every interface shows the same series for a query; the Esc ladder; plain opens in place.
- What the check and the shots caught and fixed before the publish: tankōbon's ← moved one page, the other page of
  the same spread, so nothing turned (it now moves a spread); the field's edge fade dimmed the focused row (it now
  stops short of the focus, as the field's law says); tankōbon's pages held a fixed 12 titles (now as many as fit).
- What it found, in `docs/interfaces.md` §8: the list carries no chapter answer (plain's main column needs it at
  list time); abyss's fixed colors fall under 3:1 on its pale surface.
- Not read: my iPhone; WebKit stands in at 390 px.

## RM45: the five colors named for their jobs

| before | after |
|---|---|
| `syntax-cyan` | `syntax-key` |
| `syntax-green` | `syntax-string` |
| `syntax-amber` | `syntax-number` |
| `syntax-purple` | `syntax-keyword` |
| `syntax-pink` | `syntax-mark` |

- 136 names in 20 files, by `2026-12-10-rm45/rename.py`; nothing reads the names by a pattern (kit F127).
- The map run backward gives the files of HEAD byte for byte but one line: the design doc's "`text-syntax-string`
  was a bug", a note about a name that did not exist then and is the real name now. That sentence was rewritten by
  hand, with the doc's "the names are hues" and the keyword row's role.
- The built CSS differs in the names only (with them masked, the two sort the same). The proof: 23,316 elements,
  672 forced states, 0 differences. The signed-in library's forms are not rendered by the proof; the CSS reading
  covers them, and no old name is left in `src/`.
- `CLAUDE.md` ▸ "Where this project differs from the kit" loses its F14 row: no color token names a hue.

## My notes on the prototype, and round 2

My notes, 2026-12-10, in full in the transcript and by interface under `docs/PLAN.md` RM49 (look notes under RM51).
What they changed in the contract (`docs/interfaces.md`): the search is shared logic with a look each interface
owns, the field's the live homepage's and terminal's the grep line ("in terms of like, the logic and interaction, it
should be the same"); your place is kept through an open, a fold, a sort, a filter and a switch ("we don't want the
user to lose their position unless ... that's like the intention"); an interface's views and how it opens a series
are its own, tankōbon's a manga page; each interface is built from its lab; the field is today's homepage whole;
the series summary at list time (RM52).

Round 2 of the prototype (same link): the field's search line as the live homepage draws it, terminal's as a grep
line; plain and terminal change rows in place and hold the focused row through a change; plain's columns fixed by
kind; each plain row opens and folds on its own; the answer column named "read from"; a digit typed in search
stays a digit. The check grew to 42 a browser, all passing in Chromium and WebKit; the readings: the focused row
moved 0 to 0.5 px through an open, a close and a sort; a sort moved no column; a row clicked under an open row stayed
put (619.5 to 619.5), where the first build moved it 291 px.

Found, not changed: the live search's text is 14 px, and iOS Safari zooms into a field under 16 px (kit K100), so on
my iPhone the live search zooms when tapped. The prototype uses 16 px on a touch screen; the live fix is a look of
mine to rule.

## RM46: the palette switch

- `1664b73c`: the `theming` branch merged (26 files added, nothing deleted; the built CSS and JS byte for byte the
  shipped ones). Its checker read `--type-anime`, gone since 2026-12-08 when anime-original stopped being a type:
  `2375e8d6` brings it to the four colors the app has, re-bases its bar (ΔE2000 13.8 to 14.1, ΔE76 19.9 to 20.7)
  and puts it in the gate (`npm run palette:check`). Every lab candidate passes against the new bar but phosphor,
  the ruled exception (49%).
- The registry (`src/interfaces/registry.ts`): the color roles, the palette `syntax`, the interface `field`, the
  storage key; the pre-paint script is made from it at build time (`vite.config.ts`), so no id is written twice.
- The palette test (`src/interfaces/palettes.test.ts`): every role filled, the contrast pairs, the default on
  `:root`, the script's choice of id. Four pairs under their floor are named for me (`docs/interfaces.md` §8).
- The proof, the shipped theme only (the removed `.light` block was never applied): 14 readings, 11,604 elements,
  232 forced states, 0 differences; the one element added, the pre-paint script, named as new; the A–Z rail set
  apart on the home and card pages, its lit letter differing between loads of the same build (seen in the control
  read).
- Not done, by my answer: a palette picker on the live site.
