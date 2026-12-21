# RM81 wave 3a: recovery record

Wave 3's first wave: positions, not rulings (`PROTOCOL.md` ▸ "Positions (wave 3)"). Sent 2026-12-21 about 09:10 UTC on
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

All eleven files landed 2026-12-21 (the last at about 10:30 UTC). `validate.py` reports 0 faults on every file.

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

Read on another model (`verdict-verifier`, Fable), each report in `verify/<file>.md`. Ten of eleven files are read.

| file | report | result, in a line |
|---|---|---|
| d-gray-man-w3 | in | 12 rows: 4 hold, 4 with a note, 3 refuted (image numbers counted as pages; a flag against a correct stored value; ep 98's share is p.2 only), 1 not settled. The fact my call 8 waits on holds: ch 143 is a part in ep 98 |
| naruto-shippuden-w3-a | in | 18 asks: 9 hold, 9 with a note, none refuted. Asks 4 and 17 land only with their neighbors (eps 161, 300); ep 55's stored 314 whole contradicts ask 1 |
| naruto-shippuden-w3-b | in | 22 rows: 6 hold, 11 with a note, 3 refuted (`side_source` on two anchored rows would blank their position on screen; ep 372's END stays 632), 2 not settled |
| kingdom-w3 | in | 14 rows: 3 hold, 8 with a note, 1 refuted (two annotations of one kind on ep 48), 1 not settled (ep 47's ch 81, a watch), 1 not read |
| tokyo-ghoul-re-w3 | in | 4 rows: 2 hold, 1 with a note, 1 refuted as delivered (ep 20's continue point would fall to 144) |
| detective-conan-w3 | in | 9 rows: 1 holds, 7 with a note, 1 refuted (the Magic Kaito annotation's kind and words) |
| hajime-no-ippo-the-fighting-w3 | in | 8 rows: 5 with a note, 2 refuted (the facts under the question on ep 127; a flag), 1 not settled |
| ajin-demi-human-w3 | in (its verifier wrote the report, then was stopped by the account's limit before its reply; the session has read its head only) | all three changes hold, none refuted; ep 19's two rows are marked out of order while its START and END rest on them, which does not land as written |
| magic-knight-rayearth-w3 | in (the same) | the three anchors and both continue-point findings hold; refuted under ep 20: ch 15 opens about six pages earlier than the verdict says, so ep 20 does not hold it whole |
| fist-of-the-north-star-w3 | in (it finished after the stop, at about 10:50 UTC) | 9 rows: 1 holds, 5 with a note, 2 refuted (ep 87: ch 111 is a part there, its pp.3-8 are ep 88's; ep 140: the END is 189, not 190), 1 not settled (ep 86, as the verdict has it). Ep 144: every page claim holds; END 195 reverses my call 7's expected 196 and rests on the same out-of-order test ep 140 fails, so the two come to me as one question (its note 1) |
| tokyo-mew-mew-w3 | OWED | its verifier was stopped by the limit mid-read; no report |

**The stop, 2026-12-21 about 10:35 UTC.** The account's Fable limit was reached (resets 2026-12-25 02:00 Pacific). Two
verifiers were stopped by it. What is owed: the report on Tokyo Mew Mew (Fist of the North Star's verifier finished on its own after the stop); the session's full
read of the Ajin and Rayearth reports (their heads are read); then the recap with its baseline tables. A stopped verifier's fetched pages
are in the session's scratch folder (`rm81w3/verify/<name>/`), which a reboot may clear: a fresh verifier is briefed
as the others were (the briefs are in this session's record; their shape: PROTOCOL.md, RULES.md, batch 26's source
rules, the two contexts made again by `context.ts <dir> 3` and `context-w3.ts <dir> 3a`, what the mechanical scan
found, the claims to test most damaging first, the shared clock folder, a budget of about 90 calls, the report in the
reply). The verifier runs on whichever model fits the role (R23 as amended 2026-12-21, my ruling of that evening): Opus may read Tokyo Mew Mew's verdict.

## Traps this wave paid for

- **A position is not a unit: most faults were in how a change sits beside its neighbors.** Four verifier reports
  found the page facts largely sound and the landing wrong: a moved END that turns the neighbor's stored START into a
  wrong continue point (Naruto Shippuden 160 with 161), new rows that collide with the next episode's stored rows
  (301 with 300), an annotation retired without the list's words made to close its chapter (Tokyo Ghoul:re 20). Wave
  3b's asks are runs of neighboring episodes, and the landing check walks each proposed change over the stored rows.
- **A verifier may not write a report file**, so its reply carries the report; the brief says so, and the session
  saves it (the reply's text cut at each report's heading, by a script, never retyped).
- **Image numbers are not page numbers** (D.Gray-man: a two-page spread shifted every page after it by one). Batch
  26's protocol says so; three verdicts still counted images. The brief repeats it in a line.
- **Absence of a line from a subtitle track is not absence of the page** (Kingdom 47, ch 81's last two pages; half of
  one is wordless panels). A share that rests on it is a watch, not a change.
- **The list reader drops a chapter number's fraction** (`lib/coverage.ts#spanReadings` reads "22.5" as ch 22,
  whole; Ajin). Rows carry the fraction, so a position with rows is read right; a position with only a sentence is
  not. A rule question (`/add-rule`), with RM106.
- **`side_source` on an anchored row blanks its position on screen** (`src/data/catalog/assemble.ts` treats the kind
  as off-source) and no gate refuses the write. A rule question (`/add-rule`), with RM106.
- **Caption tracks exist where the worklist says "none known"** (a mirror of kitsunekko, matched on the AniList id:
  all 500 episodes of Naruto Shippuden, every Fist of the North Star episode). None is calibrated against a viewing
  of mine, which its register record asks before it is leaned on: every position that rests on one is medium.
- **Register records owed**: `scans-hot.planeptune.us` (Kingdom and Hajime no Ippo page images; no record, so not
  read); ConanWiki (its robots file bars this kind of reader outright; its record says only "a challenge").
- **Requests went out under a client name carrying this project's name** (two verifiers said so themselves: the
  name is the repo's own fetch tooling's, `mangamapper-research/1.0`; and one verifier did not call the wiki's API
  because the repo's request helper sends my contact address). Which name and what contact the repo's tools send to
  an outside site is mine to rule; until then a brief says: a plain client name that names no project and no person.
- **Usage against the estimate**: research 3.64M tokens for eight agents (estimate about 3.6M); verifiers about 330k
  each. Eleven files in ten verifier tasks is about 3.3M, so a wave of this size is about 7M, not 5.5M.
