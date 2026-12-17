// gen-read-from — generate docs/read-from.md and scripts/ingest/lib/read-from/tool-hosts.json from the Read-from
// register (RM96). Never edit either by hand; the records under scripts/ingest/lib/read-from/ are the truth. Exits 1
// when the register's own check fails, as gen-rulings does on a ruling that does not resolve.
//   npx tsx scripts/restructure/gen-read-from.ts              the page as of today (this machine's local date)
//   npx tsx scripts/restructure/gen-read-from.ts --keep-day   the page as of the day the page on disk was written for
//                                                             (system-census step 6, so a new day alone is no drift)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITES, checkSites } from '../ingest/lib/read-from';
import { AS_OF, READ_FROM_DOC, TOOL_HOSTS_JSON, renderReadFromDoc, renderToolHosts } from './read-from-doc';

const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function main() {
  const root = process.cwd();
  const read = (p: string) => (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : null);
  const errors = checkSites(SITES, { read });
  const kept = process.argv.includes('--keep-day') ? AS_OF.exec(read(READ_FROM_DOC) ?? '')?.[1] : undefined;
  const day = kept ?? localDay(new Date());
  writeFileSync(join(root, READ_FROM_DOC), renderReadFromDoc(day));
  writeFileSync(join(root, TOOL_HOSTS_JSON), renderToolHosts());
  for (const e of errors) console.log('  ERROR: ' + e);
  console.log(`[gen-read-from] ${READ_FROM_DOC}: ${SITES.length} records, as of ${day}${errors.length ? ` — ${errors.length} error(s)` : ''}`);
  process.exit(errors.length ? 1 : 0);
}
main();
