# RM96: where a researched fact was read from, and one record a site

Status: in build since 2026-12-17 (wave 1 out: two builders). What stood before any of it: `LIST.md` beside this file.

## My calls (2026-12-17; `docs/FINDINGS.md` ▸ Tenth pass, calls 76 to 81; my words: "Yes to all")

| call | what I ruled |
|---|---|
| 76 | Five words join the eight of "Read from": `licensor`, `episode_writeup`, `subtitle_track`, `my_viewing`, `stills`. An archive's copy is not a kind: it is a yes or no beside the kind |
| 77 | A fact's sources are rows of their own, since one fact can rest on two kinds |
| 78 | One register of sites, in code: what each serves, its standing and the day it was read, how it is read, the cap on confidence, its join key; closed doors kept with a day to look again |
| 79 | What exists is filled from it, by a dry run first: the register gives each past citation its kind |
| 80 | Checks: a researched fact with no source is listed by the census; a citation of a site with no record is listed |
| 81 | The words with two meanings (`wiki`, `manual`) are a later pass of their own |

And on how it is run: "as much as we can run in parallel … let's make sure we balance the quality to efficiency ratio … if you come up with good strategies as we're going through and need to pause and retweak stuff, let's always be open to that".

## The session's decisions inside those calls, each by a principle, mine to overrule

- **The rows hang from a position, not from a chapter row.** I was told "under each chapter row". The research names its sources a list (an episode's whole list), rarely a chapter, and a position's chapter rows are replaced whole on every rewrite, so a link to a row's id would not survive. A row of the new table is one source of one position's list, with a chapter set where the research ties it to one. (One fact, one home; `replace_episode_chapters` is the one writer.)
- **A third column says what the source tells:** `mapping` (it states the episode-to-chapter link itself, as a wiki or a chart does), `chapters` (what the pages hold, as a scan does), `episode` (what the episode shows, as a recap, a track or my viewing does). Batch 26's lists rest on one of each kind of evidence, and the two sides carry different caps.
- **The names say "read from", not "source".** RM80 row 6 keeps "source" for the work an anime adapts; the label question is "Read from". The table is `episode_chapters_read_from`; the register is `scripts/ingest/lib/read-from/` and `docs/read-from.md`.
- **`episode_chapters.source_kind` stays the derivation writers' one word.** Researched rows carry their kinds in the new rows only (no second copy of one fact).
- **Call 80's failure is a gate at the writer plus a census queue,** not a census violation from day one: the back-fill cannot trace every old row to a file (5,669 researched rows name no verdict file), and a violation that can never reach 0 teaches nothing. The research writer refuses a list with no source once the exporter can supply one; the census lists the old backlog until it is worked off.

## Pieces

| piece | what | state |
|---|---|---|
| 1 | The five words, the table, the one writer (with the rows, and alone for a back-fill), the reading contract's optional field | builder out, 2026-12-17 |
| 2 | The register of sites and its generated doc; the fetch tool reads its hosts from it | builder out, 2026-12-17 |
| 3 | A verdict's sources to read-from rows (one lib function for the exporter and the back-fill); the back-fill's dry run to me | after 1 and 2 |
| 4 | The checks: the writer's gate switched on; the census's two lists | after 1 and 2 |
| 5 | The prose homes point at the register and lose what it replaces (a tidy) | last |

Each builder works in its own worktree and is read blind before its merge; every stored change reaches me as a dry run first.
