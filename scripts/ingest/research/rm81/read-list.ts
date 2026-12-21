// How the coverage walk reads a chapters list (lib/coverage.ts#spanReadings), one line a chapter: its touch (whole, a
// part, never), whether a part closes its chapter, and the words that set it. For an agent or the session to read a
// NEW list through before it is delivered (batch 26's protocol, "A sentence says what the episode adapts";
// WAVE2-RECOVERY.md ▸ Traps): a share named only by its scenes reads as the whole chapter; "opening:", "a part:" or a
// page range says part. No database, no fetch, nothing written.
//   npx tsx scripts/ingest/research/rm81/read-list.ts "170, 171 (p.1-9), 172 (opening: the bell test)"
import { spanReadings } from '../../lib/coverage';

const sentence = process.argv.slice(2).join(' ').trim();
if (!sentence) { console.error('usage: read-list.ts "<a chapters list>"'); process.exit(2); }
const read = [...spanReadings(sentence)].sort(([a], [b]) => a - b);
if (!read.length) console.log('the walk reads no chapter in these words');
for (const [n, r] of read) console.log(`${n}: ${r.touch}${r.closes ? ' (closes its chapter)' : ''}${r.share ? ' (a share)' : ''}  <- "${r.segment}"`);
