# Interfaces — one catalog, several ways to show it

Status: designed 2026-12-10; RM46 to RM48 built the same day (the palette switch, the catalog browser, the registry
with the field as its first interface and the suite of §6); RM49, the other interfaces, is next. The path is `docs/PLAN.md` RM44 to RM50; the working
prototype: https://claude.ai/artifact/DjvsHBnS1KaikDvSBZHJwc (`docs/interfaces-prototype/`, its check `check.mjs`). This file is the contract every interface is built to; a rule here that a test
can hold is held by one (`P5`).

My words, 2026-12-10: "all the code and data is the same, just how we present it may vary by theme", and "the main
page has good logic around the keyboard functionality ... so that is a core part of the page, just the search and
keyboard logic". The look, motion and atmosphere of each interface are explored much later (RM51); this file maps the
logic so that work stays cohesive.

## 1. Three settings, one registry

What a person picks as a "theme" is one entry of the registry: an interface and a palette. Density is apart.

| setting | what it changes | on the page | the kit's rule |
|---|---|---|---|
| **interface** | how the catalog is laid out, moved through and opened: its own components | `data-interface` on `<html>` | kit:F149 (this file is its worked example) |
| **palette** | colors and materials only: every color role, a texture, a glow | `data-theme` on `<html>` | kit:F23 to kit:F28, kit:F111, kit:F140 |
| **density** | tight or roomy, the same for every interface | `data-density` on `<html>` | kit:F133 |

- The interfaces, by my word: **field** (today's homepage, the black and blue scroll), **plain**, **terminal**,
  **abyss**, **tankōbon**. Their first forms are the theme labs of 2026-09-02 (`theming` branch, `docs/labs/`).
- The registry is one module (`src/interfaces/registry.ts`), the only place an id is written (F25). Each entry:
  `id`, `label`, `status` (concept, prototype, built, shipped: F111), the palettes it allows and its default, its
  key additions (§4), its views (§5), and its component, loaded only when picked. Built at RM48: the component is
  the folder's `index.tsx`. The default interface is bundled with the page (an eager Vite glob, a static import in
  the build), as the field was before RM48, so every visitor's first render waits on nothing new; any other is a
  chunk of its own, loaded when picked through `React.lazy`. `src/pages/Index.tsx` keeps the data and the browser
  and hands them to the interface (`InterfaceProps`) in a slot: a Suspense under the header, and a boundary that
  shows `load_view: failed` when a chunk fails to load, logged with its id, its retry loading it again (the
  registry forgets a failed load), and `draw_list: failed` when the view throws (DS37). The field is the first entry: status shipped, palette syntax, no keys of
  its own, one view (`scroll`).
- A palette is named for itself (`syntax`, `phosphor`, `duotone`, `blueprint`, `daylight`, `light`, `dark`,
  `contrast`, `shonen`, `seinen`, `scan`, `abyss`), never for an interface, so one palette can serve
  two interfaces. A material only one interface draws is scoped `[data-interface=x][data-theme=y]`.
- The setting is applied before the first paint, from storage, then the default (F24): field with syntax. Built
  at RM48: the pre-paint script sets `data-interface` beside `data-theme`, each from its own key
  (`mangamapper:interface` beside `mangamapper:palette`): the stored interface when the build knows it, else the
  default; then the stored palette only when that interface allows it, else that interface's own default. Storage
  that throws leaves both defaults. No control on the live site sets either yet.

## 2. The layers, and who owns each

| layer | what | owner | may vary by interface |
|---|---|---|---|
| 0 structure | the data, the position math, the honest answer states, the strip's zones, focus law of a dialog | shared | never |
| 1 interface | the catalog view, how a series opens, motion, its own constants | the interface | yes, all of it |
| 2 palette | every color role and material token | the palette | by palette only |
| 3 atmosphere | decoration: a canvas, grain, a drawn scene | the interface, lazy | yes; it carries no information, never sits under the card, the strip or a list, and is off under reduced motion or graphics off |

## 3. What every interface shares

- **The data**: `src/data/catalog` (the source and its assembly), `src/hooks/useCatalog.ts`, `usePositionLookup`,
  `src/lib/mapping.ts`. An interface never fetches and never computes a position.
