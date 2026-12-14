// Reads two pure data maps (they import only ./types) and writes them as JSON: no fetch, no database.
import { writeFileSync } from 'node:fs';
import * as T from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/episode-types.ts';
import * as N from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/numbering-shifts.ts';
const out = process.argv[2];
writeFileSync(`${out}/episode_types_map.json`, JSON.stringify({ overrides: T.EPISODE_TYPE_OVERRIDES, entries: T.ENTRIES.map((e) => ({ seriesId: e.seriesId, ruleId: e.ruleId, ruledBy: e.ruledBy, ruledOn: e.ruledOn, n: Object.keys(e.value).length, cite: e.cite ?? [] })) }));
writeFileSync(`${out}/numbering_shifts.json`, JSON.stringify(N.ENTRIES.map((e) => ({ seriesId: e.seriesId, value: e.value }))));
console.log('types series', Object.keys(T.EPISODE_TYPE_OVERRIDES).length, 'episodes', Object.values(T.EPISODE_TYPE_OVERRIDES).reduce((a, v) => a + Object.keys(v).length, 0), 'shifts', N.ENTRIES.length);
