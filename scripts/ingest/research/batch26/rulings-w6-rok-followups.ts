// Batch 26 wave 6, ranking-of-kings' follow-ups (RM89): the stored notes the lists applied on 2026-12-17 (my call 65,
// rulings-w6-rok.ts) left behind, as rulings-w1-followups.ts did for wave 1, through the same lib path
// (lib/research-corrections.ts). Put to me inside call 65 ("follow-ups after it") and agreed with it.
// - The `rearranged` annotation batch 15 set on episodes 18 and 19 reads "110-117 + ~131-138": 110 is episode 17's,
//   131 to 138 are no part of 19, and the memories cut into 19's fight are 114 pp.9-13, 129 p.14 and 130 p.12
//   (verify/w6-scan-7.md, E19-2). On 19 its chapters become those. On 18 the kind no longer stands: its chapters run in
//   the manga's order (verify/w6-scan-6.md, episode 18, point 8), so it is retired there (A45).
// - Episode 23's `divergence` annotation names chapters "150-155"; the episode now opens inside 149.
import type { MapItem } from '../../lib/research-corrections';

export const FOLLOWUPS_RULED = '2026-12-17';
/** the clause every appended note opens with */
export const B26 = 'batch 26 wave 6 follow-up (2026-12-17, Sean ruled, call 65)';
const ROK = 'out/ranking-of-kings.json', S = 'ranking-of-kings';

export const FOLLOWUPS: MapItem[] = [
  { item: 'rok #1', kind: 'annotation', restsOn: ['chapters_adapted'], series: S, episode: 19, annotation: 'rearranged', untrue: '110-117 + ~131-138', chapters: '114, 129-130', words: `${B26}: 110-117 + ~131-138 → 114, 129-130: three memories are cut into ep 19's fight (114 pp.9-13, 129 p.14, 130 p.12); 110 is ep 17's and nothing of 131 to 138 is placed in ep 19`, source: `${ROK} lists[19].finding; verify/w6-scan-7.md E19-2`, why: 'the pages and two episode stills place 114 pp.9-13 and 130 p.12 in ep 19; ch 139, paged through, is ep 20\'s; the stored numbers named neither' },
  { item: 'rok #2', kind: 'retire', series: S, episode: 18, annotation: 'rearranged', source: `${ROK} lists[18].finding; verify/w6-scan-6.md episode 18, point 8`, why: 'ep 18 adapts 111 to 120 in the manga\'s order (the fight, Despa\'s fall, then Hilling\'s party, as the chapters run); the memories batch 15 placed here are ep 19\'s, so nothing in ep 18 is rearranged' },
  { item: 'rok #3', kind: 'annotation', restsOn: ['start_chapter'], series: S, episode: 23, annotation: 'divergence', untrue: '150-155', chapters: '149-155', words: `${B26}: 150-155 → 149-155: ep 23 opens on the last pages of ch 149 (Daida's marriage announcement)`, source: `${ROK} lists[23].finding; verify/w6-scan-3.md`, why: 'START 150 → 149 was applied with the list (call 65); the annotation named the old range' },
];
