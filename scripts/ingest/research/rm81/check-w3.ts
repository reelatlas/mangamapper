// RM81 wave 3: the contradiction scan of a landed verdict (R25, P13) and its recap baseline, mechanically. For every
// position a verdict changes, the position it proposes is read against itself:
//   - its chapters list, read the way the walk reads it (lib/coverage.ts#spanReadings), against its rows: a listed
//     chapter has a story row and a story row is listed; a chapter the list says in part has a row that says a part,
//     and the reverse; a re-shown, glimpse or moved-scene row is not in the list (RULES.md lines 1 to 3);
//   - START and END against the list: the first and last chapter of the rows that are in order (RULES.md line 6);
//   - its summary's counts against its rulings.
// Then the recap baseline, one line a position: stored first, then the delta (the research-batch skill, step 4).
// Reads the verdict files alone: no database, no fetch, nothing written.
//   npx tsx scripts/ingest/research/rm81/check-w3.ts scripts/ingest/research/rm81/out/<file>-w3.json [...]
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { spanReadings } from '../../lib/coverage';

type Row = { chapter: number; extent?: string; pages_from?: number | null; pages_to?: number | null; reshown?: boolean; first_episode?: number | null; story_weight?: string | null; placement?: string | null; note?: string | null };
type Anchor = { chapter?: number | null; start_chapter?: number | null; chapters_adapted?: string | null; volume?: number | null } | null;
type Position = { episode: number; type?: string | null; anchor?: Anchor; rows?: Row[]; annotations?: { kind: string; chapters?: string | null }[] };
type Ruling = { ask: number; verdict: string; confidence?: string; value_stored: Position | string; value_after: Position | string | null; finding?: string; continue_facts?: string; for_sean?: string };

const asPosition = (v: Position | string | null): Position | null => (typeof v === 'string' ? (JSON.parse(v) as Position) : v);
/** a row that tells the episode's own story in place: in the list, and it may set an edge */
const isStory = (r: Row): boolean => !r.reshown && r.story_weight !== 'glimpse' && r.extent !== 'moved_scene';
const edgeWords = (p: Position | null): string => {
  const a = p?.anchor;
  return a && a.chapter != null ? `${a.start_chapter ?? '?'}-${a.chapter} {${a.chapters_adapted ?? ''}}` : 'no anchor';
};
const kinds = (p: Position | null): string => (p?.annotations?.length ? ` +${[...new Set(p.annotations.map((x) => x.kind))].join(',')}` : '');

let faults = 0;
for (const path of process.argv.slice(2)) {
  const name = basename(path, '.json');
  const d = JSON.parse(readFileSync(path, 'utf8')) as { series_id: string; summary?: string; rulings: Ruling[]; flags_for_sean?: string[] };
  const out: string[] = [];
  const fault = (ask: number, ep: number, words: string) => { faults++; out.push(`  FAULT ask ${ask} (ep ${ep}): ${words}`); };
  const tally: Record<string, number> = {};
  const baseline: string[] = [];
  for (const r of d.rulings) {
    tally[r.verdict] = (tally[r.verdict] ?? 0) + 1;
    const stored = asPosition(r.value_stored)!;
    const after = asPosition(r.value_after);
    const ep = stored.episode;
    if (r.verdict === 'change' && after) {
      const a = after.anchor ?? null;
      // a row of another work (a novel, a side story: no chapter of this instrument) is not the list's and sets no edge
      const rows = (after.rows ?? []).filter((x) => x.chapter != null);
      const story = rows.filter(isStory);
      if (a?.chapters_adapted) {
        const read = spanReadings(a.chapters_adapted);
        for (const [n, t] of read) {
          const own = story.filter((x) => Number(x.chapter) === n);
          if (t.touch === 'never') continue;
          if (!own.length) { fault(r.ask, ep, `ch ${n} is in the list ("${t.segment}") and has no story row`); continue; }
          const rowPart = own.every((x) => x.extent === 'partially_adapted');
          if (t.touch === 'part' && !rowPart) fault(r.ask, ep, `ch ${n}: the list says a part ("${t.segment}"), its row says ${own.map((x) => x.extent).join('/')}`);
          if (t.touch !== 'part' && rowPart) fault(r.ask, ep, `ch ${n}: its row says a part, the list reads it ${t.touch} ("${t.segment}")`);
        }
        for (const x of story) if (!read.has(Number(x.chapter)) || read.get(Number(x.chapter))!.touch === 'never') fault(r.ask, ep, `ch ${x.chapter} has a story row (${x.extent}) and the list does not hold it`);
        for (const x of rows.filter((y) => !isStory(y))) if (read.has(Number(x.chapter)) && read.get(Number(x.chapter))!.touch !== 'never' && !story.some((y) => Number(y.chapter) === Number(x.chapter))) fault(r.ask, ep, `ch ${x.chapter} is ${x.reshown ? 're-shown' : x.story_weight === 'glimpse' ? 'a glimpse' : 'a moved scene'} and the list holds it`);
      } else if (story.length) fault(r.ask, ep, 'story rows and no chapters list');
      const inOrder = story.filter((x) => x.placement !== 'out_of_order').map((x) => Number(x.chapter));
      if (a && inOrder.length) {
        const lo = Math.min(...inOrder), hi = Math.max(...inOrder);
        if (a.start_chapter != null && Number(a.start_chapter) !== lo) fault(r.ask, ep, `START ${a.start_chapter} is not the first in-order story row, ch ${lo}`);
        if (a.chapter != null && Number(a.chapter) !== hi) fault(r.ask, ep, `END ${a.chapter} is not the last in-order story row, ch ${hi}`);
      }
      for (const x of rows) if (x.reshown && x.first_episode == null) out.push(`  note  ask ${r.ask} (ep ${ep}): ch ${x.chapter} re-shown with no first episode named`);
    }
    const same = r.verdict === 'keep';
    baseline.push(`  ep ${ep} — stored: ${stored.type ?? '?'}${kinds(stored)}, ${edgeWords(stored)} → ${same ? 'same' : r.verdict === 'could_not_settle' ? `NOT SETTLED: ${(r.for_sean ?? '').slice(0, 140)}` : `${after?.type !== stored.type ? `type ${after?.type}; ` : ''}${edgeWords(after)}${kinds(after) !== kinds(stored) ? `; annotations${kinds(after) || ' none'}` : ''}`}${r.confidence ? ` [${r.confidence}]` : ''}`);
  }
  const said = d.summary ?? '';
  for (const [word, key] of [['kept', 'keep'], ['changed', 'change'], ['not settled', 'could_not_settle']] as const) {
    const m = new RegExp(`(\\d+)\\s+${word}`).exec(said);
    if (m && Number(m[1]) !== (tally[key] ?? 0)) { faults++; out.push(`  FAULT the summary says ${m[1]} ${word}, the rulings hold ${tally[key] ?? 0}`); }
  }
  console.log(`\n== ${name} (${d.series_id}): ${Object.entries(tally).map(([k, n]) => `${k} ${n}`).join(', ')}; ${(d.flags_for_sean ?? []).length} flags for Sean`);
  for (const l of out) console.log(l);
  console.log('  baseline:');
  for (const l of baseline) console.log(l);
}
console.log(`\n[check-w3] ${process.argv.length - 2} file(s), ${faults} fault(s)`);
process.exitCode = faults ? 1 : 0;
