// Batch 26 wave 6 (RM89): blood-blockade-battlefront's first season, split onto its own episodes. Built to a DRY RUN on
// 2026-12-17 and put to me as its before and after (docs/FINDINGS.md, Tenth pass); the apply waits for my ruling on it.
// What stood since batch 11 (2026-08-23): the season's whole list on the filler finale (ep 12: "S1 out of order: 1
// (+2-3 elem.), 4, 5, 6, 8, 11, 9, 12, 13, 14; 11-12 anime-original", START 1, END 14, a curated continue of 14), which
// A1 forbids, and no position on the ten canon episodes. The research: out/blood-blockade-battlefront-ep10-11.md (the
// note) and verify/w6-scan-4.md (its second read, with the table of episodes 1 to 9). The season shapes of
// w1-common.ts: a first position's values are TYPED here and rest on those two files; my read of the dry run against
// them is the check.
// - eps 2 to 9: one chapter each, the episode carrying its chapter's title, matched in two lineages (ja-WP and Bandai
//   Channel for the episodes; en-WP's chapter list and the fan wiki's title field for the chapters). Titles only: the
//   fan wiki's chapter summaries are empty for chapters 3 to 13.
// - ep 1: chapter 1 by events in two lineages (the fan wiki, Bandai Channel's synopsis); chapter 2 by the fan wiki's
//   summaries (one lineage) and batch 11's own "+2-3 elem."; chapter 3 is placed by no source read and is left out.
// - ep 10: chapter 14, its printed closing title read on the scan (Weeb Central's "Chapter 17"), both ends and six
//   pages between them beats of the episode; fan scan only for the extent. An episode's only chapter is a bare number
//   (my call 45).
// - ep 7 jumps back (chapter 9 after ep 6's 11): the season adapts the stories out of order, so it carries `rearranged`.
// - ep 11 takes no position (anime-original by the licensor, ja-WP, en-WP and the fan wiki); ep 12's goes (A1).
// - chapters 3, 7 and 10 are in no episode of the season by what was read. What the coverage healer then derives as the
//   season's continue is read in its own dry run before this applies.
// NOT in this map: any type change (eps 1 to 10 stay canon with their `divergence` annotation, the White and Black
// thread woven through each); season 2's episodes 13 to 21, which hold no position either.
import type { PositionMapEntry } from '../../lib/anchor-research-write';

const S = 'blood-blockade-battlefront';
const NOTE = 'out/blood-blockade-battlefront-ep10-11.md';
const READ = 'verify/w6-scan-4.md';
const title = (n: number, jp: string) => `the episode carries chapter ${n}'s title (${jp}), matched in two lineages (ja-WP and Bandai Channel; en-WP's chapter list and the fan wiki's title field); titles only`;
const first = (episode: number, sentence: string, start: string, end: string, why: string): PositionMapEntry => ({ kind: 'first_position', series: S, episode, sentence, start, end, why, source: `${NOTE}, ${READ}`, confidence: 'medium' });

export const W6_BBB_RULINGS: PositionMapEntry[] = [
  { kind: 'annotation_new', series: S, episode: 7, annotation: 'rearranged', chapters: '9', note: 'batch 26 wave 6 (2026-12-17): season 1 adapts the stories out of order; ep 6 is ch 11 and ep 7 returns to ch 9 (titles matched in two lineages)', why: 'ep 7 (ch 9) falls below ep 6 (ch 11): the back-jump is the season\'s own order (A41)', source: READ },
  first(1, '1-2', '1', '2', 'ch 1 by events in two lineages (the fan wiki; Bandai Channel #01); ch 2 by the fan wiki\'s summaries, one lineage, and batch 11\'s "+2-3 elem."; ch 3 placed by no source read'),
  first(2, '4', '4', '4', title(4, '幻のゴーストワゴンを追え!!')),
  first(3, '5', '5', '5', title(5, '世界と世界のゲーム')),
  first(4, '6', '6', '6', title(6, 'BLOOD LINE FEVER')),
  first(5, '8', '8', '8', title(8, '震撃の血槌')),
  first(6, '11', '11', '11', title(11, "Don't forget to Don't forget me")),
  first(7, '9', '9', '9', title(9, '拳客のエデン')),
  first(8, '12', '12', '12', title(12, 'Zの一番長い日 前編')),
  first(9, '13', '13', '13', title(13, 'Zの一番長い日 後編')),
  first(10, '14', '14', '14', 'ch 14 (LUNGE! LAUNCH!! LUNCH!!!) by its printed closing title on the scan and its events against the licensor\'s and the fan wiki\'s ep 10; both ends and six pages between read; fan scan only for the extent'),
  { kind: 'delete_position', series: S, episode: 12, sentence: 'S1 out of order: 1 (+2-3 elem.), 4, 5, 6, 8, 11, 9, 12, 13, 14; 11-12 anime-original', start: '1', end: '14', why: 'ep 12 is filler (anime-original finale): A1 forbids its position; the season\'s list now stands on its own episodes', source: NOTE },
];
