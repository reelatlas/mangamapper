# RM103 (a): the applied, closed scripts of research/ to history/ (P34)

Written 2026-12-20, before any file moved. A script moves when the evidence shows it applied and closed: an applied
record under `scripts/ingest/lib/rulings/applied/` that cites it, or a `docs/changelog.md` section that says it was
applied, and its batch or wave closed. It stays when a later wave reuses it, a live file imports it, a roster or an
npm script names it, or its batch is not closed. When in doubt it stays.

Names in `history/` follow the batch 21 and 22 moves: flat, the folder as a prefix (`rm81-apply-naruto.ts`,
`batch24-apply-w1.ts`). A cite in a record that is not rewritten (the changelog, a run's dated files) still resolves:
git's record of the rename, which `lib/rulings/worklist.ts#movedTo` reads first.

## Counts

| folder | moved | stays (scripts) | stays (records, not scripts) |
|---|---|---|---|
| rm81 | 26 | 3 | 5 .md, 1 .json, 2 .py, `dry/`, `out/`, `verify/` |
| rm101 | 3 | 0 | `dry/` |
| rm99 | 6 | 1 | none |
| batch23 | 1 | 4 | 3 .md, `out/`, `verify/` |
| batch24 | 3 | 4 | 3 .md, `out/`, `verify/` |
| batch26 | 0 | 31 | 11 .md, 4 .py, `dry/`, `out/`, `verify/`, `run-sheet/`, the eleven `readings-*` folders |
| **all** | **39** | **43** | |

## Moved

| file | to | the evidence |
|---|---|---|
| rm81/apply-attack-on-titan.ts | history/rm81-apply-attack-on-titan.ts | wave 1 applied and closed, §12.198; its rulings in `applied/rm81-w1.ts` (header cites `research/rm81/rulings-<series>.ts`) |
| rm81/apply-demon-slayer-kimetsu-no-yaiba.ts | history/rm81-apply-demon-slayer-kimetsu-no-yaiba.ts | the same, §12.198, `applied/rm81-w1.ts` |
| rm81/apply-hunter-x-hunter-2011.ts | history/rm81-apply-hunter-x-hunter-2011.ts | the same; also cited by `lib/rulings/retired-annotations.ts` |
| rm81/apply-jujutsu-kaisen.ts | history/rm81-apply-jujutsu-kaisen.ts | the same; also cited by `lib/rulings/retired-annotations.ts` |
| rm81/apply-one-punch-man.ts | history/rm81-apply-one-punch-man.ts | the same, §12.198, `applied/rm81-w1.ts` |
| rm81/apply-the-promised-neverland.ts | history/rm81-apply-the-promised-neverland.ts | the same, §12.198, `applied/rm81-w1.ts` |
| rm81/apply-tokyo-ghoul.ts | history/rm81-apply-tokyo-ghoul.ts | the same, §12.198, `applied/rm81-w1.ts` |
| rm81/rulings-attack-on-titan.ts | history/rm81-rulings-attack-on-titan.ts | wave 1's package map, only its apply imports it; §12.198, `applied/rm81-w1.ts` |
| rm81/rulings-demon-slayer-kimetsu-no-yaiba.ts | history/rm81-rulings-demon-slayer-kimetsu-no-yaiba.ts | the same |
| rm81/rulings-hunter-x-hunter-2011.ts | history/rm81-rulings-hunter-x-hunter-2011.ts | the same. Its `EP136_NOTE` holds the retired reason RM103 (g) corrects in the database in wave 3; the file is the record of what was written, so it moves and RM103 (g) points at its new path |
| rm81/rulings-jujutsu-kaisen.ts | history/rm81-rulings-jujutsu-kaisen.ts | the same |
| rm81/rulings-one-punch-man.ts | history/rm81-rulings-one-punch-man.ts | the same |
| rm81/rulings-the-promised-neverland.ts | history/rm81-rulings-the-promised-neverland.ts | the same |
| rm81/rulings-tokyo-ghoul.ts | history/rm81-rulings-tokyo-ghoul.ts | the same |
| rm81/apply-w2-demon-slayer-kimetsu-no-yaiba.ts | history/rm81-apply-w2-demon-slayer-kimetsu-no-yaiba.ts | wave 2 applied and closed, §12.202; `applied/rm81-w2.ts` (header cites `research/rm81/rulings-w2-<series>.ts`) |
| rm81/apply-w2-hunter-x-hunter-2011.ts | history/rm81-apply-w2-hunter-x-hunter-2011.ts | the same |
| rm81/apply-w2-jujutsu-kaisen.ts | history/rm81-apply-w2-jujutsu-kaisen.ts | the same |
| rm81/apply-w2-my-hero-academia.ts | history/rm81-apply-w2-my-hero-academia.ts | the same |
| rm81/apply-w2-naruto.ts | history/rm81-apply-w2-naruto.ts | the same; also cited by `lib/rulings/retired-annotations.ts` |
| rm81/rulings-w2-demon-slayer-kimetsu-no-yaiba.ts | history/rm81-rulings-w2-demon-slayer-kimetsu-no-yaiba.ts | wave 2's package map, only its apply imports it; §12.202 |
| rm81/rulings-w2-hunter-x-hunter-2011.ts | history/rm81-rulings-w2-hunter-x-hunter-2011.ts | the same |
| rm81/rulings-w2-jujutsu-kaisen.ts | history/rm81-rulings-w2-jujutsu-kaisen.ts | the same |
| rm81/rulings-w2-my-hero-academia.ts | history/rm81-rulings-w2-my-hero-academia.ts | the same; also cited by `lib/rulings/retired-annotations.ts` |
| rm81/rulings-w2-naruto.ts | history/rm81-rulings-w2-naruto.ts | the same |
| rm81/apply-w2-demon-slayer-glimpses.ts | history/rm81-apply-w2-demon-slayer-glimpses.ts | the three glimpses applied, §12.204; `applied/rm81-w2-glimpses.ts` |
| rm81/rulings-w2-demon-slayer-glimpses.ts | history/rm81-rulings-w2-demon-slayer-glimpses.ts | the same; `applied/rm81-w2-glimpses.ts` cites it by path |
| rm101/apply-edges.ts | history/rm101-apply-edges.ts | RM101's first case applied, §12.199 (package `1ca6fb91be6d`; a second dry run plans 0); one package of one day, its note fixed to 2026-12-20. No applied record: the edges are a rule's repair across 68 series, derived from each position's rows, not a ruling of a series, so §12.199 and `research/rm101/dry/apply-edges-2026-12-20.txt` are the record (the holds it left: `lib/rulings/edge-holds.ts`) |
| rm101/apply-continues.ts | history/rm101-apply-continues.ts | the nine releases applied, §12.200 (plan `f6d50f1ed2c6`, `continue_offwalk_curated` 17 to 8); extracted to `applied/rm101.ts` (2026-12-20, after the move) |
| rm101/rulings-continues.ts | history/rm101-rulings-continues.ts | the same; only its apply imports it; its nine releases extracted to `applied/rm101.ts` |
| rm99/apply-soul-eater-not.ts | history/rm99-apply-soul-eater-not.ts | applied at `7ce5babcaa02`, §12.194; extracted to `applied/rm99.ts` (2026-12-20, after the move) |
| rm99/apply-my-dress-up-darling.ts | history/rm99-apply-my-dress-up-darling.ts | applied at `8ea819b33bd1`, §12.194; extracted to `applied/rm99.ts` (2026-12-20, after the move) |
| rm99/apply-ouran.ts | history/rm99-apply-ouran.ts | applied at `6034ee0297d4`, §12.194; extracted to `applied/rm99.ts` (2026-12-20, after the move) |
| rm99/rulings-soul-eater-not.ts | history/rm99-rulings-soul-eater-not.ts | the same package; only its apply imports it; extracted to `applied/rm99.ts` (2026-12-20, after the move) |
| rm99/rulings-my-dress-up-darling.ts | history/rm99-rulings-my-dress-up-darling.ts | the same; extracted to `applied/rm99.ts` (2026-12-20, after the move) |
| rm99/rulings-ouran.ts | history/rm99-rulings-ouran.ts | the same; `applied/batch-10.ts` cites it as what overtook batch 10's entries; extracted to `applied/rm99.ts` (2026-12-20, after the move) |
| batch23/apply-w1.ts | history/batch23-apply-w1.ts | applied, §12.160; `applied/batch-23.ts` cites it and says it "moves to history under P34 when the batch closes". Closed: batch 23 ran one wave, planned no other (`PROTOCOL.md`), and batches 25 and 26 have opened since |
| batch24/apply-w1.ts | history/batch24-apply-w1.ts | applied, §12.155; `applied/batch-24.ts` cites it with the same words. Closed as batch 23 is: its two waves and the interim applied, no wave after |
| batch24/apply-w2.ts | history/batch24-apply-w2.ts | applied, §12.157; `applied/batch-24.ts` (WAVE 2) |
| batch24/apply-rok-interim.ts | history/batch24-apply-rok-interim.ts | applied, §12.158; `applied/batch-24.ts` cites it (the A14 interim, retired by batch 23 wave 1) |

## Stays

| file | the evidence |
|---|---|
| rm81/w2-package.ts | the runner of every wave 2 package; wave 3 reuses it (RM103 (a), RM81) |
| rm81/stored.ts | prints a series' positions as stored; wave 3 reuses it (RM103 (a)) |
| rm81/context.ts | makes the research agents' contexts; wave 3 reuses it (RM103 (a)) |
| rm81/PROTOCOL.md, CURATION.md, CURATION-W2.md, WAVE1-RECOVERY.md, WAVE2-RECOVERY.md, annotations-twice.json, validate.py, save-report.py, dry/, out/, verify/ | research records and helpers in place, not apply scripts; the protocol is wave 3's (RM103 (h)) |
| rm101/dry/ | the runs' record |
| rm99/apply-volume-tables.ts | an EVENT script, run on any new or changed entry of `lib/rulings/volume-tables.ts` (its header; `docs/architecture.md` ▸ `volume_boundaries`): a tool, not a one-shot |
| batch23/baseline.ts, context.ts, scan.ts, validate.ts | the batch's research tooling, copied per batch (§12.121: "tooling copied"), not apply scripts |
| batch23/*.md, out/, verify/ | research records |
| batch24/baseline.ts, context.ts, scan.ts, validate.ts | the same as batch 23's |
| batch24/*.md, out/, verify/ | research records |
| batch26/w1-common.ts | a live test imports it (`lib/anchor-research-write.test.ts`: `unruledLines`) |
| batch26/rulings-w1.ts | `w1-common.ts` imports it, so the live test does |
| batch26/readings-w1.ts | the readings exporter every wave of the batch reran (`--map main|saint-seiya|w2|w5|w6|…`) |
| batch26/apply-w1.ts, apply-w1-followups.ts, apply-w1-saint-seiya.ts, apply-w2.ts, apply-w5.ts, apply-w5-continues.ts, apply-w6.ts, apply-w6-arms.ts, apply-w6-bbb.ts, apply-w6-continues.ts, apply-w6-kingdom.ts, apply-w6-relife.ts, apply-w6-rok.ts, apply-w6-rok-followups.ts, apply-w6-wording.ts | each applied (§12.171 to §12.181), but the batch is not closed: it is RM89's first pass, which `docs/STATE.md` holds in work, and no applied record extracts its reasoning (`P34`: "with their reasoning extracted first"). Each also imports `w1-common.ts` or `rulings-w1.ts`, which stay |
| batch26/rulings-w1-followups.ts, rulings-w1-saint-seiya.ts, rulings-w2.ts, rulings-w5.ts, rulings-w5-continues.ts, rulings-w6.ts, rulings-w6-arms.ts, rulings-w6-bbb.ts, rulings-w6-continues.ts, rulings-w6-kingdom.ts, rulings-w6-relife.ts, rulings-w6-rok.ts, rulings-w6-rok-followups.ts | the same: the batch is not closed; `readings-w1.ts` imports most of them; `lib/rulings/curated-continues.ts` and `lib/rulings/retired-annotations.ts` cite them as live evidence |
| batch26/*.md, *.py, dry/, out/, verify/, run-sheet/, readings-*/ | research records; `lib/read-from/homes.ts` names the protocol and the surveys, and a live test runs `wcget.py` |
