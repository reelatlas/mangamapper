import { readFileSync } from 'node:fs';
import { buildCoverage } from '../../../../../scripts/ingest/lib/coverage';
// Rough count: a jump BETWEEN two mapped episodes (the next one starts past the furthest chapter reached, leaving chapters no
// episode so far has finished). The pipeline's `hole` covers only a jump INSIDE one episode. Run: npx tsx between-episodes.ts <data folder>
const D = process.argv[2]; if (!D) { console.error('usage: between-episodes.ts <data folder>'); process.exit(1); }
const L = (n: string) => readFileSync(`${D}/${n}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const group = (xs: any[]) => { const m = new Map<string, any[]>(); for (const x of xs) m.set(x.series_id, [...(m.get(x.series_id) ?? []), x]); return m; };
const A = group(L('anchors-full')), N = group(L('notes-full')), E = group(L('episodes'));
const modes = new Map<string, string>(L('series-full').map((s) => [s.id, s.mapping_mode]));
let jumps = 0, ours = 0, theirs = 0, filledLater = 0, series = new Set<string>(); const ex: string[] = [];
for (const [sid, anchors] of A) {
  if (modes.get(sid) === 'loose') continue;
  const eps = new Map<number, any>((E.get(sid) ?? []).map((e) => [e.number, e]));
  const index = buildCoverage(anchors as any, (N.get(sid) ?? []) as any, (e) => eps.get(e)?.type);
  const held = new Set(index.rows.map((r) => r.episode));
  let top: number | null = null, prev: number | null = null;
  for (const r of index.rows) {
    const start = r.start_chapter == null ? Number(r.chapter) : Number(r.start_chapter);
    if (top != null && prev != null && start > Math.floor(top) + 1 && start - top <= 100) {
      const gap: number[] = [];
      for (let c = Math.floor(top) + 1; c < start; c++) if (!index.finishedAt(c, r.episode) && !index.listed(r).has(c)) gap.push(c);
      if (gap.length) {
        jumps++; series.add(sid);
        let unmapped = false;
        for (let e = prev + 1; e < r.episode; e++) { const t = eps.get(e)?.type; if ((t === 'canon' || t === 'mixed') && !held.has(e)) unmapped = true; }
        if (unmapped) ours++; else { theirs++; if (index.finishedLaterBy(gap[0], r.episode)) filledLater++; if (ex.length < 12) ex.push(`${sid} ${prev}->${r.episode}: top ${top}, starts ${start}, unread ${gap.slice(0, 6)}${gap.length > 6 ? '…' : ''} later ep ${index.finishedLaterBy(gap[0], r.episode)}`); }
      }
    }
    top = Math.max(top ?? 0, Number(r.chapter)); prev = r.episode;
  }
}
console.log(`jumps between two mapped episodes that leave unread chapters: ${jumps} on ${series.size} series`);
console.log(`  with an unmapped canon or mixed episode between the two: ${ours}`);
console.log(`  with none between (the anime's own jump): ${theirs}, of which a later episode fills the first chapter: ${filledLater}`);
for (const e of ex) console.log('  ', e);
