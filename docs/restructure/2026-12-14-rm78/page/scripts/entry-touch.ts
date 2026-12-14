// How today's reader (scripts/ingest/lib/coverage.ts#spanContributions, pure) takes each stored entry, one entry at a
// time, in the order the lists are stored: a line an entry, {seg, touch}. The page's build reads it beside the lists.
//   npx tsx docs/restructure/2026-12-14-rm78/page/scripts/entry-touch.ts <anchors.jsonl> <entry-touch.jsonl>
import { readFileSync, writeFileSync } from 'node:fs';
import { spanContributions } from '../../../../../scripts/ingest/lib/coverage';
import { allSegments } from '../../../../../scripts/ingest/lib/sliver';

const [, , src, dst] = process.argv;
if (!src || !dst) throw new Error('usage: entry-touch.ts <anchors.jsonl> <entry-touch.jsonl>');
const out: string[] = [];
for (const line of readFileSync(src, 'utf8').trim().split('\n')) {
  const list = JSON.parse(line).chapters_adapted;
  if (!list || !String(list).trim()) continue;
  for (const seg of allSegments(list)) {
    const m = spanContributions(seg);
    out.push(JSON.stringify({ seg, touch: m.size ? [...new Set(m.values())].sort().join('+') : 'nothing' }));
  }
}
writeFileSync(dst, out.join('\n') + '\n');
console.log(`${out.length} entries`);
