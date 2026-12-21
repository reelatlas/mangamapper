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

(filled as the files land)

## Checks

(filled as the verifiers report: `verify/<file>.md`)

## Traps this wave paid for

(filled at the landing)
