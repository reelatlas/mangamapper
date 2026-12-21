// RM81 wave 1 (my call of 2026-12-20): The Promised Neverland's package, the entries of rulings-the-promised-neverland.ts
// (P10), as ONE plan through the one writer of each table: ep 15's END, START and sentence, ep 22's sentence and the two
// new annotations (rearranged {71, 72} on 15, partial {171} on 22) through lib/anchor-research-write.ts; rows 16-19's
// divergence corrected through lib/annotation-research-write.ts; ep 15's list and ep 22's tail with their sources
// through lib/episode-chapters-write.ts (the sources read from the verdict by lib/read-from#readFromOfVerdict). What is
// held, and where a writer refuses: the head of the rulings file. Built 2026-12-20 to a DRY RUN put to me; --apply only
// on my ruling of it.
//   --dry-run                     prints every plan, stored first, every refusal, one hash over the plans and the apply line
//   --apply --expect-plan H       writes, in that order, only if the plans hash to H and nothing is refused or held
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-the-promised-neverland.ts --dry-run
// After it: `npm run heal` (the continues), then the census.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, finishRun, selectAll, startRun } from '../lib/db';
import { boundsFor } from '../lib/anchors';
import { annotationLines, applyResearchedPlan, planResearchedChanges, readResearchInput, type AnchorClient } from '../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../lib/annotation-research-write';
import type { ReadFromEntry } from '../lib/episode-chapters';
import { applyPlan, planWrite, readStored, readStoredReadFrom, rowWords, type PositionClient, type PositionList } from '../lib/episode-chapters-write';
import { readFromOfVerdict } from '../lib/read-from/from-verdict';
import { ANNOTATIONS, CHANGES, LISTS, NEW_ANNOTATIONS, S, TAIL, VERDICT } from './rm81-rulings-the-promised-neverland';

