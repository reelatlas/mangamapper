# RM56: the rail while searching

My note (2026-12-10, late): with a ranked search the A–Z rail and the big letter disagree with the list ("when I have L
as my first letter and keep typing it out, it stays with the L words at the top even though the order is incorrect
and the right index letter order is incorrect too"); "does it make sense that when we type a letter, that the rail
adjust around that, maybe the letter L has a gap then below it is the normal alphabetic order? ... dont want to hide
stuff if we dont have to"; "can we see a quick lo fi artifact of the options".

- **Page:** https://claude.ai/artifact/At2NaiAGFs2gSVG9S9btaS (`index.html`, built by `build.py` from `template.html`,
  the names batch's `catalog.json`, the list batch's `status.json` and the product's palette). A state links by its
  hash: `#rail=sections&labels=on&q=land`.
- **Axis:** the rail during a search, three options: 1 the list in sections, each A to Z ("a word starts with" and
  "anywhere" merged into one "contains"), the rail each section's letters with a gap; 2 the typed letter on top, a
  gap, then A to Z (my idea); 3 the rail as the sections' names. A second switch: quiet section labels in the list.
- **The session's recommendation:** 1 with labels.

## Checks

- `node --check`; `artifact-smoke.js` through the three options on "land" (option 1's rail: L · D O T V · H) and "l"
  (three sections: 2, 166, 71), PROBE ok; headless Chrome at 1280 and 390; the published file's SHA-256 equals the
  built file's.

## Versions

| version | date | what changed | my words | ruled out | shot | open |
|---|---|---|---|---|---|---|
| v1 | 2026-12-10 | three rail options and section labels on the real catalog | "its okay if the rail bar adjusts to the order of however the titles are listed it makes it kind of weird and unique" | all three: the ranked list kept, the rail in the list's order | none kept | the published page |
