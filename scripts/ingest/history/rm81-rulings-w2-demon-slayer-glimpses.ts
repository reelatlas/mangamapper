// RM81, after wave 2 (my call 3 of the Twelfth pass, answered 2026-12-20, the twelfth sitting; docs/FINDINGS.md ▸
// Thirteenth pass): Demon Slayer eps 31, 32 and 45 each close on the next chapter's first two pages. Wave 2's package
// (rulings-w2-demon-slayer-kimetsu-no-yaiba.ts) kept the ENDs on them, reading "an END at any size" by its letter. The
// research had weighed each piece (out/demon-slayer-kimetsu-no-yaiba-held.json, the repairs on eps 31, 32, 45): a beat
// ten to thirty seconds before the credits, which the next episode replays before it adapts the chapter from p.3. My
// ruling: such a piece is a glimpse, noted on the row, and it never sets an END (A47), so the storyline leaves off a
// chapter back: ENDs 62 -> 61, 64 -> 63, 102 -> 101.
// What lands: the three rows marked `glimpse` with what the pages are, and the three ENDs read from those rows. The
// sentences stand as stored (the pages stay in the list); the continues are the healer's (C2: the next chapter, no
// "partially adapted" note). Not touched: the next episodes' rows on 62, 64 and 102 (ep 32's p.3-19, ep 33's
// pp. 3-18, ep 46's derived part): whether the rest of a chapter after a glimpse reads "whole" is a question of the
// rows' words, put to me with RM78 step 4.
import type { Mark, W2List, W2Package } from '../research/rm81/w2-package';
import { makeRows, position, readVerdict, sourcesOf } from '../research/rm81/w2-package';

export const S = 'demon-slayer-kimetsu-no-yaiba';
const V = readVerdict('scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba-held.json');
const rows = makeRows(S, V.path);
const CALL = 'RM81 (my call 3 of the Twelfth pass, answered 2026-12-20)';

// the sentences as stored (wave 2 wrote them); the rows alone are corrected
const EP31 = '60, 61, 62 (p.1-2)';
const EP32 = "62 (p.3-19), 63, 64 (p.1-2; the half-minute after the credits plays p.3's calls and the vow of a later page, which ep 33 adapts)";
const EP45 = '98, 99, 100, 101, 102 (p.1-2)';

const list = (episode: number, sentence: string, o: { asks?: number[]; repairs?: number[] }, marks: Record<number, Mark>): W2List => ({ episode, sentence, marks, rows: rows(episode, sentence, marks), sources: sourcesOf(V, o) });

export const PACKAGE: W2Package = {
  series: S, name: 'demon-slayer-glimpses', verdict: V.path,
  note: "RM81 (2026-12-20, my call 3 of the Twelfth pass): the episode's last two pages are a glimpse of the next chapter, which the next episode replays and adapts; the END is the chapter before (A47)",
  changes: [
    ...position(S, 31, `${CALL}: ch 62's p.1 is the title page and p.2 Enmu's scream, ten seconds before the credits; ep 32 replays it and adapts the chapter from p.3. A glimpse never sets an END (A47): the storyline leaves off in ch 61`, { end: ['62', '61'] }),
    ...position(S, 32, `${CALL}: ch 64's p.1-2 (Akaza's "Don't die yet, Kyojuro", the wounded Kyojuro) play just before the credits; ep 33 replays them and finishes the chapter from p.3. A glimpse never sets an END (A47): the storyline leaves off in ch 63`, { end: ['64', '63'] }),
    ...position(S, 45, `${CALL}: ch 102's p.1 is the title page and p.2 the boy refusing Muichiro the key, about thirty seconds before the credits; ep 46 replays the refusal and adapts the chapter. A glimpse never sets an END (A47): the storyline leaves off in ch 101`, { end: ['102', '101'] }),
  ],
  lists: [
    list(31, EP31, { asks: [2], repairs: [31] }, { 62: { glimpse: true, note: "p.1-2: the title page and Enmu's scream, ten seconds before the credits; ep 32 replays it and adapts the chapter from p.3" } }),
    list(32, EP32, { asks: [3], repairs: [32] }, { 64: { glimpse: true, note: "p.1-2: Akaza's \"Don't die yet, Kyojuro\" and the wounded Kyojuro, before the credits; ep 33 replays them and finishes the chapter from p.3. The half-minute after the credits plays p.3's calls and the vow of a later page, which ep 33 adapts" } }),
    list(45, EP45, { asks: [4], repairs: [45] }, { 102: { glimpse: true, note: 'p.1-2: the title page and the boy refusing Muichiro the key, about thirty seconds before the credits; ep 46 replays the refusal and adapts the chapter' } }),
  ],
};
