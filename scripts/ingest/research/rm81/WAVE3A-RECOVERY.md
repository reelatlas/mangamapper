# RM81 wave 3a: recovery record

Wave 3's first wave: positions, not rulings (`PROTOCOL.md` ▸ "Positions (wave 3)"). Sent 2026-12-21 about 09:35 UTC on
my word of that morning ("ready to do the research pass"). Eight research agents (Opus, `research-agent`); each file
that carries a change is then read by `verdict-verifier` on another model, in halves as the verdicts land. Nothing is
written to the data before my rulings.

Contexts, made again every session (they hold the stored state of the day and are never committed):
`npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/context.ts <dir> 3` (each series' whole state) and
`npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/context-w3.ts <dir> 3a` (the asks). The check:
`python3 -I scripts/ingest/research/rm81/validate.py <dir> scripts/ingest/research/rm81/out/*-w3*.json`.

## Sent

| task | output file(s) in `out/` | positions | questions |
|---|---|---|---|
| naruto-shippuden-w3-a | `naruto-shippuden-w3-a.json` (asks 1 to 18, eps 72 to 302) | 18 | of 51 |
| naruto-shippuden-w3-b | `naruto-shippuden-w3-b.json` (asks 19 to 34, eps 323 to 478) | 16 | of 51 |
| fist-of-the-north-star-w3 | `fist-of-the-north-star-w3.json` | 8 | 10 |
| d-gray-man-w3 | `d-gray-man-w3.json` | 6 | 9 |
| tokyo-mew-mew-w3 | `tokyo-mew-mew-w3.json` | 10 | 14 |
| conan-ippo-w3 | `detective-conan-w3.json`, `hajime-no-ippo-the-fighting-w3.json` | 5 and 3 | 9 and 6 |
| ajin-rayearth-w3 | `ajin-demi-human-w3.json`, `magic-knight-rayearth-w3.json` | 3 and 3 | 3 and 3 |
| kingdom-tgre-w3 | `kingdom-w3.json`, `tokyo-ghoul-re-w3.json` | 7 and 3 | 10 and 16 |
| **total** | eleven files | **82** | **131** |

## Landed

Read from disk, never from memory: `ls scripts/ingest/research/rm81/out/ | grep w3` against the table above. A file
missing after the agents have ended is sent again, its task pointed at its predecessor's scratch folder.

All eleven files landed 2026-12-21 (the last at about 11:00 UTC). `validate.py` reports 0 faults on every file.

| file | positions | keep | change | not settled | research tokens, tool calls, minutes |
|---|---|---|---|---|---|
| `naruto-shippuden-w3-a.json` (eps 72 to 302) | 18 | 2 | 16 | 0 | 550k, 153, 47 |
| `naruto-shippuden-w3-b.json` (eps 323 to 478) | 16 | 1 | 15 | 0 | 575k, 139, 37 |
| `fist-of-the-north-star-w3.json` | 8 | 3 | 4 | 1 | 493k, 134, 59 |
| `d-gray-man-w3.json` | 6 | 1 | 5 | 0 | 325k, 93, 19 |
| `tokyo-mew-mew-w3.json` | 10 | 0 | 10 | 0 | 420k, 129, 83 |
| `detective-conan-w3.json`, `hajime-no-ippo-the-fighting-w3.json` | 5 and 3 | 0 | 8 | 0 | 390k, 139, 53 (one agent) |
| `ajin-demi-human-w3.json`, `magic-knight-rayearth-w3.json` | 3 and 3 | 0 | 6 | 0 | 386k, 124, 57 (one agent) |
| `kingdom-w3.json`, `tokyo-ghoul-re-w3.json` | 7 and 3 | 1 | 9 | 0 | 504k, 123, 40 (one agent) |
| **total** | **82** | **8** | **73** | **1** | **3.64M, 1,034 calls** |

The contradiction scan (`check-w3.ts`, each changed position read against itself) faulted four positions, each a fault
of the list's words or marks, none of a fact, and each fixed at curation:

- naruto-shippuden-w3-b ask 28 (ep 415): the new list's words for ch 666 read to the walk as the chapter NOT adapted,
  while its row says a part.
- hajime-no-ippo-the-fighting-w3 ask 2 (ep 103): the list holds three moved scenes (418, 419, 503), which RULES.md
  line 2 keeps out of it, and ch 504's row reads as in order beyond the END.
- fist-of-the-north-star-w3 ask 7 (ep 140): END 190 while the last in-order story row given is ch 189.
- ajin-demi-human-w3 asks 1 and 3: not the verdict's fault: the list reader drops a chapter number's fraction
  (`lib/coverage.ts#spanReadings` reads "22.5" as ch 22), see the traps.

## Checks

(filled as the verifiers report: `verify/<file>.md`)

## Traps this wave paid for

(filled at the landing)