- **The catalog browser**, one hook (`useCatalogBrowser`, `src/hooks/useCatalogBrowser.ts`; built at RM47, 2026-12-10), lifted out of `Index.tsx` and `CatalogField.tsx`.
  Its state: the query, whether search is active, the names setting (`english` or `all names`, kept in the browser;
  RM56), the focused series and the open series, each **by series id,
  never by index**, so a switch of interface keeps your place, and a change of the list (a filter landing) keeps an
  open series the new list still holds (RM57 call 8). Its derived list: the catalog filtered by the query
  (the English, romanized and native titles, ranked: the title starting with the query, an article skipped, then an
  abbreviation (a short form, then the initials of consecutive words; RM60), then a word of it, then anywhere in it,
  then the other names; RM56, RM59), each title's matched ranges, the sort the interface asks for.
  Its commands: set the query, activate and leave search, move the focus by n, focus a series, open, close, and
  the Esc ladder (below). An interface hands the browser its moves (`CatalogView`: move the focus one series, open
  the focused one, close) and the browser runs the keys; built at RM47, all but focusing a series by id, which
  comes with the first interface that needs it (RM49).
- **The honest answer** (`P6`): a series shows one of three states, a chapter to read from, fully adapted, or no
  manga source; never a number made up to fill a cell.
