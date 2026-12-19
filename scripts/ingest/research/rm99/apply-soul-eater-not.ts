// RM99, call 96 (2026-12-19): Soul Eater Not!'s episode 12 re-based to the publisher's numbering, the entries of
// rulings-soul-eater-not.ts (P10), as ONE package through the one writer of each table: the continue released to the
// walk (lib/continues.ts), START, END and the sentence with the note's clause (lib/anchor-research-write.ts), the
// divergence annotation's chapters (lib/annotation-research-write.ts), and the episode's chapter rows with their
// sources (lib/episode-chapters-write.ts). The ruled total (N35, lib/rulings/chapter-spaces.ts) is a map edit that
// lands in the same commit; the heal's assert-overrides writes it. Built 2026-12-19 to a DRY RUN put to me; --apply
// only on my ruling of it.
//   --dry-run                     prints every plan, stored first, every refusal, one hash over the four plans and the apply line
//   --apply --expect-plan H       writes, in that order, only if the four plans hash to H
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm99/apply-soul-eater-not.ts --dry-run
// After it: `npm run heal` (the total, the continue), then the census.
import { createHash } from 'node:crypto';
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, type AnchorClient, type AnchorWriteClient } from '../../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../../lib/annotation-research-write';
import { applyContinueRulings, planContinueRulings, readContinueRulingInput } from '../../lib/continues';
import { applyPlan, planWrite, readStored, readStoredReadFrom, rowWords, type PositionClient, type PositionList } from '../../lib/episode-chapters-write';
import { CHAPTER_SPACE_OVERRIDES } from '../../lib/rulings/chapter-spaces';
import { ADDED_SOURCES, ANCHOR_NOTE, ANNOTATIONS, CHANGES, CONTINUES, CONVERT, RULED_TOTAL, S, VERDICT } from './rulings-soul-eater-not';

