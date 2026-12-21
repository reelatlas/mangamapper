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
| pilot.ts | dead |
| polish-ids.ts | history |
| stabilize.ts | history |
| wayback-recover2.ts | dead |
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
