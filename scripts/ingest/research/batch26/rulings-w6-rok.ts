// Batch 26 wave 6 (RM89), the fan-scan trial: ranking-of-kings' five open lists (episodes 11, 18, 19, 20, 23), settled
// at medium on a scan site's pages after one sweep of first story pages and the named pages it left, each read twice
// (verify/w6-scan-3.md for 23, w6-scan-6.md for 11 and 18, w6-scan-7.md for 19 and 20) and revised, the chapters newly
// called whole paged through. Built to a DRY RUN on 2026-12-17 and put to me with four forks (docs/FINDINGS.md, Tenth
// pass, call 65); the apply waits for my ruling. The curated map (P10), in rulings-w5.ts's shape: the values are never
// typed here: apply-w6-rok.ts reads `old` from the verdict and `new` from the list's sentence_after or the repair's new.
// Every chapter side rests on a fan scan alone (Weeb Central's copy of the English digital edition): medium at most.
// The forks, each as the verdict's `for_sean` words it, the map holding the recommended side:
//   11: END 68 (held by A47 on a four-page share of 69) or 69.        18: START 111 (five pages and a strip of 111) or 112.
//   19: END 127 (A8: the last mainline chapter; 129 and 130 are moved scenes) or 130.
//   20: END 139 (two reviews and the episode's title) or 136 (the licensor read literally) or 140.
// NOT in this map: the stored `rearranged` annotation on episodes 18 and 19 ("110-117 + ~131-138"), which these lists
// refute: its correction (19 alone: "114, 129-130"; 18 leaves it) is a follow-up of its own, after this applies;
// every flags_for_sean line; episodes 12 to 17, 21 and 22, which hold no position.
import type { Ruling } from './rulings-w1';

const RK = 'ranking-of-kings.json', S = 'ranking-of-kings';
const sentence = (episode: number, why: string): Ruling => ({ series: S, episode, field: 'chapters_adapted', file: RK, list: episode, kind: 'sentence', confidence: 'medium', why });
const repair = (episode: number, field: 'start_chapter' | 'end_chapter', why: string): Ruling => ({ series: S, episode, field, file: RK, list: episode, kind: 'repair', confidence: 'medium', why });

export const W6_ROK_RULINGS: Ruling[] = [
  sentence(11, `the "~" comes off 63-68: 64 and 65 paged through, the shares of 63, 66, 67 and 68 worded by the pages read, and four pages of 69 (the ride with the king's guard and Desha's order) that three episode sources give ep 11. END stays 68 (A47). Read twice (verify/w6-scan-6.md)`),
  sentence(18, `the stored ~106-117 began five chapters early and ended three short: 105 to 110 are ep 17's, ep 18 opens on Bebin at Bosse's cell (111 p.9's last row), takes 112, 113 and 116 to 118 whole (paged through), 115 from p.5, and Hilling's party to 120 p.11; nothing of 114 is placed in it. Read twice (verify/w6-scan-6.md)`),
  repair(18, 'start_chapter', `forced by ep 18's ask: its first chapter is 111 (the share is pp.10-14 and p.9's last row: over five pages, and the licensor opens the episode on it); the fork, START 112, is mine`),
  repair(18, 'end_chapter', `forced by ep 18's ask: END 120 by A8 (Hilling's party through 120 p.9 or later, Lost in Anime's ep 18); any share of 121 is at most two pages (A47)`),
  sentence(19, `the stored list ran 118-130 with "131-134 grafted": 118 to 120 are ep 18's, ep 19 opens where Kage swallows Ouken (121 p.2) and runs to the Four Kings' arrival (127); three memories are cut into the fight (114 pp.9-13, 129 p.14, 130 p.12, each matched to a page or an episode still), and nothing of 131 to 134 is placed in it. Read twice (verify/w6-scan-7.md)`),
  repair(19, 'start_chapter', `forced by ep 19's ask: its first mainline chapter is 121; 114's five pages are a flashback scrap (A10) and 120's last three pages a scrap`),
  repair(19, 'end_chapter', `forced by ep 19's ask: A8 puts END on the last mainline chapter in running order, 127 (the licensor and Anime News Network); 129 and 130 are moved scenes. The fork, END 130, is mine`),
  sentence(20, `the stored ~131-143 began late and ran four chapters long: ep 20 opens on the river (128 pp.7-14, 129 to p.11), then the courtyard fight, 135 to 138 paged through and 139 whole (the beating and the sealing); 141 to 143 are ep 21's; 131 to 133 and 140 are placed by nothing read. Read twice (verify/w6-scan-7.md)`),
  repair(20, 'start_chapter', `forced by ep 20's ask: the river scene (128 pp.7-14, eight pages) opens the episode`),
  repair(20, 'end_chapter', `forced by ep 20's ask: two reviews and the episode's title place the beating and the sealing (139) in it; 141 to 143 are ep 21's by the sweep. The forks, END 136 and END 140, are mine`),
  sentence(23, `the "~" comes off: 150 to 155 paged through and whole; ep 23 opens on Daida's marriage announcement, the last pages of 149 (its start inside the chapter is not shown). Read twice (verify/w6-scan-3.md)`),
  repair(23, 'start_chapter', `forced by ep 23's ask: the episode opens inside 149 (the announcement, p.21 of 22, at the latest; the share is unsized, so the scrap exception is not shown); ep 22 holds no stored position`),
];

/** the five lists whose rows come from the verdict's reading */
export const W6_ROK_RULED_LISTS = W6_ROK_RULINGS.filter((r) => r.kind === 'sentence');
