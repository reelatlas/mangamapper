// Batch 26 wave 6, the continues (RM89): two hand-set continue points on project-arms that the lists applied on
// 2026-12-17 (rulings-w6-arms.ts, my calls 68 to 70) left behind, to a dry run I read first; applied 2026-12-17 on my call 74, plan 5e4b6fdc6373 (docs/changelog.md §12.180).
// continue_offwalk_curated listed both after that apply's heal (7 -> 9). In rulings-w5-continues.ts's shape (P10):
// each is a RELEASE: the value put to me is the walk's own today, so the row stops being curated and the coverage
// healer derives it from here on (C5, C7). Neither note carries a page fact the walk cannot see.
import type { ContinueRuling } from '../../lib/continues';

export const W6_CONTINUES_RULED = '2026-12-17';
/** the clause every reason opens with */
export const CALL74 = 'put to me 2026-12-17 (call 74)';

export const W6_CONTINUES: ContinueRuling[] = [
  { action: 'release', series_id: 'project-arms', episode: 44, was: 191, ruled: 190, why: `${CALL74}: the sentence now holds "186-189, 190 (p.1-4: …)" and ep 48 holds 190's last page: chapter 190 is still open after ep 44, so the book opens at 190 (C1), not 191` },
  { action: 'release', series_id: 'project-arms', episode: 47, was: 178, ruled: 177, why: `${CALL74}: the sentence now holds "167-176, 177 (p.1-10: …)" and ep 48 opens on 177's p.11: chapter 177 is still open after ep 47, so the book opens at 177 (C1), not 178` },
];
