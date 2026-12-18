// Batch 26 waves 2 to 4 (RM89): my rulings of 2026-12-16 on four settled lists ("yes to 2, 3, 4, 5", call 44 in
// docs/FINDINGS.md): ruled as proposed, to a dry run; applied 2026-12-16 on my yes to that dry run (docs/changelog.md §12.172).
// The curated map (P10), in rulings-w1.ts's shape: every ruled change is one entry, with the verdict file it comes from
// and its reason. The values are never typed here: apply-w2.ts reads `old` from the verdict and `new` from the list's
// sentence_after, and readings-w1.ts --map w2 reads the four lists' readings from the same files.
// None of the four carries a repair. NOT ruled: every other list in these files and every other file of wave 2 to 4;
// every flags_for_sean line; every stored note the new sentences contradict. reborn 29's `whole` on its only chapter,
// unsized, is my call 45 of the same day (PROTOCOL.md, "Tightened after wave 1").
import type { Ruling } from './rulings-w1';

const AJIN = 'ajin-demi-human.json', INU = 'inuyasha.json', WT = 'world-trigger.json', REB = 'reborn.json';
const mine = 'my ruling of 2026-12-16 (call 44)';

export const W2_RULINGS: Ruling[] = [
  { series: 'ajin-demi-human', episode: 13, field: 'chapters_adapted', file: AJIN, list: 13, kind: 'sentence', confidence: 'medium', why: `not a 22-24 compression: ep 13 lines up with ch 22 only at the weeding scene and with 22.5 at freeing Kō and the cliff jump, and takes ch 23's opening beat, Sato's second-wave video; medium; ${mine}` },
  { series: 'inuyasha', episode: 168, field: 'chapters_adapted', file: INU, list: 168, kind: 'sentence', confidence: 'medium', why: `ch 361 is two rows: its closing cell scene (Goryomaru, Kagura, Hakudoshi) moved forward to open the episode, and its Taichi strand in the 359-361 run; 392 and 411 are scenes and 375 a part; 362, 378 and 417 (p.5) kept as stored, unproven; medium; ${mine}` },
  { series: 'world-trigger', episode: 73, field: 'chapters_adapted', file: WT, list: 73, kind: 'sentence', confidence: 'medium', why: `the second "121" stands where 122 belongs: ep 73 has one piece of 121 (p.15-19), the part of 122 the pages show, and the page splits of 123 and 124; medium; ${mine}` },
  { series: 'reborn', episode: 29, field: 'chapters_adapted', file: REB, list: 29, kind: 'sentence', confidence: 'medium', why: `ch 41 ('Malfunction') is adapted here (Moegirl's table gives ep 29 a bare 目标41), with Hana's crush on the teenage Lambo; the stored hedge is dropped; medium; ${mine}` },
];

/** the four lists whose rows come from the verdict's reading */
export const W2_RULED_LISTS = W2_RULINGS.filter((r) => r.kind === 'sentence');
