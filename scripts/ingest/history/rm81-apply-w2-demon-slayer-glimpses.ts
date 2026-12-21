// RM81, after wave 2: Demon Slayer's three closing glimpses, the maps of rulings-w2-demon-slayer-glimpses.ts through w2-package.ts.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-w2-demon-slayer-glimpses.ts --dry-run
import { main } from '../research/rm81/w2-package';
import { PACKAGE } from './rm81-rulings-w2-demon-slayer-glimpses';

main(PACKAGE);
