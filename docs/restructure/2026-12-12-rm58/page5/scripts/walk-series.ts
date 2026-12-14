import { readFileSync } from 'node:fs';
import { buildCoverage, walkContinue } from '../../../../../scripts/ingest/lib/coverage';
// The pipeline's own continue walk, printed for one series and a range of episodes (RM58, the continue point).
// Run from the repo root: npx tsx walk-series.ts <data folder> <series id> <first episode> <last episode>
const D = process.argv[2];
if (process.argv.length !== 6) { console.error('usage: walk-series.ts <data folder> <series id> <first episode> <last episode>'); process.exit(1); }
const L = (n: string) => readFileSync(`${D}/${n}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const [sid, a, b] = [process.argv[3], Number(process.argv[4]), Number(process.argv[5])];
const anchors = L('anchors-full').filter((r) => r.series_id === sid);
const notes = L('notes-full').filter((r) => r.series_id === sid);
const eps = new Map<number, any>(L('episodes').filter((r) => r.series_id === sid).map((e) => [e.number, e]));
const index = buildCoverage(anchors as any, notes as any, (e) => eps.get(e)?.type);
const byEp = new Map<number, any>(anchors.map((r) => [r.episode, r]));
const kinds = new Map<number, string[]>();
for (const n of notes) kinds.set(n.episode, [...(kinds.get(n.episode) ?? []), n.kind]);
for (let e = a; e <= b; e++) {
  const r = byEp.get(e); const t = eps.get(e)?.type ?? 'no row';
  if (!r) { console.log(`${e} | ${t} | no position | notes: ${(kinds.get(e) ?? []).join(',')}`); continue; }
  const inIndex = index.rows.some((x) => x.episode === e);
  if (!inIndex) { console.log(`${e} | ${t} | ${r.chapters_adapted ?? `${r.start_chapter}-${r.chapter}`} | position not in the walk`); continue; }
  const w = walkContinue(r, index, { finale: false });
  console.log(`${e} | ${t} | list: ${r.chapters_adapted ?? '(none) ' + r.start_chapter + '-' + r.chapter} | stored ${r.continue_chapter ?? '-'} ${r.continue_kind ?? ''} ${r.continue_source ?? ''} | walk ${w.value} ${w.kind} holes[${w.holes}] earlier[${w.finishedEarlier.chapters}|eps ${w.finishedEarlier.episodes}] ahead[${w.ahead}] | notes: ${(kinds.get(e) ?? []).join(',')}`);
}
