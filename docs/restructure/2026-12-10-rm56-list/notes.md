# RM56 round 2: the list, readable

My note on the live build (2026-12-10, late): something is not working, and the list is hard to read. It
should look really cool and also scroll really nicely. Is there another way to surface the native titles, or
is subtext the best? Ideas of my own: the mark on the right of the title pointing left, or a symbol that tails
from the status into the head of the title, and a line under the search with the count.

- **Page:** https://claude.ai/artifact/9oFNdBsraNtuv6n1RTjcLy (`index.html`, built by `build.py` from `template.html`,
  the names batch's `catalog.json`, this folder's `status.json` and the product's syntax palette). A take links by
  its hash: `#take=terminal&focus=181`.
- **Medium and axes:** ux; four switches (the focus mark: 6; the status: 4; the native title: 4; the line under the
  search: 3) and two dials (the fade: bright rows each side of the focus; the letter spacing the focus adds), with five
  takes that set them all (today, recommended, quiet, terminal, cursor).
- **The fact behind the status switch:** 333 of the 341 public series are finished, 5 upcoming, 3 airing (read
  2026-12-10), so a status on every row is mostly the same word.
- **The session's starting recommendation:** the tail, the news only, the native title under the focused title only,
  a count, the fade at 4, the spacing at 0.5.

## Checks

- `node --check` on both scripts; `artifact-smoke.js` with a probe through the five takes and the search ("yon"
  under all names: six series; under English: Yona of the Dawn and Frieren), PROBE ok.
- Headless Chrome at 1280 (the five takes, focused mid-list) and 390 (recommended).
- The published file's SHA-256 equals the built file's.
- Not here: the field's engine (its glide, its decode, its card); the list steps row to row. The look and the feel
  of scrolling are mine.

## Versions

| version | date | what changed | my words | ruled out | shot | open |
|---|---|---|---|---|---|---|
| v1 | 2026-12-10 | four switches, two dials, five takes on the real catalog | color alone; native and romaji under the focused title only; show all statuses, but a little more faded or transparent; the count below the search is good | the marks (`<`, the tail, inverse, the cursor), the news-only and dot statuses, the status bar | none kept | the published page |