const NAME = '[rm99 apply-soul-eater-not]';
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

  // 1. the continue, released while the walk still reads it
  const cin = await readContinueRulingInput(selectAll, [S]);
  const cplan = planContinueRulings(cin, CONTINUES);
  const crow = cin.rows.find((r) => r.episode === 12);
  const walk = cin.walks.get(`${S}#12`);
  say('\n1. the continue (lib/continues.ts#planContinueRulings)');
  say(`  ep 12 stored: ${crow?.continue_chapter ?? 'null'} [${crow?.continue_kind ?? 'no kind'}] source ${crow?.continue_source ?? 'null'}`);
  say(`  stored note:  ${q(crow?.continue_note)}`);
  say(`  the walk today: ${walk ? `${walk.value} [${walk.kind}]${walk.stored ? '' : ' (nothing stored)'}` : 'not walked'}`);
  for (const p of cplan.positions) say(`  -> ${p.action.toUpperCase()}: ${Object.entries(p.set).map(([c, v]) => `${c} ${q(p.expect[c])} -> ${q(v)}`).join('; ')}; the next heal: ${p.afterHeal ? `${p.afterHeal.continue_chapter} [${p.afterHeal.continue_kind}]` : 'leaves it'} (on the walk as it stands then)`);
  for (const s of cplan.standing) say(`  STANDS ${s}`);
  for (const r of cplan.refused) say(`  REFUSED ${r}`);

  // 2. START, END, the sentence, the note's clause
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const plan = planResearchedChanges(input, CHANGES, { note: ANCHOR_NOTE });
  const a = input.anchors.find((x) => x.episode === 12);
  say('\n2. the position (lib/anchor-research-write.ts#planResearchedChanges)');
  say(`  ep 12 — stored: ${input.types.find((t) => t.number === 12)?.type ?? 'no row'} → proposed: no type change`);
  for (const p of plan.positions) {
    for (const [c, v] of Object.entries(p.set)) if (String(p.expect[c]) !== String(v)) say(`  ${c}: ${q(p.expect[c])} -> ${q(v)}`);
    say(`  gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`  HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  say(`  (stored note length ${a?.note?.length ?? 0})`);

  // 3. the divergence annotation's chapters
  const stored = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(stored, ANNOTATIONS);
  say('\n3. the annotation (lib/annotation-research-write.ts#planAnnotationCorrections)');
  for (const p of aplan.positions) say(`  ep ${p.episode} ${p.kind}: chapters ${q(p.expect.chapters)} -> ${q(p.set.chapters)}; note gains ' | ${ANNOTATIONS[0].words}'`);
  for (const s of aplan.standing) say(`  STANDS ${s}`);
  for (const r of aplan.refused) say(`  REFUSED ${r}`);

  // 4. the chapter rows and their sources
  const client = db as unknown as PositionClient;
  const rowsNow = (await readStored(client, [S])).filter((r) => r.episode === 12).sort((x, y) => x.seq - y.seq);
  const srcNow = (await readStoredReadFrom(client, [S])).filter((r) => r.episode === 12);
  const unconverted = rowsNow.filter((r) => r.chapter == null || !CONVERT.has(Number(r.chapter)));
  const list: PositionList = {
    series_id: S, episode: 12, watch_position: null,
    rows: rowsNow.map(({ id: _id, ...r }) => ({ ...r, chapter: r.chapter == null ? null : (CONVERT.get(Number(r.chapter)) ?? Number(r.chapter)), verdict: VERDICT })),
    read_from: [...srcNow.map(({ id: _id, series_id: _s, episode: _e, watch_position: _w, ...r }) => r), ...ADDED_SOURCES],
  };
  const wplan = await planWrite(client, [list]);
  say('\n4. the chapter rows (lib/episode-chapters-write.ts#planWrite)');
  say(`  stored: ${rowsNow.map(rowWords).join(' · ')}`);
  say(`  ruled:  ${list.rows.map(rowWords).join(' · ')}`);
  say(`  sources: ${srcNow.length} stored (${srcNow.map((r) => r.site).join(', ')}) -> ${list.read_from!.length} (+ ${ADDED_SOURCES.map((r) => r.site).join(', ')})`);
  if (unconverted.length) say(`  REFUSED a stored row outside the conversion table: ${unconverted.map(rowWords).join(', ')}`);
  for (const p of wplan.lists) say(`  plan: ${p.kind}${p.p8 ? ' (P8)' : ''}`);
  for (const r of wplan.refusedByP8 ?? []) say(`  REFUSED P8 ${r.list.series_id} ep ${r.list.episode}`);

  // 5. the ruled total (a map edit, read here; written by the heal)
  const space = CHAPTER_SPACE_OVERRIDES[S];
  const series = await selectAll<{ total_chapters: number | null; latest_known_chapters: number | null }>('series', 'total_chapters, latest_known_chapters', (x) => x.eq('id', S));
  say('\n5. the ruled total (N35, lib/rulings/chapter-spaces.ts)');
  say(`  series.total_chapters stored ${series[0]?.total_chapters}, latest_known_chapters ${series[0]?.latest_known_chapters}; the map holds ${space?.chapters ?? 'nothing'}; ruled ${RULED_TOTAL}${space?.chapters === RULED_TOTAL ? ' (the map is edited)' : ' (THE MAP IS NOT EDITED YET: no apply until it is)'}`);

  const refused = cplan.refused.length + plan.refused.length + plan.positions.filter((p) => p.held.length).length + aplan.refused.length + unconverted.length + (wplan.refusedByP8?.length ?? 0) + (space?.chapters === RULED_TOTAL ? 0 : 1);
  const hash = createHash('sha256').update([cplan.hash, plan.hash, aplan.hash, wplan.hash].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: continue ${cplan.changes} (${cplan.hash}), position ${plan.changes} (${plan.hash}), annotation ${aplan.positions.length} (${aplan.hash}), rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} list (${wplan.hash}); ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nTo write it, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm99/apply-soul-eater-not.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyContinueRulings({ client: db as unknown as AnchorWriteClient, plan: cplan, expectChanges: cplan.changes, expectPlan: cplan.hash, log });
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log });
  await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log });
  await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: rowsNow.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM99 call 96: soul-eater-not ep 12 re-based to the publisher\'s numbering', name: 'rm99 apply-soul-eater-not' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
