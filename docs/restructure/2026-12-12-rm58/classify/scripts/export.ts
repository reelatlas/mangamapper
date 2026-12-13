import { ENTRIES } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/episode-types';
import { writeFileSync } from 'node:fs';
const out = process.argv[2];
const lines = ENTRIES.map((e: any, i: number) => {
  const eps = Object.entries(e.value).map(([n, t]) => [Number(n), t]).sort((a: any, b: any) => a[0] - b[0]);
  return JSON.stringify({ case: `e${i + 1}`, series: e.seriesId, rule: e.ruleId, ruled_on: e.ruledOn, ruled_by: e.ruledBy, episodes: eps, reason: e.reason, cite: e.cite ?? [] });
});
writeFileSync(out, lines.join('\n') + '\n');
console.log(lines.length, 'entries');
