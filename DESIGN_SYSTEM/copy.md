Part of [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), the index; holds §1.5: copy and microcopy. Read for any words the app shows.

### 1.5 Copy & microcopy conventions

The UI copy is written *as code*:

- Buttons/actions are function calls in snake_case: `sign_in()`, `add_series()`, `save_readers()`, `delete_series()`.
- De-emphasized/system text is a comment: `// no_source`, `// data_pending`, `// anime_original`, `// something(null)`.
- Command-style headers: `> command_name()`.
- Keys end with `:` and use snake_case: `last_updated:`, `title_jp:`.
- **DS7. `—` is the universal null** for a missing value in a data position (`ep:1122/—`, a filler row's manga column, a filler section's coverage). Reserve `// comments` for system *messages*; a missing *value* is an em dash in the neutral disabled tone (`muted-foreground/60` — same as `// title_pending`).
- **DS8. Vocabulary: contiguous same-type episode spans are "sections", never "arcs"** — arcs are story/lore arcs, a section boundary is a data boundary (user ruling, 2026-08-19).

- **DS9. Rule: any new label must pick one of these three forms (function call, `// comment`, `key:`).** No Title Case marketing copy inside the app UI.

- **DS10. Dimmed-symbol rule:** when a symbol prefixes a colored value (`#337` in the episode list), the symbol takes the **disabled tone of the value's own color** (the type color at 0.45 alpha), not neutral muted — one hue, two intensities per token.
