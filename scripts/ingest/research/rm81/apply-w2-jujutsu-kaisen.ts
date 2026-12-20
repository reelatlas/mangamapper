// RM81 wave 2: Jujutsu Kaisen's package, the maps of rulings-w2-jujutsu-kaisen.ts through w2-package.ts.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-w2-jujutsu-kaisen.ts --dry-run
import { main } from './w2-package';
import { PACKAGE } from './rulings-w2-jujutsu-kaisen';

main(PACKAGE);
