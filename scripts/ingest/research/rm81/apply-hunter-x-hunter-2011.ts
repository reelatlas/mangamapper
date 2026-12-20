// RM81 wave 1 (my calls of 2026-12-20): Hunter x Hunter (2011), the entries of rulings-hunter-x-hunter-2011.ts (P10),
// as ONE package through the one writer of each table: the repaired positions with ask 16's new graft
// (lib/anchor-research-write.ts), ep 136's START, sentence, rearranged {315-316} and note as a plan of its own (call 2:
// the note goes on that row alone), ask 14's page range (lib/annotation-research-write.ts), and the repaired rows' lists
// with their sources (lib/episode-chapters-write.ts). Ask 16's retirement of ep 87's partial is an A45 map entry
// (lib/rulings/retired-annotations.ts) in the same commit; the heal's assert-overrides removes the stored row. Built
// 2026-12-19 to a DRY RUN put to me; --apply only on my ruling of it.
//   --dry-run                     prints every plan, stored first, every refusal and hold, one hash over the four plans
//   --apply --expect-plan H       writes, in that order, only if nothing is refused or held and the plans hash to H
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-hunter-x-hunter-2011.ts --dry-run
// After it: `npm run heal` (the continues, the retirement), then the census.
import { createHash } from 'node:crypto';
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { annotationLines, applyResearchedPlan, planResearchedChanges, readResearchInput, type AnchorClient, type ResearchPlan } from '../../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../../lib/annotation-research-write';
import { applyPlan, planWrite, readStored, rowWords, type PositionClient, type PositionList } from '../../lib/episode-chapters-write';
import { isAnnotationRetired } from '../../lib/rulings/retired-annotations';
import { ANNOTATIONS, CHANGES, CORRECTIONS, EP136_ANNOTATIONS, EP136_CHANGES, EP136_NOTE, LISTS, RETIRED, S } from './rulings-hunter-x-hunter-2011';

const NAME = '[rm81 apply-hunter-x-hunter-2011]';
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

/** a positions plan's lines, stored first; answers how many of its items are held */
function printPlan(plan: ResearchPlan): number {
  for (const l of annotationLines(plan)) say(l);
  for (const p of plan.positions) {
    say(`  ep ${p.episode} — stored: ${p.type ?? 'no row'} → no type change`);
    for (const [c, v] of Object.entries(p.set)) if (String(p.expect[c]) !== String(v)) say(`    ${c}: ${q(p.expect[c])} -> ${q(v)}`);
    say(`    gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`    HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  return [...plan.positions, ...plan.annotations].filter((p) => p.held.length).length;
}

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);

  // 0. the A45 retirement the package rests on (a map entry; the heal removes the stored row)
  say('\n0. the retirement (A45, lib/rulings/retired-annotations.ts; removed by assert-overrides)');
  let unretired = 0;
  for (const r of RETIRED) {
    const held = isAnnotationRetired(S, r.episode, r.kind);
    if (!held) unretired++;
    say(`  ep ${r.episode} ${r.kind}: ${held ? 'retired in the map' : 'THE MAP DOES NOT RETIRE IT YET'}`);
  }

  // 1. the repaired positions and ask 16's graft
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const plan = planResearchedChanges(input, CHANGES, { annotations: ANNOTATIONS });
  say('\n1. the positions and new annotations (lib/anchor-research-write.ts#planResearchedChanges)');
  const held = printPlan(plan);

  // 2. ep 136 (call 2): START, the sentence, the reorder and the note, one plan
  const plan136 = planResearchedChanges(input, EP136_CHANGES, { annotations: EP136_ANNOTATIONS, note: EP136_NOTE });
  say('\n2. ep 136, call 2 (lib/anchor-research-write.ts#planResearchedChanges, its note on this row alone)');
  say(`  stored note: ${q(input.anchors.find((a) => a.episode === 136)?.note)}`);
  const held136 = printPlan(plan136);

  // 3. ask 14's page range
  const stored = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(stored, CORRECTIONS);
  say('\n3. the annotation corrected (lib/annotation-research-write.ts#planAnnotationCorrections)');
  for (const p of aplan.positions) say(`  ep ${p.episode} ${p.kind}: chapters ${q(p.expect.chapters)} -> ${q(p.set.chapters)}; note ${q(p.expect.note)} -> ${q(p.set.note)}`);
  for (const s of aplan.standing) say(`  STANDS ${s}`);
  for (const r of aplan.refused) say(`  REFUSED ${r}`);

  // 4. the lists and their sources
  const client = db as unknown as PositionClient;
  const rowsNow = await readStored(client, [S]);
  const lists: PositionList[] = LISTS.map((l) => ({ series_id: S, episode: l.episode, watch_position: null, rows: l.rows, read_from: l.read_from }));
  const wplan = await planWrite(client, lists);
  say('\n4. the chapter rows (lib/episode-chapters-write.ts#planWrite)');
  for (const p of wplan.lists) {
    const now = rowsNow.filter((r) => r.episode === p.list.episode).sort((a, b) => a.seq - b.seq);
    say(`  ep ${p.list.episode}: ${p.kind}${p.p8 ? ' (P8)' : ''}`);
    say(`    stored: ${now.length ? now.map((r) => `${rowWords(r)} [${r.written_by}]`).join(' · ') : 'no rows'}`);
    say(`    ruled:  ${p.list.rows.map(rowWords).join(' · ')} [manual]`);
    say(`    sources: ${p.storedReadFrom.length} stored -> ${p.list.read_from!.length} (${p.list.read_from!.map((r) => `${r.site ?? `${r.kind}, no record`} ${r.tells}${r.chapter != null ? ` ch ${r.chapter}` : ''}`).join(', ')})`);
  }
  const p8 = wplan.refusedByP8?.length ?? 0;
  for (const r of wplan.refusedByP8 ?? []) say(`  REFUSED P8 ${r.list.series_id} ep ${r.list.episode}`);

  const refused = unretired + plan.refused.length + held + plan136.refused.length + held136 + aplan.refused.length + p8;
  const hash = createHash('sha256').update([plan.hash, plan136.hash, aplan.hash, wplan.hash].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: positions ${plan.changes} (${plan.hash}; ${plan.annotations.length} new annotations), ep 136 ${plan136.changes} (${plan136.hash}), corrections ${aplan.positions.length} (${aplan.hash}), rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} lists (${wplan.hash}); ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nOn my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-hunter-x-hunter-2011.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log });
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan: plan136, expectChanges: plan136.changes, expectPlan: plan136.hash, log });
  await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log });
  await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: rowsNow.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM81 wave 1: hunter-x-hunter-2011 repaired rows', name: 'rm81 apply-hunter-x-hunter-2011' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
