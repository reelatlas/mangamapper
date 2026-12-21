// RM81 wave 2, Hunter x Hunter (2011), the three held positions (CURATION-W2.md ▸ Hunter x Hunter (held), read again
// under RM101's edges, its section "Read again under RM101"). The research: out/hunter-x-hunter-2011-held.json; the
// second read: verify/held-three.md (all three hold). What lands:
// - ep 82: the verdict held the END at 193 under A47's five pages; A47 was ruled again on 2026-12-20 (an END at any
//   size), so END 194 STAYS and what lands is the list, page by page, at the manual tier. No partial annotation: the
//   row holds the part and its pages.
// - ep 96: END 225 -> 227 (both written lineages and the captions), the list with 227's share.
// - ep 111: the verdict moved START to 263 under A10's five pages (one page of 262); A10 was ruled again the same day
//   (a first showing at any size), and the second read finds the page first adapted here, so START 262 STAYS; the list
//   lands with 262's one page named. The pre-credits replay of ep 110's close is not a row.
// Not landed: the verdict's "walk" continues (the healer derives them, C2); its flags (eps 97, 112) are wave 3's.
import type { W2List, W2Package } from '../research/rm81/w2-package';
import { makeRows, position, readVerdict, sourcesOf } from '../research/rm81/w2-package';

export const S = 'hunter-x-hunter-2011';
const V = readVerdict('scripts/ingest/research/rm81/out/hunter-x-hunter-2011-held.json');
const rows = makeRows(S, V.path);
const CALL = 'RM81 wave 2 (my rulings of 2026-12-20; the edges by RM101)';

const EP82 = '192 (p.8-15), 193, 194 (p.1, 4-5, 8-9)';
const EP96 = '224, 225, 226, 227 (p.1-10)';
const EP111 = "262 (p.19: the chapter's closing narration), 263, 264 (p.3-19), 265 (p.1-15)";

const list = (episode: number, sentence: string, ask: number): W2List => ({ episode, sentence, rows: rows(episode, sentence), sources: sourcesOf(V, { asks: [ask] }) });

export const PACKAGE: W2Package = {
  series: S, name: 'hunter-x-hunter-2011', verdict: V.path,
  note: 'RM81 wave 2 (2026-12-20): the list page by page from Hunterpedia\'s episode field, the pages and the caption track (out/hunter-x-hunter-2011-held.json); START and END read from its rows (A10, A47 as ruled 2026-12-20)',
  changes: [
    ...position(S, 82, `${CALL}, held ask 1: ep 82 adapts 192 from p.8, 193 and five story pages of 194 (p.1, 4-5, 8-9; pp.2-3 are the title spread), first shown here; an END is read at any size, so 194 stands`, { sentence: ['192-194', EP82] }),
    ...position(S, 96, `${CALL}, held ask 2: ep 96 ends on ch 227 (Hunterpedia's field 224, 225, 226, 227 pg.1-10; programming-cafe 224-227; the captions close on ch 227's Jupiter kill)`, { end: ['225', '227'], sentence: ['224-225', EP96] }),
    ...position(S, 111, `${CALL}, held ask 3: ep 111's share of ch 262 is its last page, an 18-second narration first adapted here (the second read); a START is read at any size, so 262 stands`, { sentence: ['262-265', EP111] }),
  ],
  lists: [list(82, EP82, 1), list(96, EP96, 2), list(111, EP111, 3)],
};
