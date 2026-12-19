// RM99, call 97 (2026-12-19): Ouran High School Host Club episode 26 filler, with no position and no chapter rows, the
// entries of rulings-ouran.ts (P10), as ONE package: the deletion of its position through lib/anchor-research-write.ts
// (A1, A6; held to the sentence, START and END the ruling read; the hand-set reading point of 37 goes with the row), then
// its three chapter rows through lib/episode-chapters-write.ts#planEmptyings (the narrow path beside the one writer,
// RM99, held to every column of the rows read). The type is a T6 pin (lib/rulings/episode-types.ts) in the same commit,
// written by assert-overrides; the dry run plans as if the row carried it (said in its first lines), and --apply
// refuses until it does. Built 2026-12-19 to a DRY RUN put to me; --apply only on my ruling of it.
//   --dry-run                     prints both plans, stored first, every refusal, one hash and the apply line
//   --apply --expect-plan H       writes, in that order, only if the plans hash to H and the row carries the ruled type
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm99/apply-ouran.ts --dry-run
// Order: the migration (empty_episode_chapters), commit the map, run assert-overrides, --apply, `npm run heal`, the census.
import { createHash } from 'node:crypto';
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { applyResearchedPlan, deletionLines, planResearchedChanges, positionItemsOf, readResearchInput, type AnchorClient } from '../../lib/anchor-research-write';
import { applyEmptyings, emptyingLine, planEmptyings, readStored, readStoredReadFrom, type EmptyingClient, type PositionClient } from '../../lib/episode-chapters-write';
import { EPISODE_TYPE_OVERRIDES } from '../../lib/rulings/episode-types';
import { EMPTY, POSITIONS, S, TYPES } from './rulings-ouran';

const NAME = '[rm99 apply-ouran]';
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
  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);

  // 0. the type: the map, the row
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const ruledMap = (EPISODE_TYPE_OVERRIDES as Record<string, Record<number, string>>)[S] ?? {};
  say('\n0. the type (T6, lib/rulings/episode-types.ts; written by assert-overrides)');
  let typeHolds = 0;
  for (const [ep, t] of Object.entries(TYPES)) {
    const row = input.types.find((x) => x.number === Number(ep));
    const inMap = ruledMap[Number(ep)] === t, onRow = row?.type === t;
    if (!inMap || (mode.mode === 'apply' && !onRow)) typeHolds++;
    say(`  ep ${ep} — stored: ${row?.type ?? 'no row'} → proposed: ${t}${inMap ? '' : ' (THE MAP DOES NOT HOLD IT YET)'}${onRow ? '' : ' (the row takes it at assert-overrides)'}`);
  }
  const planned = { ...input, types: input.types.map((x) => (x.series_id === S && TYPES[x.number] ? { ...x, type: TYPES[x.number] } : x)) };

  // 1. the position
  const plan = planResearchedChanges(planned, [], positionItemsOf(POSITIONS));
  const a = input.anchors.find((x) => x.episode === 26);
  say('\n1. the position (lib/anchor-research-write.ts, A1 and A6)');
  say(`  ep 26 stored: "${a?.chapters_adapted}", START ${a?.start_chapter}, END ${a?.chapter}, vol ${a?.volume}, source ${a?.source}; continue ${a?.continue_chapter ?? 'null'} [${a?.continue_kind ?? 'no kind'}] source ${a?.continue_source ?? 'null'}`);
  for (const l of deletionLines(plan)) say(l);
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);

  // 2. the chapter rows
  const client = db as unknown as PositionClient;
  const rows = await readStored(client, [S]), readFrom = await readStoredReadFrom(client, [S]);
  const eplan = planEmptyings({ rows, readFrom }, EMPTY.map((e) => ({ ...e, watch_position: null })), { deleting: new Set(POSITIONS.map((p) => `${p.series}#${p.episode}`)), types: planned.types });
  say('\n2. the chapter rows (lib/episode-chapters-write.ts#planEmptyings)');
  for (const p of eplan.positions) say(`  ${emptyingLine(p)}`);
  for (const s of eplan.standing) say(`  STANDS ${s}`);
  for (const r of eplan.refused) say(`  REFUSED ${r}`);

  const refused = plan.refused.length + eplan.refused.length + typeHolds + (plan.deletions.length === POSITIONS.length ? 0 : 1);
  const hash = createHash('sha256').update([plan.hash, eplan.hash, JSON.stringify(TYPES)].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: positions ${plan.changes} (${plan.hash}; ${plan.deletions.length} deletion), rows ${eplan.toEmpty.rows} on ${eplan.toEmpty.positions} position, sources ${eplan.toEmpty.sources} (${eplan.hash}); ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nOn my ruling only: the migration, commit the map, run assert-overrides, then npx tsx --env-file=.env.ingest scripts/ingest/research/rm99/apply-ouran.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held (a type not yet on its row is one: run assert-overrides first); nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log });
  await applyEmptyings({ client: db as unknown as EmptyingClient, plan: eplan, expectRows: eplan.toEmpty.rows, expectPlan: eplan.hash, fetched: rows.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM99 call 97: ouran-high-school-host-club 26 has no chapters', name: 'rm99 apply-ouran' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
