// RM81 wave 1 (my call of 2026-12-20): One-Punch Man's package, the entry of rulings-one-punch-man.ts (P10): the S2 OVA
// bundle's ruled note (lib/rulings/related-works.ts, edited in the same commit) read back beside the stored
// watch_order_entries row it lands on. No lib writer has a plan here: the note is written by the heal's
// sync-related-works (I45), which this script never runs. Built 2026-12-20 to a DRY RUN put to me.
//   --dry-run                     prints the stored note first, the ruled note, one hash and the next step
//   --apply --expect-plan H       writes nothing: it checks the hash and names the heal, which lands the note
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-one-punch-man.ts --dry-run
import { createHash } from 'node:crypto';
import { selectAll } from '../../lib/db';
import { relatedWorkRuling } from '../../lib/rulings/related-works';
import { CREDIT, NOTICE, S, UNTRUE, WORK } from './rulings-one-punch-man';

const NAME = '[rm81 apply-one-punch-man]';
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const say = (s = '') => console.log(s);

function readMode(argv: readonly string[]): { mode: 'dry' } | { mode: 'apply'; expectPlan: string } | { refused: string } {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry === apply) return { refused: 'exactly one of --dry-run and --apply' };
  if (dry) return { mode: 'dry' };
  const i = argv.indexOf('--expect-plan');
  const h = i >= 0 ? argv[i + 1] : undefined;
  return h ? { mode: 'apply', expectPlan: h } : { refused: '--apply needs --expect-plan H from the dry run' };
}

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY (nothing for this script to write)'}`);

  const rows = await selectAll<{ position: number; origin: string | null; standing: string | null; note: string | null }>('watch_order_entries', 'position, origin, standing, note', (x) => x.eq('series_id', S).eq('anilist_id', WORK));
  const ruling = relatedWorkRuling(S, WORK);
  say(`\n1. the S2 OVA bundle (AniList ${WORK}; I45, lib/rulings/related-works.ts)`);
  if (!rows.length) say('  stored: no watch_order_entries row');
  for (const r of rows) say(`  stored: @${r.position} ${r.origin ?? 'no origin'} ${r.standing ?? 'no standing'}; note ${q(r.note)}`);
  say(`  ruled:  @${ruling?.position ?? '·'} ${ruling?.standing ?? 'no standing'}; note ${q(ruling?.note)}`);
  const edited = !!ruling?.note && ruling.note.includes(NOTICE) && ruling.note.includes(CREDIT) && !ruling.note.includes(UNTRUE);
  const refused: string[] = [];
  if (!edited) refused.push('the map entry does not hold the ruled note: no apply until it does');
  if (rows.length !== 1) refused.push(`${rows.length} stored rows for the work; the heal's writer expects one`);
  else if (rows[0].note?.includes(NOTICE)) say('  STANDS the stored note already carries the notice');
  for (const r of refused) say(`  REFUSED ${r}`);

  const hash = createHash('sha256').update(JSON.stringify([rows.map((r) => r.note), ruling?.note ?? null])).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: 1 map entry read back, 0 writes by this script; ${refused.length} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused.length ? '\nNo apply line: a refusal or a hold stands.' : `\nOn my ruling only: commit the map, then \`npm run heal\` (sync-related-works writes the note); --apply --expect-plan ${hash} only confirms the plan`);
    return;
  }
  if (refused.length) throw new Error(`${refused.length} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  say(`${NAME} nothing written by this script; next: npm run heal (sync-related-works), then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
