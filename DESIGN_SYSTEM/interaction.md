Part of [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), the index; holds §3: the interaction grammar, laws IX1 to IX6. Read for a key, focus, a dialog.

## 3. Interaction grammar

**INTERACTION GRAMMAR (2026-08-21) — the app-wide keyboard laws.** These are laws, not per-surface choices; every new surface adopts them:
- **IX1. Esc layering**: the innermost consumer owns Esc and `stopPropagation()`s it; each press peels ONE layer. When a takeover card is open, Esc belongs to the CARD everywhere (even inside the search input — it declines and lets it bubble; the query survives). The homepage ladder: card open → close card · search focused with text → clear, stay active · focused empty → blur · **blurred with a standing query → clear AND re-activate from anywhere (2026-08-21 — lands focused+empty, one more Esc blurs; one press = one rung)** · blurred empty → Esc stays free · (in a card input: Esc = undo to pre-focus snapshot, then the next Esc closes the card).
- **IX2. Enter = confirm = click-out** in live-committing inputs (driver model): confirming just blurs. On the homepage, Enter opens the focused catalog row from anywhere (rows/buttons keep their native Enter).
- **IX3. Intent travels as explicit signals, never inference**: strip→list keyboard handoff = `jumpSerial` bumped only by `stripClick`; Esc-undo's blur = `escapingRef`; walk-direction anchoring = the key handler's own `dir`. Never sniff `document.activeElement` or infer from state diffs.
- **IX4. One hold-pacing token** (`src/lib/hold.ts`: 400ms then 130→80→40): position steppers (pointer hold) and catalog ↑/↓ walking (own timer chain, `e.repeat` ignored) share it — keyboard and pointer holds feel identical everywhere.
- **IX5. Modal focus ownership (2026-08-21)**: a takeover/overlay TAKES DOM focus on open (programmatic, `tabIndex -1`, no ring), traps Tab/Shift+Tab within itself, `inert`s its background, and restores focus to the previous holder on close — global walkers are freed from stranded editables by construction (the search-active → Enter-open → dead-arrows bug class).
- **IX6. Global walkers defer to editables and to the layer above**: EpisodeList's ↑/↓+j/k walk from anywhere while a selection exists (editables win; `reset()` returns keys to native); CatalogField's ↑/↓/Enter walk/open while no card is open (the search input counts as walkable — its arrows have no vertical meaning); ⌘K/ctrl K activates search from anywhere; ←/→ with a query and focus elsewhere recall the search caret one glyph.

---
