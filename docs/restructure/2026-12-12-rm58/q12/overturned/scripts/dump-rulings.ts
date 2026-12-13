// Reads five typed ruling maps and prints their entries as JSON lines to PAD/data/rulings.jsonl. Writes nothing else.
import { writeFileSync } from 'node:fs';
import * as et from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/episode-types.ts';
import * as as from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/anchor-suppressed.ts';
import * as cs from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/afg-chart-suppressed.ts';
import * as co from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/continua-suppressed.ts';
import * as mu from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/mu-frontier-suppressed.ts';
const out: string[] = [];
for (const [map, mod] of [['episode-types', et], ['anchor-suppressed', as], ['afg-chart-suppressed', cs], ['continua-suppressed', co], ['mu-frontier-suppressed', mu]] as const) {
  for (const e of (mod as any).ENTRIES) out.push(JSON.stringify({ map, seriesId: e.seriesId, ruleId: e.ruleId, ruledBy: e.ruledBy, ruledOn: e.ruledOn, value: e.value }));
}
writeFileSync('/private/tmp/claude-501/s/012847902297/scratchpad/q12/overturned/data/rulings.jsonl', out.join('\n') + '\n');
console.log('entries', out.length);
