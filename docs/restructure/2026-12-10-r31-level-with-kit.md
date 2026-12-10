# R31 here: the design system's names level with the kit, nothing on screen moved

2026-12-10 · sean-m1. claude-kit R31 piece 4, this repo's own piece: its token and text-style names onto the kit's
vocabulary (kit frontend F119, F130), its own ladder and look kept, every rename proven (F126). Started by the kit's
session; the kit's files are that session's, so nothing here writes to `~/Projects/claude-kit`.

## What was due

- `project-shape.py`: the design inventory behind the tool in 63 places; 8 of 83 token names outside the vocabulary.
- The eight: `--space-loose`, `--space-region`, `--space-tight`, `--space-label`, `--space-label-block` (read as
  spacing), `--tx-label`, `--tx-value`, `--tx-title` (read as text).

## The renames

| before | after | value, unchanged |
|---|---|---|
| `--space-loose` (`:root`), fed `--spacing-loose` | `--spacing-loose` in `@theme` | `calc(var(--spacing) * 6)`, 24px (was 1.5rem) |
| `--space-region` | `--spacing-region` | `* 4`, 16px |
| `--space-tight` | `--spacing-tight` | `* 3`, 12px |
| `--space-label` | `--spacing-label` | `* 1`, 4px |
| `--space-label-block` | `--spacing-label-block` | `* 2`, 8px |
| `--tx-label` (a `font` shorthand) | `--text-label` and its attributes, `--text-label--font` | `text-xs`, 400, mono |
| `--tx-value` | `--text-body` and its attributes | `text-sm`, 400, mono |
| `--tx-title` | `--text-heading-3` and its attributes | 18px/1.25, 600, mono |

- The spacings were a pair each (`--space-*` in `:root`, `--spacing-*: var(--space-*)` in `@theme`); the pair is one
  name now, written in `@theme` as a number of the base unit (kit F119, F122). The utilities (`mt-loose`, `mt-region`,
  `mt-tight`, `mb-label`, `pb-label-block`) keep their names.
- The text roles by F130's list: label is label; value is body (the card's values and body text); the card's title
  is heading 3, the role whose step and weight it matches (lg semibold), its values kept (18px on 1.25, not the kit's
  28 px line). No part wears any of the three yet (RM40).
- No name is kept different: all 8 are in the vocabulary. The values are this repo's own, as F123 has it.

## What stands behind it

- **The computed style, before and after** (the kit's `tooling/proof.mjs`): the app built at `755e35c7` and with the
  rename, each served as static pages, one page a route (`/`, `/` with the first series opened, `/about`, `/auth`,
  `/library`, `/anime/toriko`, a 404), at 1280 and 390 px, light and dark, every control forced into hover, focus,
  focus-visible and active. 28 readings a side, 23,316 elements, 33,592,320 computed values, 672 forced states:
  **0 differences**. Lines: `2026-12-10-r31/proof-lines.txt`.
- **The control read first** (`--null`, the before side against itself): the same 28 readings, 0 differences, once
  the harness held still (below).
- **A planted fault**: `--spacing-loose` at 7 units on the after side, the card page at 1280 px dark: 24 differences
  (the card 410 → 414 px), exit 1. So the readings reach the regions the rename touches.
- **The files** (F126's other proof): the built CSS differs only in custom-property declarations
  (`2026-12-10-r31/built-css.diff`): the five spacings' definitions, the text styles' names, the `--space-*` and
  `--tx-*` lines gone. No utility rule differs. The built JS is the same byte for byte once the files' hashes are set
  aside.
- **Tailwind emits a theme variable once its name is in any file it scans, docs included.** The proof read a build
  without `--text-body--font` and `--text-heading-3--font`; the gate's build, with this record in the tree, has them
  (two declarations on the root, nothing reads either). The diff above is the gate's. Two utilities came the same
  way while the design doc spelled out the region spacing's gap class and the label style's own class (this line does not, for that reason); those mentions were taken out, so no
  utility rule was added.
- **Not read**: WebKit, my iPhone, a signed-in library, the detail page of a long series (One Piece's page closed
  headless Chrome's connection twice, before any reading: Toriko stands in).

## The harness, and what it holds still

`2026-12-10-r31/pages.py` writes the pages from a `dist/`; `run.sh` runs the proof over them (its paths are the
session's scratch folder). Each held thing is held on both sides alike:

- The data arrives after load, so a page's `document.fonts.ready` waits until the network has been quiet 1.5 s.
- The field's title scramble uses `Math.random`, seeded.
- Transitions are off (`transition: none`), since a forced state and a theme switch were read mid-fade.
- The theme is the root's `.light` class, set from the proof's `data-theme` (the app ships dark only).
- The jump rail on the opened-card page is set apart (`--apart`): its lit letter comes from a scroll engine and
  differed between two loads of the same build.
- The 404 page's own `console.error` line is dropped, since the proof fails on any console error.

The rule it taught: the control read comes first, and each difference in it is given a cause before the rename
runs, never an allowance (7 of 28 readings here, all the harness; kit frontend F126).

## Commits

- `755e35c7` docs: the design inventory written again by the kit's tool
- `d7b2649d` chore: design tokens renamed onto the kit's vocabulary (the rename, its docs, this record)
- pushed together at 10:16:04 UTC, Thursday: clear of `refresh-afl` at :40 and the daily 08:10, 09:20 and 09:50 runs (`docs/runbook.md` §2); neither commit touches `supabase/` or `scripts/`, so no function bundle changed. https://mangamapper.vercel.app then served `index-Ba82z09l.css`, the gate's build.
- the two lessons and this line (the commit after it)
