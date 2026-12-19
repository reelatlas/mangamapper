// RM99, call 95 (2026-12-19): My Dress-Up Darling 13 canon, 24 mixed, and what follows from them, the entries of
// rulings-my-dress-up-darling.ts (P10), as ONE package: the annotations, episode 24's first position and the sentences
// of 14 and 15 through lib/anchor-research-write.ts, then the chapter rows of 14, 15 and 24 with their sources through
// lib/episode-chapters-write.ts. The types are T6 pins (lib/rulings/episode-types.ts) in the same commit, written by
// the heal's assert-overrides; the dry run plans as if the rows carried them (said in its first lines), and --apply
// refuses until they do. Built 2026-12-19 to a DRY RUN put to me; --apply only on my ruling of it.
//   --dry-run                     prints every plan, stored first, every gate's answer, one hash and the apply line
//   --apply --expect-plan H       writes, in that order, only if the plans hash to H and the rows carry the ruled types
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm99/apply-my-dress-up-darling.ts --dry-run
// Order: commit the map, run assert-overrides (or the heal), --apply, `npm run heal` (the continues), the census.
import { createHash } from 'node:crypto';
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { annotationLines, applyResearchedPlan, firstPositionLines, planResearchedChanges, readResearchInput, type AnchorClient } from '../../lib/anchor-research-write';
import { applyPlan, planWrite, readStored, rowWords, type PositionClient, type PositionList } from '../../lib/episode-chapters-write';
import { EPISODE_TYPE_OVERRIDES } from '../../lib/rulings/episode-types';
import { ANNOTATIONS, CHANGES, FIRSTS, LISTS, S, TYPES } from './rulings-my-dress-up-darling';

const NAME = '[rm99 apply-my-dress-up-darling]';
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
  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);

  // 0. the types: the map, the rows
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const ruledMap = (EPISODE_TYPE_OVERRIDES as Record<string, Record<number, string>>)[S] ?? {};
  say('\n0. the types (T6, lib/rulings/episode-types.ts; written by assert-overrides)');
  let typeHolds = 0;
  for (const [ep, t] of Object.entries(TYPES)) {
    const row = input.types.find((x) => x.number === Number(ep));
    const inMap = ruledMap[Number(ep)] === t;
    const onRow = row?.type === t;
    if (!inMap || (mode.mode === 'apply' && !onRow)) typeHolds++;
    say(`  ep ${ep} — stored: ${row?.type ?? 'no row'} → proposed: ${t}${inMap ? '' : ' (THE MAP DOES NOT HOLD IT YET)'}${onRow ? '' : ' (the row takes it at assert-overrides)'}`);
  }
  const planned = { ...input, types: input.types.map((x) => (x.series_id === S && TYPES[x.number] ? { ...x, type: TYPES[x.number] } : x)) };

  // 1. annotations, the first position, the sentences
  const plan = planResearchedChanges(planned, CHANGES, { firsts: FIRSTS, annotations: ANNOTATIONS });
  say('\n1. the positions and annotations (lib/anchor-research-write.ts#planResearchedChanges, on the ruled types)');
  for (const l of annotationLines(plan)) say(l);
  for (const l of firstPositionLines(plan)) say(l);
  for (const p of plan.positions) {
    say(`  ep ${p.episode} — stored: ${input.types.find((t) => t.number === p.episode)?.type} → no type change`);
    for (const [c, v] of Object.entries(p.set)) if (String(p.expect[c]) !== String(v)) say(`    ${c}: ${q(p.expect[c])} -> ${q(v)}`);
    say(`    gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`    HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  const held = [...plan.positions, ...plan.firsts, ...plan.annotations].filter((p) => p.held.length).length;

  // 2. the chapter rows and their sources
  const client = db as unknown as PositionClient;
  const stored = await readStored(client, [S]);
  const lists: PositionList[] = LISTS.map((l) => ({ series_id: S, episode: l.episode, watch_position: null, rows: l.rows, read_from: l.read_from }));
  const wplan = await planWrite(client, lists);
  say('\n2. the chapter rows (lib/episode-chapters-write.ts#planWrite)');
  for (const p of wplan.lists) {
    const now = stored.filter((r) => r.episode === p.list.episode).sort((a, b) => a.seq - b.seq);
    say(`  ep ${p.list.episode}: ${p.kind}${p.p8 ? ' (P8)' : ''}`);
    say(`    stored: ${now.length ? now.map((r) => `${rowWords(r)} [${r.written_by}]`).join(' · ') : 'no rows'}`);
    say(`    ruled:  ${p.list.rows.map(rowWords).join(' · ')} [manual]`);
    say(`    sources: ${p.storedReadFrom.length} stored -> ${p.list.read_from!.length} (${p.list.read_from!.map((r) => r.site ?? `${r.kind}, no record`).join(', ')})`);
  }
  for (const f of (wplan as unknown as { faults?: string[] }).faults ?? []) say(`  FAULT ${f}`);
  const p8 = wplan.refusedByP8?.length ?? 0;
  if (p8) say(`  REFUSED P8: ${p8}`);

  const refused = plan.refused.length + held + p8 + typeHolds;
  const hash = createHash('sha256').update([plan.hash, wplan.hash, JSON.stringify(TYPES)].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: positions ${plan.changes} (${plan.hash}; ${plan.firsts.length} first, ${plan.annotations.length} annotations), rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} lists (${wplan.hash}); ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nOn my ruling only: commit the map, run assert-overrides, then npx tsx --env-file=.env.ingest scripts/ingest/research/rm99/apply-my-dress-up-darling.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held (a type not yet on its row is one: run assert-overrides first); nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, review: true, log });
  await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: stored.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM99 call 95: my-dress-up-darling 14, 15 and 24 rows', name: 'rm99 apply-my-dress-up-darling' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
