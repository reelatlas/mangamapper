Part of [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), the index; holds §1 and §1.1 to §1.4, §1.6: color, type, radius and elevation, borders and the card rhythm, utilities. Read for a token, a color, type, a border, a spacing, a utility class.

## 1. Foundations

### 1.1 Color tokens

All colors are HSL CSS custom properties in [src/index.css](../src/index.css), consumed via Tailwind (`bg-background`, `text-syntax-key`, …). A palette fills every color role on `:root` and `[data-theme='<id>']`; the palettes are registered in [src/interfaces/registry.ts](../src/interfaces/registry.ts) and set before the first paint ([docs/interfaces.md](../docs/interfaces.md)). One palette ships, `syntax`, and it is dark; there is no light palette.

#### Core palette (roles)

| Token | Usage rule |
|---|---|
| `background` | Page ground. Warm-dark charcoal. |
| `foreground` | Default body text. |
| `card` | Card surfaces — one step lighter than bg. |
| `popover` | Floating surfaces — two steps lighter. |
| `primary` | Terminal cyan-blue. Interactive emphasis, focus ring. |
| `accent` | Terminal green. Success, "active", hover-reveal color. |
| `secondary` | Muted gray fills. |
| `muted` | Subtle backgrounds (scrollbar track, wells). |
| `muted-foreground` | De-emphasized text: labels, hints, timestamps, `//` comments. |
| `destructive` | Terminal red. Delete actions, errors. |
| `border` | All borders (always paired with `border-dashed` — see 1.4). |
| `border-strong` | The focused instrument's solid border (the expanded card). |
| `input` | Input borders/fills. |
| `ring` | Focus ring = primary. |

#### Syntax scale (the brand palette)

The five-color "syntax highlighting" scale is what makes the app feel like code. Defined in [src/index.css](../src/index.css) (`--syntax-*`, bridged in `@theme`). Each is named for its role, which is what a part picks by:

