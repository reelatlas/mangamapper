# scripts/ingest/history — the cited record, never run

These are one-shot apply/migration scripts whose rulings were EXTRACTED to
`scripts/ingest/lib/rulings/applied/*` (restructure T2.1/T2.5, 2026-08-26)
and whose effects live in the database. They stay because
`docs/rulings.md` and the changelog cite them by name.

**Never run one.** Several would REVERT later rulings if re-run
(apply-research-batch.ts recreates the fist-of-the-blue-sky 23–26 span
demoted on 2026-08-25; apply-research-aot-s4p2.ts sets AoT ep 87 start back
to 123; dr-stone row 95 vs the order-only ruling). Rule P34. The
`unpaged-selects` scanner and the rosters skip this directory; the system
census asserts nothing here is on a roster.

Every file here has a row, and the row says where its rulings live: a file
under `lib/rulings/` (written `lib/rulings/applied/<name>.ts`) or a changelog
section (`§12.N`). A script that holds no rulings of its own (an audit, a
restore, a healer, a tool) says so with the fixed phrase `no rulings:`
followed by what it is. The system census's `history records` check holds
every file to one of these, or to a file under `lib/rulings/` that names it,
and fails on a row whose pointer resolves to nothing (P34, 2026-12-20). It
proves the pointer, not that the record holds every ruling the script made.

