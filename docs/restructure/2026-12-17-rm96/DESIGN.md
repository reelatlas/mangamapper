# RM96: where a researched fact was read from, and one record a site

Status: pieces 1 to 4 live since 2026-12-17; the back-fill applied 2026-12-17, about 23:25 UTC (my yes to call 86; plan `1bc951aba107`, 12,925 sources on 3,753 lists; §12.185); piece 5 (the prose homes point at the register) is the tidy of 2026-12-17. What stood before any of it: `LIST.md` beside this file.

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
| 1 | The five words, the table, the one writer (with the rows, and alone for a back-fill), the reading contract's optional field | LIVE 2026-12-17 (`9cfb3f1e`; migrations and deploy 10:54 UTC; §12.182) |
| 2 | The register of sites and its generated doc; the fetch tool reads its hosts from it | LIVE 2026-12-17 (`c108d8e0`; deploy 11:04 UTC; §12.182) |
| 3 | A verdict's sources to read-from rows (one lib function for the exporter and the back-fill); the back-fill's dry run to me | LIVE 2026-12-17 (`caf179ea`; migration 12:34, deploy 12:35 UTC; §12.183). The back-fill was applied the same night on my yes to call 86: plan `1bc951aba107` (since `6394ac94`: 147 more site records, every row with its site), read back; §12.185 |
| 4 | The checks: the writer's gate switched on; the census's lists | LIVE 2026-12-17 (`7c1759d4`; R32); the writer's gate ON since `48c9efc9` (deploy 12:44 UTC) |
| 5 | The prose homes point at the register and lose what it replaces (a tidy) | last |

Each builder works in its own worktree and is read blind before its merge; every stored change reaches me as a dry run first.

## Decided at the blind reads (2026-12-17)

- **"The same source" is one page.** A verdict may cite one page many times; a position holds it once. A source with no page (a viewing, a track, stills) is one row a distinct wording.
- **A replaced list's sources go with it.** A list rewritten without sources removes the old list's sources in the same call, and the dry run shows the count.
- **A source's chapter and writer are its rows'.** A source tied to a chapter not on the list, or written by another writer than the rows', is refused, and the census holds it (`read_from_off_list`).
- **A register record never reads more open than its file.** Where files disagree the latest dated reading wins; where the question is mine, the record says so and stays closed (calls 83 and 84).
- **A home is a path and a mark, never a line number.**
- **The reading contract's field is `sources`;** a row's older `read_from` keeps its name.
- **`tells` may be not said.** A source's `tells` is set only where the lineage, the page's address, the site's record or the entry's own words make it certain; a wrong word is worse than none (the reads found 11,678 defaults, then 36, 10 and 1 wrong).
- **A position's sources are the sources its stored rows were read from.** The back-fill declines a position whose rows are of an older list than its sentence.
- **The series-level option is not taken.** Attaching a research file's whole pile of citations to every episode of its series would reach 465 more positions with 46,783 rows and claim each list rests on pages about other episodes. Mine to reopen.
- **"Read by a plain script" needs a file that says so.** A verifier's "fetched" names no client: it is a note on a `not surveyed` record, not a standing.