const NAME = '[rm81 apply-the-promised-neverland]';
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const say = (s = '') => console.log(s);
type Verdict = { rulings: { ask: number; sources: unknown[] }[] };
const verdict = JSON.parse(readFileSync(fileURLToPath(new URL('../research/rm81/out/the-promised-neverland.json', import.meta.url)), 'utf8')) as Verdict; // P34: moved to history 2026-12-20, never run; the verdict stays in research/rm81/out/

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

  // 1. eps 15 and 22: the positions and the new annotations (asks 2 and 6)
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const plan = planResearchedChanges(input, CHANGES, { annotations: NEW_ANNOTATIONS });
  say('\n1. the positions and new annotations (lib/anchor-research-write.ts#planResearchedChanges)');
  for (const ep of [15, 22]) {
    const a = input.anchors.find((x) => x.episode === ep);
    say(`  ep ${ep} — stored: ${input.types.find((t) => t.number === ep)?.type ?? 'no row'}; END ${a?.chapter ?? 'none'}, START ${a?.start_chapter ?? 'null'}, sentence ${q(a?.chapters_adapted)}, vol ${a?.volume ?? 'null'} [${a?.source ?? 'no position'}] → proposed: no type change`);
  }
  for (const l of annotationLines(plan)) say(l);
  for (const p of plan.positions) {
    say(`  ep ${p.episode}:`);
    for (const [c, v] of Object.entries(p.set)) if (String(p.expect[c]) !== String(v)) say(`    ${c}: ${q(p.expect[c])} -> ${q(v)}`);
    say(`    gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`    HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  const held = [...plan.positions, ...plan.annotations].filter((p) => p.held.length).length;

  // 2. rows 16-19's divergence (ask 3)
  const stored = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(stored, ANNOTATIONS);
  say('\n2. the divergence on rows 16-19 (lib/annotation-research-write.ts#planAnnotationCorrections)');
  for (const c of ANNOTATIONS) {
    const r = stored.find((x) => x.episode === c.episode && x.kind === c.kind);
    say(`  ep ${c.episode} ${c.kind} — stored: chapters ${q(r?.chapters)}, origin ${r?.origin ?? 'no row'}, note ${q(r?.note)}`);
  }
  for (const p of aplan.positions) say(`  -> ep ${p.episode}: chapters ${q(p.expect.chapters)} -> ${q(p.set.chapters)}; the note gains its clause after ' | '`);
  say(`  the clause: ${q(ANNOTATIONS[0].words)}`);
  for (const s of aplan.standing) say(`  STANDS ${s}`);
  for (const r of aplan.refused) say(`  REFUSED ${r}`);

  // 3. the chapter rows and their sources: ep 15's list (ask 2), ep 22's tail (ask 6)
  const client = db as unknown as PositionClient;
  const rowsNow = await readStored(client, [S]);
  const srcNow = await readStoredReadFrom(client, [S]);
  const refusals: string[] = [];
  const sourcesOf = (ask: number, ep: number, chapter: number | null): ReadFromEntry[] => {
    const got = readFromOfVerdict(verdict.rulings.find((r) => r.ask === ask)?.sources ?? [], { writtenBy: 'manual', verdict: VERDICT });
    for (const u of got.unplaced) refusals.push(`ep ${ep} source ${u.index}: ${u.reason}`);
    for (const p of got.placed) if (p.noRecordHost) say(`  ep ${ep} source ${p.index}: no record names ${p.noRecordHost} (written as it is; the census lists it, R32)`);
    return got.entries.map((e) => ({ ...e, chapter }));
  };
  const lists: PositionList[] = LISTS.map((l) => ({ series_id: S, episode: l.episode, watch_position: null, rows: l.rows, read_from: sourcesOf(l.ask, l.episode, null) }));
  const at22 = rowsNow.filter((r) => r.episode === TAIL.episode && r.watch_position == null).sort((x, y) => x.seq - y.seq);
  const writers22 = [...new Set(at22.map((r) => r.written_by))];
  if (!at22.length) refusals.push(`ep ${TAIL.episode}: no stored list to carry the tail; a list of ${TAIL.chapter} alone is not the episode's. Curate`);
  else if (writers22.length !== 1 || writers22[0] !== 'manual') refusals.push(`ep ${TAIL.episode}: the stored rows are ${writers22.join(', ')}'s; a manual tail added to them is a P8 question. Curate`);
  else if (at22.some((r) => r.chapter === TAIL.chapter)) say(`  ep ${TAIL.episode}: the stored list already holds ${TAIL.chapter}; nothing added`);
  else {
    const carried = at22.map(({ id: _id, ...r }) => r);
    const src22 = srcNow.filter((r) => r.episode === TAIL.episode && r.watch_position == null).map(({ id: _id, series_id: _s, episode: _e, watch_position: _w, ...r }) => r);
    lists.push({ series_id: S, episode: TAIL.episode, watch_position: null, rows: [...carried, TAIL.row(Math.max(...carried.map((r) => r.seq)) + 1)], read_from: [...src22, ...sourcesOf(TAIL.ask, TAIL.episode, TAIL.chapter)] });
  }
  const wplan = await planWrite(client, lists);
  say('\n3. the chapter rows (lib/episode-chapters-write.ts#planWrite)');
  for (const p of wplan.lists) {
    const now = rowsNow.filter((r) => r.episode === p.list.episode).sort((x, y) => x.seq - y.seq);
    say(`  ep ${p.list.episode}: ${p.kind}${p.p8 ? ' (P8)' : ''}`);
    say(`    stored: ${now.length ? now.map((r) => `${rowWords(r)} [${r.written_by}]`).join(' · ') : 'no rows'}`);
    say(`    ruled:  ${p.list.rows.map(rowWords).join(' · ')} [${[...new Set(p.list.rows.map((r) => r.written_by))].join(', ')}]`);
    say(`    sources: ${p.storedReadFrom.length} stored -> ${p.list.read_from!.length} (${p.list.read_from!.map((r) => `${r.site ?? 'no record'} ${r.kind}/${r.tells ?? 'not said'}${r.chapter != null ? ` ch ${r.chapter}` : ''}`).join(', ')})`);
  }
  for (const r of refusals) say(`  REFUSED ${r}`);
  for (const r of wplan.refusedByP8 ?? []) say(`  REFUSED P8 ${r.list.series_id} ep ${r.list.episode}`);

  const refused = plan.refused.length + held + aplan.refused.length + refusals.length + (wplan.refusedByP8?.length ?? 0);
  const hash = createHash('sha256').update([plan.hash, aplan.hash, wplan.hash].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: positions ${plan.changes} (${plan.hash}; ${plan.annotations.length} new annotations), corrections ${aplan.positions.length} (${aplan.hash}), rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} lists (${wplan.hash}); ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nTo write it, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-the-promised-neverland.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, review: true, log });
  await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log });
  await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: rowsNow.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM81 wave 1: the-promised-neverland ep 15 rows, ep 22 tail', name: 'rm81 apply-the-promised-neverland' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
