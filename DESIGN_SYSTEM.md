# mangaMapper design system

> The visual language of the app: a terminal / code-editor aesthetic.
> Everything is monospace, near-sharp-cornered, dash-bordered, and syntax-highlighted.

This doc holds the rules and their reasons. It restates no value the code holds (kit frontend F108, F30):

- **every value** (a color, a size, a spacing, a duration, a text style): [src/index.css](src/index.css), the source of truth for values
- **every part**, its level and what it is built from: [docs/DESIGN-INVENTORY.md](docs/DESIGN-INVENTORY.md), written from the code by the kit's `tooling/inventory.py --write`, never by hand
- **a part's behavior**: its contract in [docs/components/](docs/components/)
- **how each rule was reached** (labs, rejected options, dated rulings, phases), word for word as this doc held it until 2026-12-08: [DESIGN_LOG.md](DESIGN_LOG.md)
- **what is still to do** on a part or a page: [docs/PLAN.md](docs/PLAN.md) (`RM39`, `RM40`), never a status column here

When a component or a new layout drifts from a rule here, either fix the component or update the doc deliberately. A new ruling is a line here; its story goes in the log.

---

## 1. Foundations

### 1.1 Color tokens

All colors are HSL CSS custom properties in [src/index.css](src/index.css), consumed via Tailwind (`bg-background`, `text-syntax-key`, …). A palette fills every color role on `:root` and `[data-theme='<id>']`; the palettes are registered in [src/interfaces/registry.ts](src/interfaces/registry.ts) and set before the first paint ([docs/interfaces.md](docs/interfaces.md)). One palette ships, `syntax`, and it is dark; there is no light palette.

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

The five-color "syntax highlighting" scale is what makes the app feel like code. Defined in [src/index.css](src/index.css) (`--syntax-*`, bridged in `@theme`). Each is named for its role, which is what a part picks by:

