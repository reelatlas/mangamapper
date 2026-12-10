Part of [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), the index; holds §4: the card interior. Read for the card's interior regions.

## 4. The card interior (INTERIOR_V1, locked 2026-08-21)

One ruling set for the card's interior regions. The list's scroll and keyboard rules (toggle scroll clamp, scroll anchoring by walk direction, component-owned scroll, global selection walking, rest seeding) are in [episode-list.md](../docs/components/episode-list.md).

- **DS11. Position row** — totals at full foreground; the ` · ` separator keeps the dim tone.
- **DS12. Input keys** — Esc = UNDO to the pre-focus snapshot (the whole exploration state, captured on focus; never jumps to rest); `// reset()` stays the explicit full reset.
- **DS13. Strip, the chapter-bar layout model** — every segment paints at least 2px, 1px gaps between ALL segments, and interaction is decoupled from paint: the pointer hit-tests the painted segment (gaps snap to nearest, never targets); needle and band are placed by the exact inverse. Two invariants: the layout is **pixel-snapped** (every gap exactly 1 crisp device px), and the **indicator ticks (needle + hover ghost) clamp inside their segment's paint**. The ghost previews the exact episode a click would select.
- **DS14. TypeBadge** — TINT CHIP: type color over its own wash, radius token, no border; hidden state = fade.
- **DS15. Section headers carry no tag** — the band color + colored marker ARE the type; the header range aligns number-over-number with the rows' #ep column.
- **DS16. Episode list** — hover = neutral bg step; selected = bg step + a TYPE-colored inset rail (never zebra); section headers = type-tinted bands; jump flash = TYPE-colored.
- ONLY a strip click hands the keyboard to the list; field typing/stepping moves the selection but NEVER steals focus (law 3).

---
