// gen-read-from — generate docs/read-from.md and scripts/ingest/lib/read-from/tool-hosts.json from the Read-from
// register (RM96). Never edit either by hand; the records under scripts/ingest/lib/read-from/ are the truth. Exits 1
// when the register's own check fails, as gen-rulings does on a ruling that does not resolve.
//   npx tsx scripts/restructure/gen-read-from.ts
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITES, checkSites } from '../ingest/lib/read-from';
import { READ_FROM_DOC, TOOL_HOSTS_JSON, renderReadFromDoc, renderToolHosts } from './read-from-doc';

function main() {
  const root = process.cwd();
  const errors = checkSites(SITES, { exists: (p) => existsSync(join(root, p)) });
  writeFileSync(join(root, READ_FROM_DOC), renderReadFromDoc());
  writeFileSync(join(root, TOOL_HOSTS_JSON), renderToolHosts());
  for (const e of errors) console.log('  ERROR: ' + e);
  console.log(`[gen-read-from] ${READ_FROM_DOC}: ${SITES.length} records${errors.length ? ` — ${errors.length} error(s)` : ''}`);
  process.exit(errors.length ? 1 : 0);
}
main();