| file | class (T0 triage) |
|---|---|
| apply-continue-points.ts | history |
| apply-rearranged-anchors-2.ts | history |
| apply-rearranged-anchors-3.ts | history |
| apply-rearranged-anchors.ts | history |
| apply-research-aot-finale.ts | history |
| apply-research-aot-s4p2.ts | history |
| apply-research-batch-10.ts | history |
| apply-research-batch-11.ts | history |
| apply-research-batch-12.ts | history |
| apply-research-batch-13.ts | history |
| apply-research-batch-14.ts | history |
| apply-research-batch-15.ts | history |
| apply-research-batch-16.ts | history |
| apply-research-batch-17.ts | history |
| apply-research-batch-3.ts | history |
| apply-research-batch-4.ts | history |
| apply-research-batch-5.ts | history |
| apply-research-batch-6.ts | history |
| apply-research-batch-7.ts | history |
| apply-research-batch-8.ts | history |
| apply-research-batch-9.ts | history |
| apply-research-batch.ts | history |
| apply-rulings-20260824.ts | history |
| apply-rulings-20260825-mashle.ts | history |
| apply-rulings-20260825b.ts | history |
| apply-start-chapters.ts | history |
| assisted-prep.ts | history |
| canon-tier-2.ts | history |
| canon-tier.ts | history |
| cleanup.ts | history |
| fix-mismatch.ts | history |
| merge.ts | history |
| pilot.ts | dead — no rulings: the three-show pilot ingest (AFL → match → AniList → resolve), superseded by backfill.ts (T0 triage, docs/restructure/DRIFT-LIST.md) |
| polish-ids.ts | history |
| stabilize.ts | history |
| wayback-recover2.ts | dead — no rulings: the Wayback recovery fetch (rendered snapshots, the episode count checked against AniList's), its input an out-of-repo scratch file (T0 triage, docs/restructure/DRIFT-LIST.md) |
| a47-migrate.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave1.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave2.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave3.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave4.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave5.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave6.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave7.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave8.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave9.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave10.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave11.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave12.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave13.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave14.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-wave16.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| apply-sidecar.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| rekind-recaps.ts | history — batch 20 (P34, 2026-09-04; rulings in lib/rulings/applied/batch-20-waves-*.ts) |
| rm81-apply-attack-on-titan.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-apply-demon-slayer-kimetsu-no-yaiba.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-apply-hunter-x-hunter-2011.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-apply-jujutsu-kaisen.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-apply-one-punch-man.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-apply-the-promised-neverland.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-apply-tokyo-ghoul.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-apply-w2-demon-slayer-glimpses.ts | history — RM81, the three glimpses (P34, 2026-12-20; §12.204; rulings in lib/rulings/applied/rm81-w2-glimpses.ts) |
| rm81-apply-w2-demon-slayer-kimetsu-no-yaiba.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-apply-w2-hunter-x-hunter-2011.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-apply-w2-jujutsu-kaisen.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-apply-w2-my-hero-academia.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-apply-w2-naruto.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-rulings-attack-on-titan.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-rulings-demon-slayer-kimetsu-no-yaiba.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-rulings-hunter-x-hunter-2011.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-rulings-jujutsu-kaisen.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-rulings-one-punch-man.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-rulings-the-promised-neverland.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-rulings-tokyo-ghoul.ts | history — RM81 wave 1 (P34, 2026-12-20; §12.198; rulings in lib/rulings/applied/rm81-w1.ts) |
| rm81-rulings-w2-demon-slayer-glimpses.ts | history — RM81, the three glimpses (P34, 2026-12-20; §12.204; rulings in lib/rulings/applied/rm81-w2-glimpses.ts) |
| rm81-rulings-w2-demon-slayer-kimetsu-no-yaiba.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-rulings-w2-hunter-x-hunter-2011.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-rulings-w2-jujutsu-kaisen.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-rulings-w2-my-hero-academia.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm81-rulings-w2-naruto.ts | history — RM81 wave 2 (P34, 2026-12-20; §12.202; rulings in lib/rulings/applied/rm81-w2.ts) |
| rm101-apply-continues.ts | history — RM101's nine continues (P34, 2026-12-20; §12.200; rulings in lib/rulings/applied/rm101.ts) |
| rm101-apply-edges.ts | history — RM101's edges (P34, 2026-12-20; §12.199; a rule's repair, not a series' ruling: the changelog and research/rm101/dry/ are the record) |
| rm101-rulings-continues.ts | history — RM101's nine continues (P34, 2026-12-20; §12.200; rulings in lib/rulings/applied/rm101.ts) |
| rm99-apply-my-dress-up-darling.ts | history — RM99 calls 95 to 97 (P34, 2026-12-20; §12.194; rulings in lib/rulings/applied/rm99.ts, the types and the total in their live maps) |
| rm99-apply-ouran.ts | history — RM99 calls 95 to 97 (P34, 2026-12-20; §12.194; rulings in lib/rulings/applied/rm99.ts, the types and the total in their live maps) |
| rm99-apply-soul-eater-not.ts | history — RM99 calls 95 to 97 (P34, 2026-12-20; §12.194; rulings in lib/rulings/applied/rm99.ts, the types and the total in their live maps) |
| rm99-rulings-my-dress-up-darling.ts | history — RM99 calls 95 to 97 (P34, 2026-12-20; §12.194; rulings in lib/rulings/applied/rm99.ts, the types and the total in their live maps) |
| rm99-rulings-ouran.ts | history — RM99 calls 95 to 97 (P34, 2026-12-20; §12.194; rulings in lib/rulings/applied/rm99.ts, the types and the total in their live maps) |
| rm99-rulings-soul-eater-not.ts | history — RM99 calls 95 to 97 (P34, 2026-12-20; §12.194; rulings in lib/rulings/applied/rm99.ts, the types and the total in their live maps) |
| batch23-apply-w1.ts | history — batch 23 (P34, 2026-12-20; §12.160; rulings in lib/rulings/applied/batch-23.ts) |
| batch24-apply-rok-interim.ts | history — batch 24 (P34, 2026-12-20; §12.155, §12.157, §12.158; rulings in lib/rulings/applied/batch-24.ts) |
| batch24-apply-w1.ts | history — batch 24 (P34, 2026-12-20; §12.155, §12.157, §12.158; rulings in lib/rulings/applied/batch-24.ts) |
| batch24-apply-w2.ts | history — batch 24 (P34, 2026-12-20; §12.155, §12.157, §12.158; rulings in lib/rulings/applied/batch-24.ts) |
| batch21-apply-wave1.ts | history — batch 21 wave 1, the STRONG AFL-vs-AFG type contradictions (P34, 2026-09-04; §12.110, closed §12.115; rulings in lib/rulings/applied/batch-21.ts) |
| batch21-apply-wave2.ts | history — batch 21 wave 2, behind is not a basis (P34, 2026-09-04; §12.111, closed §12.115; rulings in lib/rulings/applied/batch-21.ts) |
| batch21-apply-wave3.ts | history — batch 21 wave 3, the shippuden holes and the last STRONG type rows (P34, 2026-09-04; §12.113, closed §12.115; rulings in lib/rulings/applied/batch-21.ts) |
| batch22-apply-wave1.ts | history — batch 22 wave 1, the Boruto chain rows (P34, 2026-09-05; §12.116, closed §12.121; rulings in lib/rulings/applied/batch-22.ts) |
| batch22-apply-t26.ts | history — batch 22, the T26 sitting's research-origin label and note pass (P34, 2026-09-05; §12.117, closed §12.121; rulings in lib/rulings/applied/batch-22.ts, the sitting's pins and adoptions in their live maps) |
| batch22-apply-wave2.ts | history — batch 22 wave 2, the narrow wave (P34, 2026-09-05; §12.118, closed §12.121; rulings in lib/rulings/applied/batch-22.ts) |
| batch22-apply-wave3.ts | history — batch 22 wave 3, the hole wave (P34, 2026-09-05; §12.120, closed §12.121; rulings in lib/rulings/applied/batch-22.ts) |
| apply-tennis-anchors.ts | history — the Tennis own-series sitting's 26 anchors (P34, 2026-09-06; §12.142, moved at §12.147): no curated overlay, the three verified verdicts are the record (research/discovery/out/the-prince-of-tennis__995 / 2752 / 4053.json); the series' mint in lib/rulings/discovery.ts |
| audit-titles-RETIRED-2026-09-05.ts | retired, never run (P40, 2026-09-05; §12.125, §12.126): the staging title audit whose exclude() deleted six series; its manual exclusions in lib/rulings/title-exclusions.ts |
| heal-parity-continues.ts | history — no rulings: the C2 parity-continue healer, superseded on 2026-09-07 by heal-coverage-continues.ts (§12.159); its rule is C2, in the ledger |
| restore-anchors-2026-09-05.ts | history — no rulings: the 2026-09-05 incident's recovery step 5, a replay of the research tier from the verdict files with the overlays lib/rulings/applied/batch-17.ts, lib/rulings/applied/batch-20-waves-1-8.ts and lib/rulings/applied/batch-20-waves-9-16.ts record (§12.125) |
| restore-source-map-2026-09-05.ts | history — no rulings: the 2026-09-05 incident's recovery step 1, the 31 source_map rows restored by rule (§12.125) |
