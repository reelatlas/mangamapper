// Assert the source status over standing series rows: the ruled case (SOURCE_STATUS_OVERRIDES, RM79, T22) and the
// derived case (G61, every other series against its staging), then the chapter and volume totals (G61), which
// --status-only leaves out entirely. The body is lib/source-status-heal.ts#healSourceStatus,
// where its cases run it. Standard HEAL roster entry (P20). Prints the stored value first. Idempotent.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-source-status.ts [--dry-run] [--status-only]

import { healSourceStatus } from './lib/source-status-heal';

healSourceStatus({ dry: process.argv.includes('--dry-run'), statusOnly: process.argv.includes('--status-only') }).then(() => process.exit(0));
