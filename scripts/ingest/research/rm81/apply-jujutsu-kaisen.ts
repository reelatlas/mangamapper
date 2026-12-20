// RM81 wave 1 (my calls of 2026-12-20): Jujutsu Kaisen, the entries of rulings-jujutsu-kaisen.ts (P10), as ONE package
// through the one writer of each table: ep 47's hand-set continue released to the walk (lib/continues.ts), the
// positions with their new annotations (lib/anchor-research-write.ts), ask 13's three partials narrowed
// (lib/annotation-research-write.ts), and the lists of eps 47, 59 and 25 with their sources (lib/episode-chapters-write.ts).
// Ask 12's retirement of ep 30's graft is an A45 map entry (lib/rulings/retired-annotations.ts) in the same commit; the
// heal's assert-overrides removes the stored row. Ep 37 is in the package only when its ruled words close ch 100 for the
// walk (lib/coverage.ts#spanReadings), as the curation asks; else it is left out and said so. Built 2026-12-19 to a DRY
// RUN put to me; --apply only on my ruling of it.
//   --dry-run                     prints every plan, stored first, every refusal and hold, one hash over the four plans
//   --apply --expect-plan H       writes, in that order, only if nothing is refused or held and the plans hash to H
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-jujutsu-kaisen.ts --dry-run
// After it: `npm run heal` (the continue, the retirement), then the census.
import { createHash } from 'node:crypto';
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { annotationLines, applyResearchedPlan, planResearchedChanges, readResearchInput, type AnchorClient, type AnchorWriteClient } from '../../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../../lib/annotation-research-write';
import { applyContinueRulings, planContinueRulings, readContinueRulingInput } from '../../lib/continues';
import { spanReadings } from '../../lib/coverage';
import { applyPlan, planWrite, readStored, rowWords, type PositionClient, type PositionList } from '../../lib/episode-chapters-write';
import { isAnnotationRetired } from '../../lib/rulings/retired-annotations';
import { ANNOTATIONS, CHANGES, CONTINUES, CORRECTIONS, EP37_CHANGES, EP37_CLOSING, LISTS, RETIRED, S } from './rulings-jujutsu-kaisen';

const NAME = '[rm81 apply-jujutsu-kaisen]';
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

  // 0. the A45 retirement the package rests on (a map entry; the heal removes the stored row)
  say('\n0. the retirement (A45, lib/rulings/retired-annotations.ts; removed by assert-overrides)');
  let unretired = 0;
  for (const r of RETIRED) {
    const held = isAnnotationRetired(S, r.episode, r.kind);
    if (!held) unretired++;
    say(`  ep ${r.episode} ${r.kind}: ${held ? 'retired in the map' : 'THE MAP DOES NOT RETIRE IT YET'}`);
  }

  // 1. the continue, released while the walk still reads it
  const cin = await readContinueRulingInput(selectAll, [S]);
  const cplan = planContinueRulings(cin, CONTINUES);
  say('\n1. the continue (lib/continues.ts#planContinueRulings)');
  for (const c of CONTINUES) {
    const row = cin.rows.find((r) => r.episode === c.episode);
    const walk = cin.walks.get(`${S}#${c.episode}`);
    say(`  ep ${c.episode} stored: ${row?.continue_chapter ?? 'null'} [${row?.continue_kind ?? 'no kind'}] source ${row?.continue_source ?? 'null'}`);
    say(`  stored note:  ${q(row?.continue_note)}`);
    say(`  the walk today: ${walk ? `${walk.value} [${walk.kind}]${walk.stored ? '' : ' (nothing stored)'}` : 'not walked'}`);
  }
  for (const p of cplan.positions) say(`  -> ${p.action.toUpperCase()}: ${Object.entries(p.set).map(([c, v]) => `${c} ${q(p.expect[c])} -> ${q(v)}`).join('; ')}; the next heal: ${p.afterHeal ? `${p.afterHeal.continue_chapter} [${p.afterHeal.continue_kind}]` : 'leaves it'} (on the walk as it stands then; after the END moves it derives 138)`);
  for (const s of cplan.standing) say(`  STANDS ${s}`);
  for (const r of cplan.refused) say(`  REFUSED ${r}`);

  // 2. the positions and the new annotations; ep 37 only when its words close ch 100
  const ep37 = spanReadings(EP37_CHANGES.find((c) => c.field === 'chapters_adapted')!.new).get(Number(EP37_CLOSING));
  const ep37Lands = !!ep37?.closes;
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const plan = planResearchedChanges(input, [...CHANGES, ...(ep37Lands ? EP37_CHANGES : [])], { annotations: ANNOTATIONS });
  say('\n2. the positions and new annotations (lib/anchor-research-write.ts#planResearchedChanges)');
  say(`  ep 37: ch ${EP37_CLOSING}'s share ${q(ep37?.segment)} reads ${ep37Lands ? 'as closing it: ep 37 is in the package' : `as ${ep37?.touch ?? 'absent'}, not closing (spanReadings): ep 37 is NOT LANDED (the curation: "else not at all")`}`);
  for (const l of annotationLines(plan)) say(l);
  for (const p of plan.positions) {
    say(`  ep ${p.episode} — stored: ${p.type ?? 'no row'} → no type change`);
    for (const [c, v] of Object.entries(p.set)) if (String(p.expect[c]) !== String(v)) say(`    ${c}: ${q(p.expect[c])} -> ${q(v)}`);
    say(`    gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`    HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  const held = [...plan.positions, ...plan.annotations].filter((p) => p.held.length).length;

  // 3. ask 13's partials
  const stored = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(stored, CORRECTIONS);
  say('\n3. the annotations corrected (lib/annotation-research-write.ts#planAnnotationCorrections)');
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

  const refused = unretired + cplan.refused.length + plan.refused.length + held + aplan.refused.length + p8;
  const hash = createHash('sha256').update([cplan.hash, plan.hash, aplan.hash, wplan.hash].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: continue ${cplan.changes} (${cplan.hash}), positions ${plan.changes} (${plan.hash}; ${plan.annotations.length} new annotations), corrections ${aplan.positions.length} (${aplan.hash}), rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} lists (${wplan.hash}); ep 37 ${ep37Lands ? 'in' : 'left out'}; ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nOn my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-jujutsu-kaisen.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyContinueRulings({ client: db as unknown as AnchorWriteClient, plan: cplan, expectChanges: cplan.changes, expectPlan: cplan.hash, log });
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log });
  await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log });
  await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: rowsNow.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM81 wave 1: jujutsu-kaisen eps 25, 47 and 59 rows', name: 'rm81 apply-jujutsu-kaisen' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
