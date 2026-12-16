import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { rowsFromReading, extentsByPages } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/episode-chapter-readings';
const R = '/Users/sean/Projects/mangamapper/docs/restructure/2026-12-16-rm78-step3';
const out: Record<string, any> = {};
const tally: Record<string, number> = {};
let lists = 0, rows = 0, research = 0;
for (const f of readdirSync(`${R}/readings`).filter((x) => x.endsWith('.json'))) {
  const packet = JSON.parse(readFileSync(`${R}/packets/${f}`, 'utf8'));
  const reading = JSON.parse(readFileSync(`${R}/readings/${f}`, 'utf8'));
  const got = rowsFromReading(packet, reading, `x/${f}`);
  out[f] = { lists: got.lists.map((l: any) => ({ episode: l.episode, rows: l.rows.map((r: any) => [r.chapter, r.volume, r.work, r.extent, r.pages_from, r.pages_to, r.reshown, r.first_episode]) })), research: got.needsResearch.map((r: any) => r.episode) };
  for (const l of got.lists) { lists++; for (const r of l.rows) { rows++; tally[r.extent] = (tally[r.extent] ?? 0) + 1; } }
  research += got.needsResearch.length;
}
const dis = JSON.parse(readFileSync(`${R}/checks/second-disagreements.json`, 'utf8'));
const first: Record<string, any> = {};
for (const f of new Set<string>(dis.map((d: any) => d.file))) {
  const txt = execFileSync('git', ['-C', '/Users/sean/Projects/mangamapper', 'show', `d8c28c58:docs/restructure/2026-12-16-rm78-step3/readings/${f}`], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const rd = JSON.parse(txt);
  for (const l of rd.lists) {
    if (l.outcome !== 'rows') { first[f + '#' + l.episode] = null; continue; }
    const ex = extentsByPages(l.rows);
    first[f + '#' + l.episode] = l.rows.map((r: any, k: number) => [r.chapter, r.volume, r.work, ex[k], r.pages_from, r.pages_to, r.reshown, r.first_episode]);
  }
}
writeFileSync('/private/tmp/claude-501/s/012739196640/scratchpad/page/first.json', JSON.stringify(first));
writeFileSync('/private/tmp/claude-501/s/012739196640/scratchpad/page/rows.json', JSON.stringify(out));
console.log(JSON.stringify({ lists, rows, research, tally }));
