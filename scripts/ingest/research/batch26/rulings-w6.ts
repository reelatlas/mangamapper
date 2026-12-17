// Batch 26 wave 6 (RM89), the fan-scan trial: five lists settled at medium on a scan site's pages, each read twice
// (verify/w6-scan-1.md, -2.md, -3.md, -5.md) and revised. Built to a DRY RUN on 2026-12-17 and put to me as its before
// and after (docs/FINDINGS.md, Tenth pass); the apply waits for my ruling on that dry run. The curated map (P10), in
// rulings-w5.ts's shape: every change is one entry, with the verdict file it comes from and its reason. The values are
// never typed here: apply-w6.ts reads `old` from the verdict and `new` from the list's sentence_after, and
// readings-w1.ts --map w6 reads the five lists' readings from the same files. None of the five moves a START or an END.
// Every chapter side here rests on a fan scan alone (PROTOCOL.md, "A fan scan may be a source"): each is medium at most
// and flagged "fan scan only" in its verdict, and its second check is on my run sheet (BY-HAND.md).
// NOT in this map: ranking-of-kings (its lists are still being read), kingdom 16 and relife 14 (could_not_settle: only
// the episode settles them), project-arms 2, 42, 48 (my run sheet), blood-blockade-battlefront's season 1 (first
// positions, a map of its own); every flags_for_sean line; every stored note the new sentences contradict.
import type { Ruling } from './rulings-w1';

const BT = 'btooom.json', FB = 'fist-of-the-blue-sky-regenesis.json', HL = 'heavens-lost-property.json', OR = 'orange.json', WN = 'we-never-learn-bokuben.json';

export const W6_RULINGS: Ruling[] = [
  // ---- the five lists: the sentence replaced by sentence_after; the position's rows then come from the reading
  { series: 'btooom', episode: 12, field: 'chapters_adapted', file: BT, list: 12, kind: 'sentence', confidence: 'medium', why: `the two "~" page guesses are replaced by pages read: ch 47's share is its p.31-46 (the cut to the tower through its last page), ch 48's begins at p.21 (the lock-on; p.20, the approach, is ep 11's last beat), and ch 49's ends at p.43: its last three pages are a flashback of Taira's son that the fan wiki's difference line and our stored abridged note say the anime left out. Ch 50 stays as stored. Fan scan only (a rip of Yen Press's English digital vol 8); read twice (verify/w6-scan-2.md)` },
  { series: 'fist-of-the-blue-sky-regenesis', episode: 9, field: 'chapters_adapted', file: FB, list: 9, kind: 'sentence', confidence: 'medium', why: `the "≈" comes off: ch 254 (Coamix's digital index, the count N35 rules) is 慈悲深き幼心 by its title page, and the grave scene the licensor gives ep 9 runs from its p.10 to its last page, p.22; pp.1-9 (the ship and the port) are placed by no episode source read. The manga's telling of the magatama differs from the anime's words. Fan scan only (Souten Scans, numbered five above the index); read twice (verify/w6-scan-5.md)` },
  { series: 'heavens-lost-property', episode: 12, field: 'chapters_adapted', file: HL, list: 12, kind: 'sentence', confidence: 'medium', why: `the stored guesses are replaced by pages read: ch 15 gives one page (its first story page, the mask washed off), ch 20 "Date" was paged through and runs scene for scene in en-WP's order for ep 12, and nothing of ch 13 is on the pages read. END stays 14 by A8: the episode closes on ch 14's last pages, and ch 20 is a block relocated from vol 5. Fan scan only (Hidoi~! Translators); read twice (verify/w6-scan-2.md)` },
  { series: 'orange', episode: 13, field: 'chapters_adapted', file: OR, list: 13, kind: 'sentence', confidence: 'medium', why: `ch 21 read through is "most", not whole from its letter page: the episode's share runs from the February letter page through the friends' cheer; the locker greeting before it and Suwa's after-scene are placed by no episode source. Ch 22 stays as stored. Fan scan only; read twice (verify/w6-scan-1.md)` },
  { series: 'we-never-learn-bokuben', episode: 15, field: 'chapters_adapted', file: WN, list: 15, kind: 'sentence', confidence: 'medium', why: `"heavy skipping" is dropped as unproved: ch 54 and ch 56 were each paged through and every scene an episode source names is there, in order, nothing shown cut. START 44 stays (A40, a loose series). Fan scan only (a rip of Viz's vol 7); read twice (verify/w6-scan-1.md, w6-scan-3.md)` },
];

/** the four lists whose rows come from the verdict's reading. we-never-learn-bokuben 15 is not among them: its new
 * sentence "54, 56" is a plain list (two bare numbers), so no packet holds it and it waits for no reading (found at the
 * apply, 2026-12-17: readings-w1.ts refused "0 packet files hold the list"); a plain list's rows are the conversion's
 * (convert-episode-chapters.ts, an event script, RM78), not a reading's */
export const W6_RULED_LISTS = W6_RULINGS.filter((r) => r.kind === 'sentence' && r.series !== 'we-never-learn-bokuben');
