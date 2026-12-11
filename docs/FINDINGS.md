# Findings — my notes, and what was done about each

One pass per listen, review or save, oldest first. A pass is a heading and a
table; a new one goes at the bottom, its ordinal following the last. The
state file points here and stays one screen; my words stay as I wrote them.

A pass:

    ## <Ordinal> pass: <what it covers> (<date>)

    Follows <the pass before>; live is <the commit>.

    | Observation | Plan | Status |
    |---|---|---|
    | <what I saw or asked, in my words> | <concrete enough to build cold> | <open, built in <commit>, or how it settled> |

A question for me is a row too, the recommendation first. A pass that is
built says so in its heading, and each row says how it settled.

## First pass: the interface prototype, my notes (2026-12-10; saved before a new session)

Follows nothing (this file starts here; my notes before it live in the run records under `docs/restructure/`); live
is `3a54ae46`. The prototype: https://claude.ai/artifact/DjvsHBnS1KaikDvSBZHJwc; the contract `docs/interfaces.md`;
the record `docs/restructure/2026-12-10-interfaces.md`.

| Observation | Plan | Status |
|---|---|---|
| "I don't like the placeholder text for the search bar grep the catalog ... I'd much rather have it kind of match like the search format that we already had for the main page ... the magnifying glass is really small" | the field's search line as the live homepage draws it: the magnifier in the cursor gutter at its live size, no placeholder, the ⌘K keycaps on the line | built in the prototype `7dbf427b`; the contract §3 |
| "maybe we slightly tweak the search depending on the theme ... in terms of like, the logic and interaction, it should be the same" | the search is shared logic with a look each interface owns; terminal keeps the grep line | built in the prototype `7dbf427b`; the contract §3; each interface's own look at its RM49 piece |
| "when I'm scrolling down in the table and opening different values, closing different values, or sorting by the columns, the alignment vertically gets all out of whack" | rows changed in place, the focused row held through every change, columns fixed by kind, each row opening on its own (kit F79, F89, F118) | built in the prototype `7dbf427b`, measured within 0.5 px; the contract §3 and §6; the hook's law at RM47, its tests at RM48 |
| "I noticed you added like 1, 2, 3, 4, 5 to the columns, and then answer. I don't know what answer is" | the column named "read from"; its values need the answer at list time (RM52) | named in `7dbf427b`; the data at RM52 |
| "maybe like a command number, kind of like our Command K for search" | single digits sort while focus is out of a text field, as GitHub's and Gmail's keys do; ⌘ with a digit is the browser's own tab switch | built in `7dbf427b`; the contract §4; mine to feel at RM49 |
| "when I have a category open or a card open, and then I'm trying to hit the numbers to change the columns, it doesn't work" | an interface's own keys run while a series is open in place; only a dialog over the list holds them | built in this pass (the prototype republished) |
| "the number badge gets cut off, it doesn't fully show. So just like a better column fit will be needed" | each column as wide as its kind with its header and keycap in it (kit F118), measured at 1280 and 390 px | open: plain's build, RM49 |
| "I don't want the X in the card because it's like you're just clicking into a table and it's opening" | plain's opened row has no close control: Esc, Enter or a click on the row folds it | open: plain's build, RM49 |
| "in the theme lab, we have the visual bar shown in the collapse state" (plain), and "we also did not capture like the preview bar" (terminal) | the strip in little on every collapsed row; needs each series' episode types at list time | open: RM52 for the data, RM49 for each interface |
| "we kind of have this like horizontal key value grouping ... or we can match it more closely to the card format" | plain's opened row as the lab's key and value groups or as the field's card | open, mine to pick at RM49 ("I'll probably have stronger opinions on that") |
| "I like the idea of like when you click on it, we kind of have that like bottom query window" | terminal's pane under the buffer kept | built in the prototype; kept at RM49 |
| "escape is fine for now. And I'll think about how I want that to display later" (terminal's [q]) | the pane's close shown as I settle it | open: terminal's build, RM49 |
| "I want to make sure that like we have like kind of an index on the right side and then like the letter on the left side" | the field is today's homepage whole; RM47 lifts out its logic only, proven unmoved | the contract §5; held by RM47's proof |
| "for Abyss, I just want to make sure that, you know, we can capture the motion, animation, and, you know, potentially improve it" | abyss built from its lab (`docs/labs/`): its strata, its eased scroll, its atmosphere | open: RM49, then RM51 for the look |
| "we're missing the visual option where like when you click into the book and scroll through ... and then we have like the index display ... it shouldn't be like a pop-up card. It should be ... kind of like a manga page" | tankōbon's two views and an opened series as a manga page, from its lab | the contract §5; open: RM49 |
| "I'm just going to need to start seeing it live ... I want this change for the search overall, or I just want this change for like, this particular theme" | the search's look settled live, interface by interface, each note marked overall or for one interface | open: at each interface's RM49 piece |
| "the Zoom interaction, let's just not have it for now on the iPhone" | every text field 16 px on a touch screen, so iOS Safari does not zoom into it (kit K100: never a viewport zoom lock, which takes pinch-zoom from Android): the shared `Input`, the combobox's `CommandInput`, the home search; desktop unchanged | built in this pass, kept for now and to be looked at again (RM53: "maybe i do want the trick to keep 14px consistent"); held by `scripts/design/touch-fields.mjs` (before: six fields at 14 px on the iPhone and the iPad, the sign-in page's two among them) |
| The four color pairs under the kit's floor and `color-scheme` (`docs/interfaces.md` §8): rule them at the palette pass, the session's recommendation | each a look of the live site, mine | `color-scheme: dark` done on my yes (2026-12-10, a `(trial)` commit); the pairs ruled 2026-12-10 (one red at today's 60%, sign_out and white on it kept under the floor, the error's word in `--primary`, the two lines kept; `docs/interfaces.md` §8) |

## State history, moved at the tidy of 2026-12-10

The pick-up row of `docs/STATE.md` as it stood at c6b364df, its items (0) to (2), word for word:

(0) the upkeep is done: the `lessons` check-in (`1574d8f7`: the one `kit: pending` lesson was already in the kit's log, claude-kit `b9f7add`, its F79 words awaiting my call) and the tidy since 2026-12-08 (`f1153d56`, `26226c30`, the design doc's stale palette line; what it left is in RM41, `DESIGN_SYSTEM.md` at 99% of its number among them). (1) RM47 is done (2026-12-10): the catalog browser hook, proven unmoved (`docs/restructure/2026-12-10-rm47.md`). (2) kit:R40, one way to name, index and split every repo's docs: my seven calls answered yes (2026-12-10); its rules (kit D66 to D73), its tool (`~/Projects/claude-kit/tooling/ids.py`; `ids check` passes here) and its atlas (https://claude.ai/artifact/Ee7V9C2ywy27AocHt42Aig, round 4 live 2026-12-10, its grid and its chips both kept for now; claude-kit `docs/atlas/README.md`) are in; this repo's scope is `mm`. R40's evening (2026-12-10): the lifecycle in the tool, the health line, the findability trial (12 of 12) and the conversion are in; this repo's citations are addresses (65, every one resolving) and its design rules have ids: `DS1` to `DS36` by part, the motion vocabulary `MO1` to `MO15`, the interaction laws `IX1` to `IX6`. What R40 has left is in the kit's record (`docs/runs/2026-12-10-r40-ids.md` ▸ "Still left"). This repo's design doc is an index and seven parts (`docs/restructure/2026-12-10-design-split/`), its rules with ids (`docs/restructure/2026-12-10-design-ids/`).
