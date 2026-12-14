import { readFileSync } from 'node:fs';
import { buildCoverage } from '../../../../../scripts/ingest/lib/coverage';
// Rough count (RM58, the continue point): a chapter an episode's stored list holds as adapted that sits more than five
// below the episode's START. Either an earlier episode already adapted it (a second showing: a flashback or a re-show the
// list does not mark, or a real second half) or none did (a chapter the anime went back for, first shown here).
// Run from the repo root: npx tsx far-back.ts <data folder> [<series id> <episode>]...
const D = process.argv[2]; if (!D) { console.error('usage: far-back.ts <data folder> [<series id> <episode>]...'); process.exit(1); }
const L = (n: string) => readFileSync(`${D}/${n}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const group = (xs: any[]) => { const m = new Map<string, any[]>(); for (const x of xs) m.set(x.series_id, [...(m.get(x.series_id) ?? []), x]); return m; };
const A = group(L('anchors-full')), N = group(L('notes-full')), E = group(L('episodes')), K = group(L('annotations'));
const modes = new Map<string, string>(L('series-full').map((s) => [s.id, s.mapping_mode]));
let rows = 0, again = 0, first = 0, againMarked = 0; const bySeries = new Map<string, number>(); const ex: string[] = [];
for (const [sid, anchors] of A) {
  if (modes.get(sid) === 'loose') continue;
  const eps = new Map<number, any>((E.get(sid) ?? []).map((e) => [e.number, e]));
  const index = buildCoverage(anchors as any, (N.get(sid) ?? []) as any, (e) => eps.get(e)?.type);
  const kinds = new Map<number, Set<string>>(); for (const k of K.get(sid) ?? []) kinds.set(k.episode, (kinds.get(k.episode) ?? new Set()).add(k.kind));
  for (const r of index.rows) {
    if (r.start_chapter == null) continue;
    const start = Number(r.start_chapter);
    const far = [...index.listed(r).entries()].filter(([c, t]) => t === 'whole' && start - c > 5).map(([c]) => c);
    if (!far.length) continue;
    rows++;
    for (const c of far) {
      const by = [...new Set((index.byChapter.get(c) ?? []).filter((k) => k.episode < r.episode && (k.touch === 'whole' || k.isStart || k.isEnd)).map((k) => k.episode))];
      if (by.length) { again++; bySeries.set(sid, (bySeries.get(sid) ?? 0) + 1); if ([...(kinds.get(r.episode) ?? [])].some((k) => k === 'rearranged' || k === 'graft' || k === 'recap')) againMarked++; if (ex.length < 14) ex.push(`${sid} ${r.episode}: ch ${c} again (first in ep ${by.join(', ')}); list "${String(r.chapters_adapted).slice(0, 90)}"; notes: ${[...(kinds.get(r.episode) ?? [])].join(', ')}`); }
      else first++;
    }
  }
}
console.log(`rows whose list holds, as adapted, a chapter more than five below the START: ${rows}`);
console.log(`  chapters an earlier episode had already adapted (a second showing): ${again}, of which on an episode noted Out of order, Moved scene or Recap: ${againMarked}`);
console.log(`  chapters no earlier episode had adapted (first shown here): ${first}`);
console.log('  second showings by series: ' + [...bySeries].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([s, n]) => `${s} ${n}`).join(', '));
for (const x of ex) console.log('   ', x);
const anchors = L('anchors-full'), notes = L('notes-full'), ann = L('annotations');
for (let i = 3; i + 1 < process.argv.length; i += 2) {
  const sid = process.argv[i], e = Number(process.argv[i + 1]);
  const r = anchors.find((x) => x.series_id === sid && x.episode === e);
  console.log(`\n${sid} ${e}: list "${r?.chapters_adapted}" START ${r?.start_chapter} END ${r?.chapter}`);
  for (const n of notes.filter((x) => x.series_id === sid && x.episode === e)) console.log(`  note ${n.kind} [${n.chapters}] ${String(n.note ?? '').slice(0, 260)}`);
  console.log('  kinds:', ann.filter((x) => x.series_id === sid && x.episode === e).map((x) => x.kind).join(', '));
}
