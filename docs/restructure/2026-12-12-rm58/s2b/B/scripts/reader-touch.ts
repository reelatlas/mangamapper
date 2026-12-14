// What the walk's own reader (lib/coverage.ts spanContributions, pure) makes of each stored entry, one entry at a time:
// the entry's touch = the set of touches it gives its units (whole / part / never), or 'nothing' (no unit taken).
import { readFileSync } from 'node:fs';
import { spanContributions } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/coverage';
import { allSegments } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver';
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const c = new Map<string, number>(); const ex = new Map<string, string[]>();
for (const r of rows) {
  if (!r.chapters_adapted || !String(r.chapters_adapted).trim()) continue;
  for (const seg of allSegments(r.chapters_adapted)) {
    const m = spanContributions(seg);
    const k = m.size ? [...new Set(m.values())].sort().join('+') : 'nothing';
    c.set(k, (c.get(k) ?? 0) + 1);
    const e = ex.get(k) ?? []; if (e.length < 3) e.push(seg); ex.set(k, e);
  }
}
if (process.argv[3]) { const out: string[] = []; for (const r of rows) { if (!r.chapters_adapted || !String(r.chapters_adapted).trim()) continue; for (const seg of allSegments(r.chapters_adapted)) { const m = spanContributions(seg); out.push(JSON.stringify({ seg, touch: m.size ? [...new Set(m.values())].sort().join("+") : "nothing" })); } } require("node:fs").writeFileSync(process.argv[3], out.join("\n") + "\n"); }
console.log(JSON.stringify({ counts: Object.fromEntries(c), examples: Object.fromEntries(ex) }, null, 1));
