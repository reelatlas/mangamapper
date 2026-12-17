// Batch 26 wave 6 (RM89), the fan-scan trial: project-arms' three open lists (episodes 2, 42, 48), settled at medium on
// two scans that agree on every page both read (mangakatana.com's English edition for episode 2; twbzmg.com's Traditional
// Chinese edition, Hong Kong, for all three), each read a second time on another model (verify/w6-scan-9.md for 2,
// w6-scan-10.md for 42, w6-scan-11.md for 48) and revised by one author. Built to a DRY RUN on 2026-12-17 and put to me
// with two forks (docs/FINDINGS.md, Tenth pass, call 68); the apply waits for my ruling. The curated map (P10), in
// rulings-w6-rok.ts's shape: the values are never typed here: apply-w6-arms.ts reads `old` from the verdict and `new`
// from the list's sentence_after or the repair's new. Every chapter side rests on fan scans alone: medium at most.
// The forks, each as the verdict's `for_sean` words it, the map holding the recommended side:
//   42: START 140 (the share of 139 a source places is three pages, A10) or 139 (if the episode opens at 139's p.16 or 17).
//   42: END 145 (the run's last chapter; 153's three pages are a scene pulled forward, as I ruled for kingdom 16 and
//       ranking-of-kings 19, calls 66 and 65) or 153 (A8's clause on a first-time out-of-order adaptation; then episode
//       43's START 152 is a back-jump and lands with a `rearranged` annotation, A41).
// The neighbors a list forces land in the same apply as the list (one plan): episodes 1 and 3 with 2; 43 with 42; 44 and
// 47 with 48. Episode 41's two entries are suggested by 42's list, not forced; they are here on the recommended side.
// NOT in this map: chapters 146-151 and 153's p.4-13, 190's p.5-17, 180-185 and 192's p.16-18, which no episode source
// places (each is in a row's note or the verdict's flags); episode 3's "7", which rests on a chapter title (flagged).
import type { Ruling, RuledField } from './rulings-w1';

const PA = 'project-arms.json', S = 'project-arms';
const sentence = (episode: number, why: string): Ruling => ({ series: S, episode, field: 'chapters_adapted', file: PA, list: episode, kind: 'sentence', confidence: 'medium', why });
const repair = (list: number, episode: number, field: RuledField, why: string): Ruling => ({ series: S, episode, field, file: PA, list, kind: 'repair', confidence: 'medium', why });

export const W6_ARMS_RULINGS: Ruling[] = [
  sentence(2, `the stored "3-4 (bulk = 4)" stopped two chapters short: ep 2 takes chapter 3's last five pages, 4 and 5 whole (paged through on both editions) and 6 from its p.5 to its end (the next-day talk en-WP closes the episode on); 6's p.1-4 are placed by no summary. Read twice (verify/w6-scan-9.md)`),
  repair(2, 2, 'start_chapter', `forced by ep 2's ask: its share of chapter 3 is five pages, a lead that does not set START (A10); chapter 4's first page follows straight on`),
  repair(2, 2, 'end_chapter', `forced by ep 2's ask: the episode's last chapter in running order is 6 (A8); ep 3 does not start on it (A47)`),
  repair(2, 1, 'chapters_adapted', `forced by ep 2's ask: chapter 3's p.14-18 open ep 2, so ep 1 holds 3 only through p.13 (Claw taking Katsumi hostage, en-WP's last beat of ep 1); START 1 and END 3 stand`),
  repair(2, 3, 'chapters_adapted', `forced by ep 2's ask: chapters 5 and 6 are ep 2's, so "5-7" loses them. What is left, "7", is batch 17's inference from a chapter title, unread: flagged, not earned by a page`),
  repair(2, 3, 'start_chapter', `forced by ep 2's ask: with 5 and 6 gone START is 7; left at 5 it would sit below ep 2's END 6 (A41)`),

  sentence(42, `the stored "139-154" ran nine chapters long: ep 42 is Alice's story, chapters 140 to 145 (144 and 145 paged through and whole; 140 to 143 read at both ends), opened by 139's last three pages and closed by three pages of 153 (Takeshi meets Alice), each of those two placed by a match to one en-WP line; 146 to 151 are placed by no summary and 152 to 154 are ep 43's. Read twice (verify/w6-scan-10.md)`),
  repair(42, 42, 'start_chapter', `my fork, the recommended side: the share of 139 a source places is p.20-22, three pages, a lead under A10's line, so START is 140; the other side, 139, holds if the episode opens at 139's p.16 or p.17`),
  repair(42, 42, 'end_chapter', `my fork, the recommended side: END 145, the last chapter of the episode's run; 153's three pages are a scene pulled forward and ep 43 holds the rest of 153 (the reading I ruled for kingdom 16 and ranking-of-kings 19). The other side, END 153, is A8's clause on a first-time out-of-order adaptation`),
  repair(42, 41, 'chapters_adapted', `suggested by ep 42's ask, not forced: 139's p.1-15 (the warehouse, the fistfight, Johan agreeing to join) are en-WP's ep 41 close, and with ep 42 opening at p.20 they would otherwise sit in no sentence; 128-138 as stored, not read`),
  repair(42, 41, 'end_chapter', `suggested with ep 41's sentence: fifteen pages of 139 make it ep 41's last chapter in running order (A8)`),
  repair(42, 43, 'chapters_adapted', `forced by ep 42's END: the stored words rest on "closure" after ep 42's 154. en-WP's ep 43 opens on Black's implant and the burning lab (152; 153 p.1-3), then Tillinghast's plea (153 p.14-15) and the mansion in the rain (154); 152 and 154 are read at both ends only, 155-161 as stored, not read`),
  repair(42, 43, 'start_chapter', `forced by ep 42's END: ep 43's first beat is 152's first page (A10); under END 145 it is a forward step over the unplaced 146-151`),

  sentence(48, `the stored "~178-185, 191-192 (186-190 relocated to ep 44)" named eight chapters loosely and carried a clause the coverage walk reads as "never adapted": ep 48 opens on 177's last eight pages, takes 178 and 179's p.4-15, then Green's confession (190's last page) and 191 (paged through) and 192 to its p.15 (the embrace en-WP closes on); the 20 pages read of 180-185 hold none of its beats, and 192's p.16-18 open ep 49. Read twice (verify/w6-scan-11.md)`),
  repair(48, 48, 'start_chapter', `forced by ep 48's ask: the episode opens on 177's p.11 (Dewey's last words to Huey), eight pages to the chapter's end, over A10's line; END 192 stands`),
  repair(48, 47, 'chapters_adapted', `lands with ep 48's START: 177 is split at p.10/p.11 (read on the page), so ep 47 holds it through p.10; left as "167-177" two rows would each claim 177 whole. 167-176 as stored, not read; END 177 stands`),
  repair(48, 44, 'chapters_adapted', `lands with ep 48's sentence: 190's last page is an ep 48 beat (en-WP), so ep 44 cannot hold 190 whole. Its p.1-4 (Violet after her defeat) follow the fight ep 44 ends on: an inference no summary names, flagged; p.5-17 are placed by none. START 186 and END 190 stand`),
];

/** the three lists whose rows come from the verdict's reading */
export const W6_ARMS_RULED_LISTS = W6_ARMS_RULINGS.filter((r) => r.kind === 'sentence');
