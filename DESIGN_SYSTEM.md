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

## Where each part is

This file is the index. The rules stand in its parts, each moved whole with its section number, so a citation
by section (`DESIGN_SYSTEM §6`) still finds its rule. Each part is held to 24,000 bytes on its own (kit docs D71).

Ids: a design rule is `DS<n>` in whichever part holds it, its part saying what it is about; a pattern of the motion
vocabulary is `MO<n>` and a law of the interaction grammar `IX<n>`, each with the number it had (motion №13 is `MO13`).

| part | holds | read for |
|---|---|---|
| [Foundations](DESIGN_SYSTEM/foundations.md) | §1 and §1.1 to §1.4, §1.6: color, type, radius and elevation, borders and the card rhythm, utilities | a token, a color, type, a border, a spacing, a utility class |
| [Copy](DESIGN_SYSTEM/copy.md) | §1.5: copy and microcopy | any words the app shows |
| [Motion](DESIGN_SYSTEM/motion.md) | §2: motion and animation, the motion vocabulary MO1 to MO15 | anything that moves |
| [Interaction](DESIGN_SYSTEM/interaction.md) | §3: the interaction grammar, laws IX1 to IX6 | a key, focus, a dialog |
| [The card](DESIGN_SYSTEM/card.md) | §4: the card interior | the card's interior regions |
| [Parts](DESIGN_SYSTEM/parts.md) | §5: the rule each part carries | a change to a named part |
| [Layout](DESIGN_SYSTEM/layout.md) | §6: layout and content | a layout, a row, an empty state |
