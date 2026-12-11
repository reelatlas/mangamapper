# RM56: names in every language

The sandbox batch behind RM56's "Names in every language" (`docs/PLAN.md` RM56; my words there). Lo-fi, on the real
catalog: one interactive page, two switches, the search ranked as I ruled in every take.

- **Page:** https://claude.ai/artifact/1jZUfbSVKg8dVzQbiSwRUP (`index.html`, built by `build.py` from `template.html`,
  `catalog.json`, `romaji.json` and the product's syntax palette in `src/index.css`). A state links by its hash:
  `#row=two&lead=typed&q=shingeki`.
- **Medium and axes:** ux; row (A one name, the other only when it matched; B a quiet second line; C Japanese in a
  column) by lead (1 English always, no toggle; 2 a title-language setting; 3 the name you typed). 9 takes.
- **Registers:** A1 standard (today's row), B and C with 2 the settings the anime sites use, A3 the bold one (no
  setting; the row speaks the language you typed).
- **My starting recommendation, the session's:** A with 3; a setting (2) waits for sign-in.

## Research sheet (light: ours, logic, a few pulls of products)

- **Ours:** the catalog has the English display title (`title`, `title_english`) and the native title
  (`title_native`) as fields; romaji only inside `search_text`, lowercase and joined with every other name, so its
  boundaries are lost (read 2026-12-10, `scripts/ingest/lib/resolve.ts` `searchTextFor`). The build needs a romaji
  column, read from AniList's `title.romaji` at ingest (a data change: RM58's review, or RM56's build).
- **Logic:** the row leads with what the reader recognizes; a reader who types a romaji name recognizes that name, so
  lead 3 shows it back; a reader who types English is not shown romaji they did not ask for (A keeps the list quiet).
- **Products, from memory, not opened this round:** AniList offers a title-language setting (romaji, English, native);
  MyAnimeList leads with romaji and lists English as an alternative; streaming catalogs show their own English title and
  search other names. These are leads, marked unchecked, not findings.
- **Could not reach:** AniList's API refused the read for the romaji (HTTP 403, 2026-12-10, from a Python script; the
  page before it: the catalog's own Supabase read, which answered). Per S57 no second route was tried; romaji for 99
  titles was typed by hand into `romaji.json`, marked as such on the page. Getting in: the project's own ingest client
  (`scripts/ingest/lib`), on my go.

## Checks

- `node --check` on both scripts; `artifact-smoke.js` with `probe.js` (scratch): `d` lists D-Frag!, D.Gray-man,
  Dagashi Kashi, DAN DA DAN before A Certain Magical Index; `shingeki` under lead 3 leads Shingeki no Kyojin; `kny`
  finds Demon Slayer through the hidden names; PROBE ok.
- Headless Chrome at 1280 and 390, the page's one scheme (the product's dark palette): A1 on shingeki, B1 on d,
  C2 on 日本語, A3 on shingeki at 390. Fixed after the first shots: a second name equal to the first but for case
  (BLEACH, DEATH NOTE) is not repeated; a Latin name in the column keeps the mono font.
- Published file's SHA-256 equals the built file's (c8168548…).
- Not judged here: the look, the feel of typing, the phone; those are mine.

## Versions

| version | date | what changed | my words | ruled out | shot | open |
|---|---|---|---|---|---|---|
| v1 | 2026-12-10 | nine takes, row A/B/C by lead 1/2/3, on the real catalog | "we stick with 1 english only and any subtitles that also match we surface"; B, "a more subtle subtext line under the title"; the native title in its own script, then the romaji | leads 2 and 3 (a lead that swaps order), rows A and C | none kept | the published page |