- **The strip**: hue is the episode type, texture and position are the zone (`run`, `hatch`, `out`); each segment
  states both (`data-type`, `data-zone`) so a test reads them (the lab's ruling, still without a ledger id: RM50).
- **The other pages** (about, sign in, library, a series' page, not found) are shared and change by palette only,
  unless an interface declares its own for one of them.
- **Shared parts** (the strip, the position label, the legend, the status chip, the keycaps) never ask which
  interface or palette is on (F27). Only an interface's own components know they are that interface.
- **The search** is shared logic with a look each interface owns. The query, ⌘K, the Esc ladder, the keys that
  walk the list from the search field, and what is filtered are the same in every interface; how the line is drawn
  is the interface's. The field's is the live homepage's (`docs/components/catalog-field.md` §1 and §7): the
  magnifier in the cursor gutter at its live size, no placeholder words, the ⌘K keycaps resting on the line where
  the caret lands, gone once search is active or holds text. Terminal's is the prototype's grep line. The others'
  are mine to settle. My notes of 2026-12-10: the field's search "closer to" the live one; "the way you designed it
  could be really cool for like terminal"; "in terms of like, the logic and interaction, it should be the same".
- **Your place is kept.** An open, a fold, a sort, a filter or a switch of interface never moves what the person is
  looking at, unless moving them is the point: a typed search is (it moves the focus to its first match), and a
  cleared search keeps the series that was found in focus, the whole list back around it (RM56, my rulings of
  2026-12-10); the hook keeps the focused series' distance from the top of its
  scroller across every change, and each interface restores it after it draws. A row that opens or folds is
  changed in place, never by redrawing the list (kit F79); focus moves with `preventScroll` (F89); a fold's
  target place is worked out before it shuts (K14); a table's columns are as wide as their kind, so a sort or a
  filter moves no column (F118). A key that moves the focus scrolls only enough to keep it in view. My note of
  2026-12-10: "we don't want the user to lose their position unless, you know, that's like the intention".
- **The series summary** every collapsed row can show without opening it: the honest answer and the strip in
  little (the lab's plain and terminal both draw it). Today the list carries neither (§8, RM52).

## 4. The keyboard, shared and per interface

The field's suite (`docs/components/catalog-field.md` §7) becomes the default keymap, owned by the browser hook:

| key | meaning | may an interface change it |
|---|---|---|
| ⌘K / ctrl K | activate search, from anywhere | never |
| Esc | one rung of the ladder: an open series closes; search with text clears and stays; empty search blurs; a query held while search is not active is cleared and search activated | never |
| Enter | open the focused series | never |
| Space | open the focused series while search is not active; inside search, a space | never |
| a character | typed with no modifier and no other field in focus: opens search with it (RM56) | never |
| ↑ / ↓ | move the focus one series, with the app's hold pacing (`src/lib/hold.ts`) | may add a meaning (a grid moves by a row) |
| ← / → | with a query and focus elsewhere: recall the search caret and step it | may claim them (tankōbon turns a page) |
| others | none by default | may add (plain sorts a column) |

- An interface declares the keys it adds or claims in its registry entry; a key it does not declare keeps the
  default meaning. A test reads each declaration against the table above (never, may add, may claim).
- An open series is a dialog in every interface that opens one over the list: it takes focus, traps Tab, makes
  the list behind it inert, and gives focus back on close (the field's three pieces, WAI-ARIA dialog). An
  interface that opens a series in place (plain) keeps focus on the row and needs none of that; there each row
  opens and folds on its own, and the shared open series is the last one opened. One open row at a time cannot keep
  the clicked row under the pointer near the top of a list: folding the row above pulls it up with no scroll room to
  give back (291 px, measured in the prototype, 2026-12-10).
- An interface's own keys run while a series is open in place (plain's row); only a dialog over the list holds them.
- Every key yields to an editable field, as today, and an interface's own keys never fire from the search field:
  a digit typed into a search is a digit (the prototype's first round sorted the table instead).
- Single keys an interface adds (plain's column sorts) work only while focus is out of a text field, as GitHub's
  and Gmail's do; ⌘ with a digit is the browser's own tab switch and is not offered.

## 5. What an interface owns

Its catalog view, how a series opens (a takeover, a row that expands, a page turned to), its motion and its own
constants (the field's `ROW_H`, `FOCUS_LOCK`: rulings, not tokens), and its atmosphere. Its files live together
(`src/interfaces/<id>/`). Motion is the interface's, carries no information, and stops under reduced motion.

- **Its views.** An interface may have more than one way to show the catalog, declared in its registry entry and
  kept in the browser's state: tankōbon's index and its visual reading through panels; plain's comfortable and
  compact rows. A view is the interface's own; density stays the shared setting.
- **How a series opens is its own, and can be a whole page.** The shared card is the series' content (the facts,
  the strip, the position lookup), never its frame: the field opens it in a takeover, plain in its row, terminal in
  a pane under the buffer, tankōbon as a manga page, never a pop-up card.
- **Each interface is built from its lab, not from the prototype.** The labs (`theming` branch, `docs/labs/` once
  merged in RM46) hold every value and motion law: abyss's strata colors and its scroll, ascent eased slower than
  descent, and its atmosphere a palette; tankōbon's tone, gutter, skew and grain. The prototype of RM44 tested the
  shared logic only and simplified every look.
- **The field is today's homepage, whole**: its A–Z rail on the right, the watermark letter on the left, the
  decode, the glide and takeover, the focus lock. RM47 lifts out its logic only, proven unmoved, so all of it stays
  as it is live.

## 6. The tests every interface passes

One suite, run against every registry entry at status built or shipped, on the same fixture catalog. Built at RM48,
in the gate: the unit cases beside the registry (`src/interfaces/registry.test.ts`, `palettes.test.ts`,
`boundaries.test.ts`) and the browser cases in `e2e/interfaces.spec.ts` (Playwright in the installed Chrome against
`vite preview` of the build, `npm run e2e`; every Supabase read answered by `page.route` from `e2e/fixtures/`, five
public series, one for each answer state, a filler episode, a title with a digit, one staged; the font stylesheets
answered with an empty sheet, and any other request off the preview server refused, failing the case; a place is
read after `document.fonts.ready` and two frames). Where each line
stands today, for the field:

- every public series is reachable; the query filters to the same series in every interface (held: each series
  is reached by ↓ and opened by Enter; five queries, a native title among them, filter as the browser's filter does;
  a staged series never lists)
- each series shows one of the three honest answer states (held on the open card: a chapter field under its total,
  a chapter field at its total for fully adapted, the dash and no field for no manga source; never NaN)
- every strip segment states its type and zone (not yet: the strip states neither, RM50)
- the keymap: ⌘K, Esc's ladder, Enter, Space, a character typed anywhere, ↑ and ↓ do what §4 says (held, each rung
  of the ladder; Space in the unit cases)
- a switch of interface keeps the query, the focused series and the open series (skipped with its reason: one
  interface; RM49)
- an open, a fold, a sort and a filter keep the focused series within a pixel of where it was on screen, and a
  sort or a filter moves no column; measured in a browser, not reasoned (F79, F118) (the open held, by
  `getBoundingClientRect`; the field has no fold; the sort skipped, no interface sorts yet; a typed filter moves the
  focus to its first match, by design, and Esc after a filter keeps the series found in focus: both held, RM56;
  the known failure they replace is gone)
- a digit typed in the search field reaches the field, whatever keys the interface adds (held)
- each palette it allows fills every color role, declares its registry's color scheme, and passes its contrast
  pairs and the episode types' color-vision check (F23, F26; `palettes.test.ts` and `npm run palette:check`)
- the computed style of every shared page is unmoved by adding an interface (the kit's `proof.mjs`) (run by hand at
  RM48 on the homepage, before and after the field moved: unmoved, `docs/PLAN.md` RM48)
- every entry's id, status word, palettes, views and declared keys are read against §4's table, a key marked never
  refused (held, `registry.test.ts`)

## 7. How a new interface or palette is added

1. A registry entry at status concept, with its palettes, keys and views (`src/interfaces/registry.ts`).
2. Its components on the browser hook, in `src/interfaces/<id>/`, its view the folder's `index.tsx`, whose default
   export takes `InterfaceProps`; a folder with no entry fails `registry.test.ts`.
3. Its palettes as token blocks, each role filled, checked by the palette test.
4. The suite of §6 passes; status prototype, then built once I have used it; shipped once it is offered.

## 8. Open, and where each goes

- The interface is the kit's word since 2026-12-10 (kit:F149, claude-kit 7f61541): shared parts never
  branch on it, never import an interface, and interfaces never import each other; an interface passes a shared
  part what it needs, the part never asks. The two import boundaries are held by the linter since RM48: a rule of
  this repo (`scripts/design/interface-boundaries.ts`, wired in `eslint.config.js`) resolves each import to its
  file, so outside `src/interfaces/` only the registry is imported and an interface's folder never imports
  another's. It reads an import, an export from, a dynamic `import()` (a template's expressions read as `*`),
  `import.meta.glob` (the registry's own excepted), and TypeScript's `typeof import()` and `import x = require()`;
  a file beside the registry at `src/interfaces/`'s top level is named as a file and imports no interface. Its
  cases, and the same imports read through the lint config, are `src/interfaces/boundaries.test.ts`.
- The five hue-named colors are named for their jobs since 2026-12-10 (RM45, done): `syntax-key`, `syntax-string`,
  `syntax-number`, `syntax-keyword`, `syntax-mark`, so a palette can give each any hue.
- Abyss's palette changes with depth (seven colors across five strata): its tokens are worked out from one
  custom property the interface sets (`--depth`), not a palette per stratum.
- **Abyss's fixed colors fail on its pale surface.** Its five type colors and its key color stay the same at
  every depth while the ground moves from pale green to near black, so near the surface they fall under 3:1 (seen in
  the prototype, 2026-12-10). A depth palette's contrast test runs at every stratum, not at one.
- **Today's palette and the kit's floors** (read by `src/interfaces/palettes.test.ts`, 2026-12-10): four pairs sit
  under their floor, each a look of the live site and mine to rule: destructive text on the popover 4.16 and the
  destructive button's own text 3.66 (text, 4.5:1); the dashed border on the page 1.72 and the focused card's
  border 1.71 (a part of the interface, 3:1). The test names them and fails on any new one. **My rulings, 2026-12-10** (the page `docs/restructure/2026-12-10-contrast/`, https://claude.ai/artifact/5GVvqsVdqvDpuyZHptHFNK): one red, `--destructive` at today's 0 72% 60%, for sign_out's text and cancel's ground with white on it (sign_out 4.16, white on it 3.66, both under 4.5 and kept on purpose, to evaluate again later; a lighter 63% was live an hour and reverted on my word); an error's word is the blue of `--primary`, the retry button's own token, not the red; the dashed line and the open card's edge are kept as they are.
- **Each palette declares `color-scheme`** (kit F26; my yes, 2026-12-10, shipped as a trial): its block in
  `src/index.css` sets the registry's `scheme` where its tokens are, `dark` for syntax, so the browser draws its own
  scrollbars and a native control's menu dark; `palettes.test.ts` fails a block that does not declare its
  registry's scheme.
- Materials (grain, tone dots, glow, a raised edge) take names this project owns, written down as differences
  with their reason (F119), when the first interface that draws one is built.
- The strip's hatch may show fewer than two stripes on a gap of one or two chapters (the lab's open item):
  measured on real data before the first interface that redraws the strip.
- **The answer is not in the list, nor the strip.** The chapter to read from is worked out per series, from its mapping, only
  when a card opens; the catalog list carries no answer and no episode types (`series.continue_from_chapter` is reading guidance the UI
  does not read, set on 85 of 341). An interface whose main column is the answer (plain) needs it for every row at
  list time: a stored or batch-derived answer per series, written by the same code the card uses (`P2`); and
  plain's and terminal's collapsed rows draw the strip in little, which needs each series' episode types at list
  time too. Found building the prototype, 2026-12-10: RM52.
- Tankōbon's direction (pages right to left, text left to right) is my call when it is built.
