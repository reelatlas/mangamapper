# Interfaces — one catalog, several ways to show it

Status: designed 2026-12-10, nothing built in `src/` yet. The path is `docs/PLAN.md` RM44 to RM50; the working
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
| **interface** | how the catalog is laid out, moved through and opened: its own components | `data-interface` on `<html>` | kit frontend F149 (this file is its worked example) |
| **palette** | colors and materials only: every color role, a texture, a glow | `data-theme` on `<html>` | kit frontend F23 to F28, F111, F140 |
| **density** | tight or roomy, the same for every interface | `data-density` on `<html>` | kit frontend F133 |

- The interfaces, by my word: **field** (today's homepage, the black and blue scroll), **plain**, **terminal**,
  **abyss**, **tankōbon**. Their first forms are the theme labs of 2026-09-02 (`theming` branch, `docs/labs/`).
- The registry is one module (`src/interfaces/registry.ts`), the only place an id is written (F25). Each entry:
  `id`, `label`, `status` (concept, prototype, built, shipped: F111), the palettes it allows and its default, its
  key additions (§4), and its component, loaded only when picked.
- A palette is named for itself (`syntax`, `phosphor`, `duotone`, `blueprint`, `daylight`, `light`, `dark`,
  `contrast`, `shonen`, `seinen`, `scan`, `abyss`), never for an interface, so one palette can serve
  two interfaces. A material only one interface draws is scoped `[data-interface=x][data-theme=y]`.
- The setting is applied before the first paint, from storage, then the default (F24): field with syntax.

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
- **The catalog browser**, one hook (`useCatalogBrowser`, RM47), lifted out of `Index.tsx` and `CatalogField.tsx`.
  Its state: the query, whether search is active, the focused series and the open series, each **by series id,
  never by index**, so a switch of interface keeps your place. Its derived list: the catalog filtered by the query
  (substring on every name the series answers to), each title's matched ranges, the sort the interface asks for.
  Its commands: set the query, activate and leave search, move the focus by n, focus a series, open, close, and
  the Esc ladder (below).
- **The honest answer** (`P6`): a series shows one of three states, a chapter to read from, fully adapted, or no
  manga source; never a number made up to fill a cell.
- **The strip**: hue is the episode type, texture and position are the zone (`run`, `hatch`, `out`); each segment
  states both (`data-type`, `data-zone`) so a test reads them (the lab's ruling, still without a ledger id: RM50).
- **The other pages** (about, sign in, library, a series' page, not found) are shared and change by palette only,
  unless an interface declares its own for one of them.
- **Shared parts** (the strip, the position label, the legend, the status chip, the keycaps) never ask which
  interface or palette is on (F27). Only an interface's own components know they are that interface.

## 4. The keyboard, shared and per interface

The field's suite (`docs/components/catalog-field.md` §7) becomes the default keymap, owned by the browser hook:

| key | meaning | may an interface change it |
|---|---|---|
| ⌘K / ctrl K | activate search, from anywhere | never |
| Esc | one rung of the ladder: an open series closes; search with text clears and stays; empty search blurs; a query held while search is not active is cleared and search activated | never |
| Enter | open the focused series | never |
| ↑ / ↓ | move the focus one series, with the app's hold pacing (`src/lib/hold.ts`) | may add a meaning (a grid moves by a row) |
| ← / → | with a query and focus elsewhere: recall the search caret and step it | may claim them (tankōbon turns a page) |
| others | none by default | may add (plain sorts a column) |

- An interface declares the keys it adds or claims in its registry entry; a key it does not declare keeps the
  default meaning. A test reads each declaration against the table above (never, may add, may claim).
- An open series is a dialog in every interface that opens one over the list: it takes focus, traps Tab, makes
  the list behind it inert, and gives focus back on close (the field's three pieces, WAI-ARIA dialog). An
  interface that opens a series in place (plain) keeps focus on the row and needs none of that.
- Every key yields to an editable field, as today.

## 5. What an interface owns

Its catalog view, how a series opens (a takeover, a row that expands, a page turned to), its motion and its own
constants (the field's `ROW_H`, `FOCUS_LOCK`: rulings, not tokens), and its atmosphere. Its files live together
(`src/interfaces/<id>/`). Motion is the interface's, carries no information, and stops under reduced motion.

## 6. The tests every interface passes

One suite, run against every registry entry at status built or shipped, on the same fixture catalog:

- every public series is reachable; the query filters to the same series in every interface
- each series shows one of the three honest answer states
- every strip segment states its type and zone
- the keymap: ⌘K, Esc's ladder, Enter, ↑ and ↓ do what §4 says
- a switch of interface keeps the query, the focused series and the open series
- each palette it allows fills every color role and passes its contrast pairs and the episode types'
  color-vision check (F23; the `theming` branch's `check-palette`)
- the computed style of every shared page is unmoved by adding an interface (the kit's `proof.mjs`)

## 7. How a new interface or palette is added

1. A registry entry at status concept, with its palettes and keys.
2. Its components on the browser hook, in `src/interfaces/<id>/`.
3. Its palettes as token blocks, each role filled, checked by the palette test.
4. The suite of §6 passes; status prototype, then built once I have used it; shipped once it is offered.

## 8. Open, and where each goes

- The interface is the kit's word since 2026-12-10 (kit frontend F149, claude-kit 7f61541): shared parts never
  branch on it, never import an interface, and interfaces never import each other; an interface passes a shared
  part what it needs, the part never asks. The two import boundaries are held by the linter in RM48.
- The five hue-named colors are named for their jobs since 2026-12-10 (RM45, done): `syntax-key`, `syntax-string`,
  `syntax-number`, `syntax-keyword`, `syntax-mark`, so a palette can give each any hue.
- Abyss's palette changes with depth (seven colors across five strata): its tokens are worked out from one
  custom property the interface sets (`--depth`), not a palette per stratum.
- **Abyss's fixed colors fail on its pale surface.** Its five type colors and its key color stay the same at
  every depth while the ground moves from pale green to near black, so near the surface they fall under 3:1 (seen in
  the prototype, 2026-12-10). A depth palette's contrast test runs at every stratum, not at one.
- Materials (grain, tone dots, glow, a raised edge) take names this project owns, written down as differences
  with their reason (F119), when the first interface that draws one is built.
- The strip's hatch may show fewer than two stripes on a gap of one or two chapters (the lab's open item):
  measured on real data before the first interface that redraws the strip.
- **The answer is not in the list.** The chapter to read from is worked out per series, from its mapping, only
  when a card opens; the catalog list carries no answer (`series.continue_from_chapter` is reading guidance the UI
  does not read, set on 85 of 341). An interface whose main column is the answer (plain) needs it for every row at
  list time: a stored or batch-derived answer per series, written by the same code the card uses (`P2`). Found
  building the prototype, 2026-12-10; it goes with RM12's derived continue line.
- Tankōbon's direction (pages right to left, text left to right) is my call when it is built.