| Token | Semantic role (JSON metaphor) |
|---|---|
| `syntax-key` | **Keys / labels** — `title:`, `status:`, section headers (dominant) |
| `syntax-string` | **String values** — titles, names, timestamps |
| `syntax-number` | **Numbers** — ranks, counts, episode numbers |
| `syntax-keyword` | **Special words** — keys of their own (About's), the ticker, brackets |
| `syntax-mark` | **Rare accent** — use sparingly (TripleArrow) |

- **DS1. Rule: when writing any key/value UI text, color the key `syntax-key` or `muted-foreground`, string values `syntax-string`, numeric values `syntax-number`.** Never invent a new token name.

#### The status colors (RM56, 2026-12-10)

`--status-airing` (a brighter green than `--accent`), `--status-upcoming` (a yellow of its own), `--status-hiatus` (violet, the hue of `--syntax-keyword`, three hues apart from the green and the yellow); finished is `--muted-foreground`. `StatusChip` reads them everywhere; in the field's list a status that is news glows (`status-glow`) and stands at full opacity, finished at half. Each is a contrast pair on the background and the card (`palettes.test.ts`). My words: "turn up the brightness now for upcoming and airing ... upcoming can we make it a yellow".

#### The call status (RM57, 2026-12-12)

`--call-status` is what a failed call came back with, in the error card: `fetch_series: failed`, `fetch_series:
offline`, `open_page: none`. The amber of `syntax-number`, held as a role of its own so the two can part later; the call
itself is the foreground, the colon and the phrase under it `muted-foreground`, the actions `primary`. A contrast pair on
the background and the card (`palettes.test.ts`; 9.9 to 1 on the card). A token DS1 did not have, made on my word: "yes
give the status its own color".

#### The episode-type palette (SYNTAX_V1, 2026-08-21)

Dedicated `--type-*` tokens; `manga_only` keeps its OWN (`--type-manga`: hatch, band and chip). **Ruling: episode-type encodings use ONLY `--type-*` / `bg-type-*` / `text-type-*` — never the semantic colors** (accent = airing, amber = jump-flash fallback, destructive = error; the old palette borrowed all three and failed protanopia). All 10 pairs are machine-validated for color-vision deficiency; the result stands in the token file's comment. Documented deviation: brighter than the dataviz lightness band (punchy strip fills are the point — standing ruling).

### 1.2 Typography

- **DS2. One family for everything:** `IBM Plex Mono` → `JetBrains Mono` → system mono. `sans`, `serif`, and `mono` in `@theme` all resolve to this stack — the monospace look is total and intentional.
- Weights loaded: 400 / 500 / 600 / 700.
- Scale in practice: `text-xs` for chrome (labels, hints, badges, terminal headers), `text-sm` for body/controls, `text-base`–`text-lg` for titles, larger only on the detail page hero.
- Tracking: `0em`, the default; no token.
- **DS3. Named text styles** (named 2026-12-08, the kit's names since 2026-12-10, kit:F119, kit:F130): `--text-label` (= `text-xs`), `--text-body` (= `text-sm`, values and body), `--text-heading-3` (the card title, 18px semibold on 1.25), each `--text-<role>` with its attributes in `@theme` and `--text-<role>--font`, the whole style in one value, at the values these rules already set. No part wears one yet: type is still set by Tailwind classes. Wearing them, and a gate that refuses any other size, is `RM40`.

- **DS4. Card type scale (2026-08-19):** inside a card, *labels* (`anime`, `manga`, `ep`/`vol`/`ch`, `episode_list`, the expanded/collapsed controls) are `text-xs tracking-wider`; *values/body* (`ep:1122/—`, `vol:108 · ch:1092`, lookup readout, every episode-list row and section-header line) are `text-sm tabular-nums`. One size per row — hierarchy by color, never size (the meta-row rule, generalized). Badges carry their own component scale.

### 1.3 Radius & elevation

- `--radius` — near-sharp corners everywhere. This is a signature choice; do not round further.
- **DS5. A shadow is used where it serves the design, and the field's look is flat.** The card was ruled flat in the Card Skin Lab (2026-08-20: separation by surface, border and the dimmed field), so today depth comes from surface lightness steps (bg → card → popover) and borders; `2xs`/`xs` are `none` so a shadcn part that arrives wearing one draws flat, and floating Radix content keeps its own. An interface or palette that wants shadows names them as its own tokens in the palette work (RM49, RM51). Was "Shadows are nearly banned" until my ruling of 2026-12-10: "shadows are banned seems like too extreme of a posture rather than we use shadows when it will best serve the design".

### 1.4 Borders — the strongest motif

`border-dashed` + `border-border` is the single most identifiable visual signature. Cards, buttons, inputs, headers, footers, empty states — all dashed. Hover/active states may switch `border-dashed → border-solid` (`.cmd-button` pattern) or recolor to `primary`/`accent`.

- **DS6. Interior dividers ruling (2026-08-19):** dashed borders frame *containers and controls* — they are **not** used as horizontal dividers between data regions inside a card. Separation inside a card is **spacing only**, via the **card rhythm tokens** (`--spacing-<where>`, each a number of the base unit), applied as **per-seam `mt-*` utilities** (`mt-region`, `mt-tight`), not a uniform column gap. Never raw spacing numbers between card regions.

| Rhythm token | The seam it sets |
|---|---|
| `--spacing-loose` (`mt-loose`, 24px) | the card header/title block → its content |
| `--spacing-region` (`mt-region`, 16px) | between content regions: legend → episode list |
| `--spacing-tight` (`mt-tight`, 12px) | pairs that read as one unit: positions → strip, strip → its legend |
| `--spacing-label` (`mb-label`, 4px) | an icon+label caption → the single line it labels (anime/manga → their values) |
| `--spacing-label-block` (`pb-label-block`, 8px) | a block label → the frame it captions (`episode_list` → the list); a label over a whole frame earns 2× |

Labels always sit closer to their content than any region seam (proximity), but never tighter than 4px.

The ladder every spacing and height steps on is Tailwind's: one base unit (`--spacing`), 4 px, at every size; the controls are shadcn's on it (`h-10 px-4`, `h-9 px-3`), and the field's rows are whole units (`ROW_H`, `TITLE_LINE`, `LABEL_LINE` in `CatalogField.tsx`). It is the kit's standard ladder too (kit:R42, my ruling of 2026-12-10), so this project departs from nothing there.

### 1.6 Custom utility classes ([src/index.css](../src/index.css))

Shared class lists are `@utility` blocks in the stylesheet. Use the utility, never re-implement it at a call site.

| Class | What it does |
|---|---|
| `terminal-header` | Dashed bottom border + xs muted mono text — the standard card header |
| `meta-row` | The meta-row contract (§6): one baseline, gap-only spacing, the baseline strut |
| `card-print` / `card-in` | The card print entrance (MO15) |
| `title-glow` | The card title's phosphor accent — the card's ONE |
| `status-glow` | A news status in the field's list (airing, upcoming, hiatus): a soft glow in its own color, two shadows from `currentColor`, so the few that are news are spotted while scrolling (RM56, 2026-12-10) |
| `text-etched` | Text cut into its surface: the muted ink mixed 62% toward the card and a hairline of light under it; the card's years and origin line (RM59). 2.8 : 1 on the card, below the 4.5 text floor on my call (S68) |
| `no-spinner` | Native number spinners off where steppers are component-owned (`StepperInput`) |
| `animate-row-pulse` | EpisodeList row flash after a lookup/strip-driven jump: an opacity-only overlay in the row's OWN type color (amber only as the no-context fallback); off under reduced motion |
| `section-band-*` | Section headers: the type color washed over the OPAQUE card surface (sticky headers must occlude scrolling rows — the tint is composited, never transparent) |
| `animate-glyph-push` | The catalog watermark letter's re-entry (MO13) |

---
