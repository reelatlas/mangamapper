// A10 and A47 BY RULING (2026-12-20, RM101's first case): an episode's START and END are worked out from its chapter
// rows (lib/episode-edges.ts), and an edge that stands where the rows would move it is recorded HERE, with its reason,
// so the census (start_off_rows, end_off_rows) reads the difference as ruled, never stale (P5). The one ground today is
// evidence, not size: a share that only one source credits is a row of the list and not yet a first showing two sources
// agree on (my ruling of 2026-09-03, R3 before A47: "a tail's existence needs two sources before its size is a
// question"). What the code does today: a hold only keeps its edge off the census's queue (lib/census-checks.ts
// #edgesOffRows, while the stored edge equals the hold's value) and off the edge repair's moves. An entry whose stored
// edge is no longer its value is NOT listed (P24 asks it): no census class or ruling-orphan map reads these entries
// (lib/ruling-orphans.ts#ROW_KEYED_MAPS holds none), so that listing is not built; until it is, re-rule or retire an
// entry by hand when its edge moves.
import { type RulingEntry } from './types';

export type EdgeHold = { episode: number; edge: 'start' | 'end'; value: number; rows_say: number };

const DAI = 'dragon-quest-the-adventure-of-dai';
const W14 = 'my ruling of 2026-09-03 (batch 20 wave 14, R3 before A47): only the fandom\'s straddle mark credits the share; coco13 and Toei stop at the stored END, so the END holds there and the share stays in the list as single-source';
const CITE = ['scripts/ingest/research/batch20/WAVE14-RECOVERY.md', 'scripts/ingest/lib/rulings/applied/batch-20-waves-9-16.ts'];
const RETIRES = 'RM81 reads Dai again (a September ruling): a second source for the share moves the END to it, none retires the share from the list';

export const ENTRIES: RulingEntry<EdgeHold>[] = [
  { seriesId: DAI, ruleId: 'R3', value: { episode: 70, edge: 'end', value: 249, rows_say: 250 }, reason: `ep 70, ch 250's tail: ${W14}`, ruledBy: 'Sean', ruledOn: '2026-09-03', cite: CITE, retiresWhen: RETIRES },
  { seriesId: DAI, ruleId: 'R3', value: { episode: 80, edge: 'end', value: 280, rows_say: 281 }, reason: `ep 80, ch 281's opening: ${W14}`, ruledBy: 'Sean', ruledOn: '2026-09-03', cite: CITE, retiresWhen: RETIRES },
  { seriesId: DAI, ruleId: 'R3', value: { episode: 87, edge: 'end', value: 303, rows_say: 304 }, reason: `ep 87, ch 304's share: ${W14}`, ruledBy: 'Sean', ruledOn: '2026-09-03', cite: CITE, retiresWhen: RETIRES },
];

const HOLDS = new Map(ENTRIES.map((e) => [`${e.seriesId}#${e.value.episode}#${e.value.edge}`, e.value]));
/** the ruled hold on one edge of a position, if any */
export const edgeHold = (seriesId: string, episode: number, edge: 'start' | 'end'): EdgeHold | undefined => HOLDS.get(`${seriesId}#${episode}#${edge}`);