| Token | Semantic role (JSON metaphor) |
|---|---|
| `syntax-key` | **Keys / labels** — `title:`, `status:`, section headers (dominant) |
| `syntax-string` | **String values** — titles, names, timestamps |
| `syntax-number` | **Numbers** — ranks, counts, episode numbers |
| `syntax-keyword` | **Special words** — keys of their own (About's), the ticker, brackets |
| `syntax-mark` | **Rare accent** — use sparingly (TripleArrow) |

**Rule:** when writing any key/value UI text, color the key `syntax-key` or `muted-foreground`, string values `syntax-string`, numeric values `syntax-number`. Never invent a new token name.

#### The episode-type palette (SYNTAX_V1, 2026-08-21)

Dedicated `--type-*` tokens; `manga_only` keeps its OWN (`--type-manga`: hatch, band and chip). **Ruling: episode-type encodings use ONLY `--type-*` / `bg-type-*` / `text-type-*` — never the semantic colors** (accent = airing, amber = jump-flash fallback, destructive = error; the old palette borrowed all three and failed protanopia). All 10 pairs are machine-validated for color-vision deficiency; the result stands in the token file's comment. Documented deviation: brighter than the dataviz lightness band (punchy strip fills are the point — standing ruling).

### 1.2 Typography

- **One family for everything:** `IBM Plex Mono` → `JetBrains Mono` → system mono. `sans`, `serif`, and `mono` in `@theme` all resolve to this stack — the monospace look is total and intentional.
- Weights loaded: 400 / 500 / 600 / 700.
- Scale in practice: `text-xs` for chrome (labels, hints, badges, terminal headers), `text-sm` for body/controls, `text-base`–`text-lg` for titles, larger only on the detail page hero.
- Tracking: `0em`, the default; no token.
- **Named text styles** (named 2026-12-08, the kit's names since 2026-12-10, kit frontend F119, F130): `--text-label` (= `text-xs`), `--text-body` (= `text-sm`, values and body), `--text-heading-3` (the card title, 18px semibold on 1.25), each `--text-<role>` with its attributes in `@theme` and `--text-<role>--font`, the whole style in one value, at the values these rules already set. No part wears one yet: type is still set by Tailwind classes. Wearing them, and a gate that refuses any other size, is `RM40`.

**Card type scale (2026-08-19):** inside a card, *labels* (`anime`, `manga`, `ep`/`vol`/`ch`, `episode_list`, the expanded/collapsed controls) are `text-xs tracking-wider`; *values/body* (`ep:1122/—`, `vol:108 · ch:1092`, lookup readout, every episode-list row and section-header line) are `text-sm tabular-nums`. One size per row — hierarchy by color, never size (the meta-row rule, generalized). Badges carry their own component scale.

### 1.3 Radius & elevation

- `--radius` — near-sharp corners everywhere. This is a signature choice; do not round further.
- **Shadows are nearly banned.** `2xs`/`xs` are literally `none`; the only sanctioned use is floating Radix content. Depth comes from surface lightness steps (bg → card → popover) and borders, not shadows.

### 1.4 Borders — the strongest motif

`border-dashed` + `border-border` is the single most identifiable visual signature. Cards, buttons, inputs, headers, footers, empty states — all dashed. Hover/active states may switch `border-dashed → border-solid` (`.cmd-button` pattern) or recolor to `primary`/`accent`.

**Interior dividers ruling (2026-08-19):** dashed borders frame *containers and controls* — they are **not** used as horizontal dividers between data regions inside a card. Separation inside a card is **spacing only**, via the **card rhythm tokens** (`--spacing-<where>`, each a number of the base unit), applied as **per-seam `mt-*` utilities** (`mt-region`, `mt-tight`), not a uniform column gap. Never raw spacing numbers between card regions.

| Rhythm token | The seam it sets |
|---|---|
| `--spacing-loose` (`mt-loose`, 24px) | the card header/title block → its content |
| `--spacing-region` (`mt-region`, 16px) | between content regions: legend → episode list |
| `--spacing-tight` (`mt-tight`, 12px) | pairs that read as one unit: positions → strip, strip → its legend |
| `--spacing-label` (`mb-label`, 4px) | an icon+label caption → the single line it labels (anime/manga → their values) |
| `--spacing-label-block` (`pb-label-block`, 8px) | a block label → the frame it captions (`episode_list` → the list); a label over a whole frame earns 2× |

Labels always sit closer to their content than any region seam (proximity), but never tighter than 4px.

### 1.5 Copy & microcopy conventions

The UI copy is written *as code*:

- Buttons/actions are function calls in snake_case: `sign_in()`, `add_series()`, `save_readers()`, `delete_series()`.
- De-emphasized/system text is a comment: `// no_source`, `// data_pending`, `// anime_original`, `// something(null)`.
- Command-style headers: `> command_name()`.
- Keys end with `:` and use snake_case: `last_updated:`, `title_jp:`.
- **`—` is the universal null** for a missing value in a data position (`ep:1122/—`, a filler row's manga column, a filler section's coverage). Reserve `// comments` for system *messages*; a missing *value* is an em dash in the neutral disabled tone (`muted-foreground/60` — same as `// title_pending`).
- **Vocabulary: contiguous same-type episode spans are "sections", never "arcs"** — arcs are story/lore arcs, a section boundary is a data boundary (user ruling, 2026-08-19).

**Rule:** any new label must pick one of these three forms (function call, `// comment`, `key:`). No Title Case marketing copy inside the app UI.

**Dimmed-symbol rule:** when a symbol prefixes a colored value (`#337` in the episode list), the symbol takes the **disabled tone of the value's own color** (the type color at 0.45 alpha), not neutral muted — one hue, two intensities per token.

### 1.6 Custom utility classes ([src/index.css](src/index.css))

Shared class lists are `@utility` blocks in the stylesheet. Use the utility, never re-implement it at a call site.

| Class | What it does |
|---|---|
| `terminal-header` | Dashed bottom border + xs muted mono text — the standard card header |
| `meta-row` | The meta-row contract (§6): one baseline, gap-only spacing, the baseline strut |
| `card-print` / `card-in` | The card print entrance (motion №15) |
| `title-glow` | The card title's phosphor accent — the card's ONE |
| `no-spinner` | Native number spinners off where steppers are component-owned (`StepperInput`) |
| `animate-row-pulse` | EpisodeList row flash after a lookup/strip-driven jump: an opacity-only overlay in the row's OWN type color (amber only as the no-context fallback); off under reduced motion |
| `section-band-*` | Section headers: the type color washed over the OPAQUE card surface (sticky headers must occlude scrolling rows — the tint is composited, never transparent) |
| `animate-glyph-push` | The catalog watermark letter's re-entry (motion №13) |

---

## 2. Motion & animation

- New animation goes through **motion** (`motion/react`) and must pass the motion skill's logic checks (the global `~/.claude/skills/motion` audit) before it ships. Terminal vibe rules the aesthetic: motion should feel like a terminal rendering output — quick, precise, no bouncy overshoot.

Durations in use: 150 / 200 / 300 / 500ms. Keep micro-interactions ≤200ms, reveals ≤500ms.

The motion vocabulary (numbers are how the contracts cite them):

1. **Per-letter stagger** — a `transitionDelay` per letter over `transition-colors`: the logo colorizes left→right on hover (Header), "← re_wind" right→left (Auth). *Signature effect.*
2. **Hover-reveal** — `opacity-0 group-hover:opacity-100` overlays.
3. **Max-width slide-in hints** — revealed on group hover (About).
4. **Radix enter/exit** — the animate classes inside ui primitives.
5. **List entrance stagger** — rows fade + rise, delay capped by index. Superseded on the homepage by the decode-in (№12); valid for other lists.
6. **Strip reveal** — MappingStrip scales X from origin-left on scroll-into-view, once.
7. **Terminal loading pulse** — `> fetch_series() ...` opacity mirror loop. Stays for reduced-motion users: a meaningful activity signal, opacity-only.
8. `MotionConfig reducedMotion="user"` wraps the app ([src/App.tsx](src/App.tsx)) — transforms drop, opacity stays, for reduced-motion users.
9. **Disclosure chevron rotate-in-place** — a transform on a fixed square flex-centered box. Rule: a disclosure marker must rotate/swap inside a square centered box, never a tall inline text box (rotating the text box swings the glyph off its own center).
10. **Row pulse** — `animate-row-pulse` (§1.6): fade **opacity**, never animate background-color for this.
11. **The field ramp** — one rAF pass writes opacity/tracking/weight per visible row from distance-to-focus; the highlight *chases* the focus. The loop sleeps when idle; direct DOM writes, never React state per frame.
12. **Decode-in** — on filter change and first load, titles scramble through terminal glyphs. Event-scoped, never continuous (the taste line). Off under reduced motion.
13. **Glyph push** — the watermark letter re-enters via `animate-glyph-push` on letter change.
14. **Takeover choreography** — glide (never opens mid-motion) → settle → grow-from-row-line; closing re-centers the opened title.
15. **Card print entrance** — inside the growing takeover the card's regions PRINT like terminal output: `card-print [data-line]` pops (opacity steps, NO easing/slide), path bar first, episode list last — program output, not webpage animation. Off under reduced motion.

№11 to №14 are the catalog field's: [catalog-field.md](docs/components/catalog-field.md) is their contract.

**Accepted below S-tier, each with its named escape hatch** (motion audit, 2026-08-21, passed; its record is in the log): the field ramp's letter-spacing/weight writes (the contract's own "first dials to sacrifice"; the device pass drops them on coarse-pointer/mobile); the takeover grow animating top/height (one element, geometry pre-solved, one-shot; an S-tier rewrite is recorded); About's max-width hints. Elsewhere a transition names its properties: `all` silently animates layout props.

---

## 3. Interaction grammar

**INTERACTION GRAMMAR (2026-08-21) — the app-wide keyboard laws.** These are laws, not per-surface choices; every new surface adopts them:
1. **Esc layering**: the innermost consumer owns Esc and `stopPropagation()`s it; each press peels ONE layer. When a takeover card is open, Esc belongs to the CARD everywhere (even inside the search input — it declines and lets it bubble; the query survives). The homepage ladder: card open → close card · search focused with text → clear, stay active · focused empty → blur · **blurred with a standing query → clear AND re-activate from anywhere (2026-08-21 — lands focused+empty, one more Esc blurs; one press = one rung)** · blurred empty → Esc stays free · (in a card input: Esc = undo to pre-focus snapshot, then the next Esc closes the card).
2. **Enter = confirm = click-out** in live-committing inputs (driver model): confirming just blurs. On the homepage, Enter opens the focused catalog row from anywhere (rows/buttons keep their native Enter).
3. **Intent travels as explicit signals, never inference**: strip→list keyboard handoff = `jumpSerial` bumped only by `stripClick`; Esc-undo's blur = `escapingRef`; walk-direction anchoring = the key handler's own `dir`. Never sniff `document.activeElement` or infer from state diffs.
4. **One hold-pacing token** (`src/lib/hold.ts`: 400ms then 130→80→40): position steppers (pointer hold) and catalog ↑/↓ walking (own timer chain, `e.repeat` ignored) share it — keyboard and pointer holds feel identical everywhere.
5. **Modal focus ownership (2026-08-21)**: a takeover/overlay TAKES DOM focus on open (programmatic, `tabIndex -1`, no ring), traps Tab/Shift+Tab within itself, `inert`s its background, and restores focus to the previous holder on close — global walkers are freed from stranded editables by construction (the search-active → Enter-open → dead-arrows bug class).
6. **Global walkers defer to editables and to the layer above**: EpisodeList's ↑/↓+j/k walk from anywhere while a selection exists (editables win; `reset()` returns keys to native); CatalogField's ↑/↓/Enter walk/open while no card is open (the search input counts as walkable — its arrows have no vertical meaning); ⌘K/ctrl K activates search from anywhere; ←/→ with a query and focus elsewhere recall the search caret one glyph.

---

## 4. The card interior (INTERIOR_V1, locked 2026-08-21)

One ruling set for the card's interior regions. The list's scroll and keyboard rules (toggle scroll clamp, scroll anchoring by walk direction, component-owned scroll, global selection walking, rest seeding) are in [episode-list.md](docs/components/episode-list.md).

- **Position row** — totals at full foreground; the ` · ` separator keeps the dim tone.
- **Input keys** — Esc = UNDO to the pre-focus snapshot (the whole exploration state, captured on focus; never jumps to rest); `// reset()` stays the explicit full reset.
- **Strip, the chapter-bar layout model** — every segment paints at least 2px, 1px gaps between ALL segments, and interaction is decoupled from paint: the pointer hit-tests the painted segment (gaps snap to nearest, never targets); needle and band are placed by the exact inverse. Two invariants: the layout is **pixel-snapped** (every gap exactly 1 crisp device px), and the **indicator ticks (needle + hover ghost) clamp inside their segment's paint**. The ghost previews the exact episode a click would select.
- **TypeBadge** — TINT CHIP: type color over its own wash, radius token, no border; hidden state = fade.
- **Section headers carry no tag** — the band color + colored marker ARE the type; the header range aligns number-over-number with the rows' #ep column.
- **Episode list** — hover = neutral bg step; selected = bg step + a TYPE-colored inset rail (never zebra); section headers = type-tinted bands; jump flash = TYPE-colored.
- ONLY a strip click hands the keyboard to the list; field typing/stepping moves the selection but NEVER steals focus (law 3).

---

## 5. Parts — the rule each one carries

The list of parts is the inventory; a part's status is a roadmap item. Here, the standing rule per part, so a call site never restyles one.

- **`Kbd`** — THE keycap (kbd_v4 `tonal`): gray-alpha fill, NO border; three tiers via the `tier` prop (`lg` trigger/empty-state hints · `md` rows/menus, the default · `sm` footer legends). Per-glyph optical sizing lives inside the component; each size string carries its own `leading-none` (tailwind-merge deletes a leading that precedes a later `text-[..]`). Chord gap = `gap-1` at call sites. Hotkey hints always use this — never restyle at a call site. Symbols on mac, words elsewhere; write `esc`, never `⎋`.
- **`MinimapToggle`** — `bare_miniature`: the drawn strip alone in the legend line's LEFT slot, no wash, no word — the control is a picture of its state (on: band; off: no band, track dimmed). View chrome, never a TypeBadge (badges hide data, this hides chrome).
- **`StatusChip`** — a status is a STATE: PLAIN TEXT, the colored word, no wash, no dot (airing accent / hiatus amber / terminal muted). **One register, every seat**: the homepage row meta is the reference. Seats may position, never restyle.
- **`TypeBadge`** — THE type-token treatment (the tint chip, §4). The badge is the **legend unit** (counts render inside it, dimmed, one size down) and the **filter affordance**: click-to-hide, everything selected by default, a real `<button>` with `aria-pressed`. A badge with no data does not render (empty-state rule; ledger `T18`).
- **`MappingStrip`** — the **whole-story** density strip: solid segments by episode type, plus `manga_only` as the hatched tail for published canon the anime has not adapted (in episode-equivalents, so proportions stay honest). Optional `viewband`: the EpisodeList's visible slice as a fill-only minimap band (no edge lines; alpha is the dial).
- **`EpisodeList`** — the full aired run, grouped by **sections** with sticky headers; three-way sync (rows ⇄ lookup ⇄ strip band); legend-as-filter (excluded sections drop from the list, excluded strip zones ghost in place, lookup never filtered). Contract: [episode-list.md](docs/components/episode-list.md).
- **`InlinePositionRow`** — THE position instrument: the current numbers ARE the inputs (rest = the series' present position), driver = last field touched, `—` for positions that don't exist. No channels, no pins. Exploring shows **no type tag**; only `// out_of_range (…)` keeps its comment prefix. No `~` on estimates. The host (AnimeCard) owns `usePositionLookup` so row, strip, and list act as one instrument. Contract: [position-row.md](docs/components/position-row.md).
- **`StepperInput`** — one input component, two skins (`box`, `inline`). Component-owned steppers so every step path routes through the seeding logic; hold-to-repeat on the one hold-pacing token (law 4). Never fork the behavior — new looks are new skins.
- **`CatalogField`** — the browse instrument, under the **traveling focus law**: every rule (fades, falloff, runway, chrome anchor, targeting) derives from the lock, the frame, and the real viewport, never one-off. The gutter is the cursor zone; the takeover overlay carries the modal contract (law 5). Contract: [catalog-field.md](docs/components/catalog-field.md).
- **`AnimeCard` (INSTRUMENT_V1)** — SOLID `border-strong` (dashed = list vocabulary, solid = the focused instrument); NO shadow (separation = surface + border + dimmed field); path-bar window chrome with the close IN the card; the title glows (the card's ONE phosphor accent) and keeps the field's title SIZE through the takeover — the hue change is semantic (cyan = transient focus in the field, green = string-value content at rest). Regions, top to bottom: path bar, identity band, position row, strip, legend, episode list; every region has a contract, and if a component and its doc disagree, one is a bug.
- **`MangaMappingDisplay`** — on the card grammar: `TypeBadge` type token, `#1` never `#0001`, muted-key/foreground-value `vol:`/`ch:`, `—` for filler/anime-only manga positions.
- **`PositionLabel` and `icons.tsx`** — icon+label rows use `PositionLabel`, never hand-rolled: icon size = 1em of the label type; the icon box and the text line box are the **same height**, so alignment cannot drift. No positional nudges, ever — if a glyph reads unbalanced, fix the artwork itself. The watch/read glyphs are `TvIcon` and `BookOpenIcon` from [icons.tsx](src/components/icons.tsx), never raw lucide `Tv`/`BookOpen`.

---

## 6. Layout and content rules

- The list row/card is comparison-first: episode position vs manga volume/chapter alignment, filler density at a glance — not a generic anime card.
- **Position formatting rules:** `Tv` icon labels anime, `BookOpen` labels manga (lucide icons only, never emoji). Values are compact with **no spaces**: `ep:1122/—`, `vol:108/110 · ch:1092/1130` — never `ep_`/`vol_` underscore style, never `ep 1122 / —` spaced style. Label is just "manga", not "manga coverage". The colon-tight rule extends everywhere a key meets a value (`ep:337-381` in section headers). The strip legend is **TypeBadges with counts inside** (right-aligned below the strip), not a text line.
- **The meta-row contract (alignment rule):** any line mixing tags, values, and actions uses **ONE font size for every child — hierarchy inside a line is expressed by COLOR, never by size.** Size tiers exist *between* component types, never within a line: mixed sizes are what create baseline-balancing problems. The `meta-row` utility enforces the rest (baseline alignment, gap-only spacing, the baseline strut).
- **First-class empty states**: most series have no filler and some have no manga source. `// no_source` / no-filler must look intentional, not broken.
- **The source-scope rule** (a series entry adapts a *range* of the source, never "the whole franchise") is a data rule: the ledger's I family ([docs/rules.md](docs/rules.md)). Lookup math, stepping bounds, and the `manga_only` tail are scope-aware.
- **Tone scale**: `foreground` (values) → `muted-foreground` (labels/keys) → `muted-foreground/60` (disabled: `—` nulls, `// title_pending`) → type-color at 0.45 (the `#` prefix in list rows). `—` is the universal null, always disabled tone.
- **Vocabulary**: "sections" never "arcs". The hatch's key in code is `source_only` and the screen prints `{noun} only` (manga only, novel only); `manga_only` in a line written before that is the same thing.
- **Focus scope**: width-lock and derived-dimming exist ONLY while a field is focused; blurred = data mode.
- **Disclosure**: chevrons rotate in fixed square boxes; hover-appended commands are literal inline text (real mono spaces), never flex-positioned.
