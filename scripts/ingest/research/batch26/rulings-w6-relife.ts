// Batch 26 wave 6 (RM89): relife 14, the first list settled from a subtitle track (my ruling of 2026-12-17 that a timed
// track may be a source, call 71). The episode side: my own viewing of the opening and the close, then Crunchyroll's
// English track as ripped (subf2m.co) for episodes 14 and 15, read whole by two models; the chapter side: pages on a
// fan scan. Read twice (verify/w6-scan-12.md before the tracks, verify/w6-scan-13.md after). Built to a DRY RUN on
// 2026-12-17 and put to me (docs/FINDINGS.md, Tenth pass, call 75); the apply waits for my ruling. The curated map
// (P10): the values are never typed here: apply-w6-relife.ts reads `old` from the verdict and `new` from the list's
// sentence_after or the repair's new. Medium: a retail track and my viewing on one side, one fan scan on the other.
// Episode 15's two entries are forced by 14's END (139 beside a START of 129 would be a false back-jump) and land in
// the same plan. The annotation is the fact that 14 shows 112, 113 and 124 out of order and 140 before 139.
// NOT in this map: episode 13's END 108 against reports 109-110 (a neighbor question, flagged); episode 15's END 156
// (as stored, unchecked); the scenes no page places (Oga's brother, 16:02-19:58; Yoake's line at 00:48).
import type { PositionMapEntry } from '../../lib/anchor-research-write';
import type { Ruling, RuledField } from './rulings-w1';

const RL = 'relife.json', S = 'relife';
const repair = (episode: number, field: RuledField, why: string): Ruling => ({ series: S, episode, field, file: RL, list: 14, kind: 'repair', confidence: 'medium', why });

export const W6_RELIFE_RULINGS: (Ruling | PositionMapEntry)[] = [
  { kind: 'annotation_new', series: S, episode: 14, annotation: 'rearranged', chapters: '112-113, 124, 140', note: 'batch 26 wave 6 (2026-12-17): the episode opens on scenes of 112 and 113 (her selection, her first school days), plays 124\'s test results before 116\'s question to Yoake, and shows 140\'s costumes before 139\'s closing scene (Crunchyroll\'s track by the minute; verify/w6-scan-13.md)', why: 'the sentence names 112, 113 and 124 out of running order and 140 before 139: the reorder is the episode\'s own (A8, A41)', source: 'verify/w6-scan-13.md' },
  { series: S, episode: 14, field: 'chapters_adapted', file: RL, list: 14, kind: 'sentence', confidence: 'medium', why: `the stored "109-111, 116-128 (112-115 omitted/condensed)" called thirteen chapters whole and carried a clause the coverage walk reads as "never adapted": the track places a scene or the main event of 111, 116-118, 124-126, 128 and 130, opens on scenes of 112 and 113, and closes on 140's costumes and 139's last scene; nothing of 109, 110, 119-123, 127 or 129 is in it. Read twice (verify/w6-scan-12.md, w6-scan-13.md)` },
  repair(14, 'start_chapter', `forced by ep 14's ask: 109 and 110 are in neither the track nor the pages read, and 111's share is its last four slices, a lead that does not set START (A10); the run begins on 116`),
  repair(14, 'end_chapter', `forced by ep 14's ask: the episode's last scene is 139's close, and ep 15's track opens on the festival day with no beat of 129-138, so 139 is the last chapter in running order (A8), not a scene pulled forward`),
  repair(15, 'chapters_adapted', `forced by ep 14's END: ep 15's track holds no beat of 129-142; it opens inside 143 at the festival morning. 144-156 as stored, 156 unchecked`),
  repair(15, 'start_chapter', `forced by ep 14's END: ep 15 opens on 143's festival-day half, about ten story slices, over A10's line; left at 129 it would sit below ep 14's END 139 (A41)`),
];
export const W6_RELIFE_RULED_LISTS = (W6_RELIFE_RULINGS.filter((r) => !('annotation' in r) && (r as Ruling).kind === 'sentence')) as Ruling[];
