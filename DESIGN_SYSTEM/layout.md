Part of [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), the index; holds §6: layout and content. Read for a layout, a row, an empty state.

## 6. Layout and content rules

- The list row/card is comparison-first: episode position vs manga volume/chapter alignment, filler density at a glance — not a generic anime card.
- **Position formatting rules:** `Tv` icon labels anime, `BookOpen` labels manga (lucide icons only, never emoji). Values are compact with **no spaces**: `ep:1122/—`, `vol:108/110 · ch:1092/1130` — never `ep_`/`vol_` underscore style, never `ep 1122 / —` spaced style. Label is just "manga", not "manga coverage". The colon-tight rule extends everywhere a key meets a value (`ep:337-381` in section headers). The strip legend is **TypeBadges with counts inside** (right-aligned below the strip), not a text line.
- **The meta-row contract (alignment rule):** any line mixing tags, values, and actions uses **ONE font size for every child — hierarchy inside a line is expressed by COLOR, never by size.** Size tiers exist *between* component types, never within a line: mixed sizes are what create baseline-balancing problems. The `meta-row` utility enforces the rest (baseline alignment, gap-only spacing, the baseline strut).
- **First-class empty states**: most series have no filler and some have no manga source. `// no_source` / no-filler must look intentional, not broken.
- **The source-scope rule** (a series entry adapts a *range* of the source, never "the whole franchise") is a data rule: the ledger's I family ([docs/rules.md](../docs/rules.md)). Lookup math, stepping bounds, and the `manga_only` tail are scope-aware.
- **Tone scale**: `foreground` (values) → `muted-foreground` (labels/keys) → `muted-foreground/60` (disabled: `—` nulls, `// title_pending`) → type-color at 0.45 (the `#` prefix in list rows). `—` is the universal null, always disabled tone.
- **Vocabulary**: "sections" never "arcs". The hatch's key in code is `source_only` and the screen prints `{noun} only` (manga only, novel only); `manga_only` in a line written before that is the same thing.
- **Focus scope**: width-lock and derived-dimming exist ONLY while a field is focused; blurred = data mode.
- **Disclosure**: chevrons rotate in fixed square boxes; hover-appended commands are literal inline text (real mono spaces), never flex-positioned.
