import { readFileSync } from 'node:fs';
import * as M from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/numbering-shifts.ts';
const mine = JSON.parse(readFileSync('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/data/numbering_shifts.json','utf8'));
const k = Object.keys(M); console.log('exports', k);
const rec: any = (M as any).SOURCE_NUMBERING_SHIFTS;
const obj = rec && (Array.isArray(rec) ? Object.fromEntries(rec.map((e: any) => [e.seriesId, e.value])) : rec);
const a = JSON.stringify(Object.fromEntries(mine.map((e: any) => [e.seriesId, e.value])));
console.log('same as author copy:', obj ? JSON.stringify(obj) === a : 'n/a', obj ? Object.keys(obj).length : 0, mine.length);
