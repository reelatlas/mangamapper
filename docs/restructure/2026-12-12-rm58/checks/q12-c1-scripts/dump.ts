import { writeFileSync } from 'node:fs';
import * as et from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/episode-types.ts';
import * as ns from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/numbering-shifts.ts';
import * as ar from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/afg-registrations.ts';
import * as mf from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/mu-frontier-suppressed.ts';
import * as cs from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/afg-chart-suppressed.ts';
const out = process.argv[2];
writeFileSync(out, JSON.stringify({ et: (et as any).ENTRIES, etMap: (et as any).EPISODE_TYPE_OVERRIDES, ns, ar, mf, cs }, null, 0));
console.log(Object.keys(ns), Object.keys(ar), Object.keys(mf), Object.keys(cs));
