// RM99, call 97 (Sean, 2026-12-19, "for 3 sure your recommendation is good"; docs/FINDINGS.md ▸ Eleventh pass): Ouran
// High School Host Club episode 26 FILLER, with no position and no chapter rows. The research:
// docs/restructure/2026-12-19-rm99/verdicts/ouran-high-school-host-club.json (F1: the episode adapts no chapter; its plot
// is the anime-only Éclair engagement, the airport chase, Kyoya's takeover and the closing ball; the stored 34-36 are
// the Kasanoda chapters episodes 22 and 23 adapt; F2: the hand-set 37 traces to two content-farm pages and a misread
// MangaUpdates line), read again in verify/ouran-high-school-host-club.md. The plan this follows: the run's PLAN.md ▸
// "Call 97's apply (Ouran 26)".
// What this map does NOT do (the second read's findings): episode 23's position and 22's split (finding 2: a follow-up);
// the loose_parallel the verdict proposed (finding 3: the chapter is wrong); episode 20's anchor (finding 5); the
// divergence note on 25 and 26 stays as stored, as I ruled (step 4). The series is loose (A40): it keeps no stored
// reading point until its episodes are mapped (my rule of 2026-12-19); the hand-set 37 goes with the position.
import type { PositionMapEntry } from '../../lib/anchor-research-write';

export const S = 'ouran-high-school-host-club';
const V = 'docs/restructure/2026-12-19-rm99/verdicts/ouran-high-school-host-club.json';
const CALL = 'RM99 call 97 (2026-12-19)';

export const TYPES: Readonly<Record<number, 'filler'>> = { 26: 'filler' };

export const POSITIONS: PositionMapEntry[] = [
  { kind: 'delete_position', series: S, episode: 26, sentence: '34-36 + anime-original finale (parallels vol-6 chs 25-26)', start: '34', end: '36', why: `${CALL}: filler, no chapter adapted (A1, A6); 34-36 are episodes 22 and 23's; the hand-set reading point of 37 on this row goes with it`, source: V },
];

/** the chapter rows the same apply empties: held to what was read (34, 35, 36 whole, manual, no sources) */
export const EMPTY = [{ series_id: S, episode: 26, why: `${CALL}: the rows put the Kasanoda chapters on the wrong episode; episode 26 adapts none`, ruling: 'scripts/ingest/research/rm99/rulings-ouran.ts POSITIONS[0]' }];
