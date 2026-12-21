// RM81 wave 1 (my call of 2026-12-20): Demon Slayer's package, the entries of rulings-demon-slayer-kimetsu-no-yaiba.ts
// (P10), as ONE plan through the one writer of each table: ep 33's END, START and sentence (lib/anchor-research-write.ts),
// ep 27's annotation words (lib/annotation-research-write.ts), and ep 33's chapter rows with their sources
// (lib/episode-chapters-write.ts, the sources read from the verdict by lib/read-from#readFromOfVerdict). The standing
// annotation's map entry (lib/rulings/standing-annotations.ts) is edited in the same commit and read back here; the heal's
// assert-overrides writes it. What is held, and where a writer refuses: the head of the rulings file. Built 2026-12-20 to
// a DRY RUN put to me; --apply only on my ruling of it.
//   --dry-run                     prints every plan, stored first, every refusal, one hash over the plans and the apply line
//   --apply --expect-plan H       writes, in that order, only if the plans hash to H and nothing is refused or held
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-demon-slayer-kimetsu-no-yaiba.ts --dry-run
// After it: `npm run heal` (the annotation's map entry, the continues), then the census.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, finishRun, selectAll, startRun } from '../lib/db';
import { boundsFor } from '../lib/anchors';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, type AnchorClient } from '../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../lib/annotation-research-write';
import { applyPlan, planWrite, readStored, rowWords, type PositionClient, type PositionList } from '../lib/episode-chapters-write';
import { readFromOfVerdict } from '../lib/read-from/from-verdict';
import { ENTRIES as STANDING } from '../lib/rulings/standing-annotations';
import { ANNOTATIONS, CHANGES, LISTS, S, STANDING_NOTE, VERDICT } from './rm81-rulings-demon-slayer-kimetsu-no-yaiba';

const NAME = '[rm81 apply-demon-slayer-kimetsu-no-yaiba]';
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const say = (s = '') => console.log(s);
type Verdict = { rulings: { ask: number; sources: { url?: string; lineage?: string }[] }[] };
const verdict = JSON.parse(readFileSync(fileURLToPath(new URL('../research/rm81/out/demon-slayer-kimetsu-no-yaiba.json', import.meta.url)), 'utf8')) as Verdict; // P34: moved to history 2026-12-20, never run; the verdict stays in research/rm81/out/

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

  // 1. ep 33's position (ask 2)
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const plan = planResearchedChanges(input, CHANGES);
  const a = input.anchors.find((x) => x.episode === 33);
  say('\n1. the position (lib/anchor-research-write.ts#planResearchedChanges)');
  say(`  ep 33 — stored: ${input.types.find((t) => t.number === 33)?.type ?? 'no row'}; END ${a?.chapter ?? 'none'}, START ${a?.start_chapter ?? 'null'}, sentence ${q(a?.chapters_adapted)}, vol ${a?.volume ?? 'null'} [${a?.source ?? 'no position'}] → proposed: no type change`);
  for (const p of plan.positions) {
    for (const [c, v] of Object.entries(p.set)) if (String(p.expect[c]) !== String(v)) say(`    ${c}: ${q(p.expect[c])} -> ${q(v)}`);
    say(`    gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`    HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  const held = plan.positions.filter((p) => p.held.length).length;

  // 2. ep 27's annotation words (ask 1): the stored row, then its map entry
  const stored = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(stored, ANNOTATIONS);
  say('\n2. the annotation (lib/annotation-research-write.ts#planAnnotationCorrections)');
  for (const c of ANNOTATIONS) {
    const r = stored.find((x) => x.episode === c.episode && x.kind === c.kind);
    say(`  ep ${c.episode} ${c.kind} — stored: chapters ${q(r?.chapters)}, origin ${r?.origin ?? 'no row'}, note ${q(r?.note)}`);
  }
  for (const p of aplan.positions) say(`  -> note gains ' | ${ANNOTATIONS.find((c) => c.episode === p.episode)!.words}'`);
  for (const s of aplan.standing) say(`  STANDS ${s}`);
  for (const r of aplan.refused) say(`  REFUSED ${r}`);
  const entry = STANDING.find((e) => e.seriesId === S)?.value.find((v) => v.kind === 'loose_parallel' && v.episodes.includes(27));
  const mapEdited = !!entry && entry.note.includes(STANDING_NOTE.ruled) && !entry.note.includes(STANDING_NOTE.untrue);
  say(`  the map entry (lib/rulings/standing-annotations.ts): ${mapEdited ? `holds ${q(STANDING_NOTE.ruled)}; the heal's assert-overrides writes it` : 'NOT EDITED: no apply until it is'}`);

  // 3. ep 33's chapter rows and their sources (ask 2)
  const client = db as unknown as PositionClient;
  const rowsNow = await readStored(client, [S]);
  let unplaced = 0;
  const lists: PositionList[] = LISTS.map((l) => {
    const sources = (verdict.rulings.find((r) => r.ask === l.ask)?.sources ?? []).map((s) => {
      const d = l.dissent.find((x) => x.url === s.url);
      return d ? { ...s, lineage: `${s.lineage}; ${d.words}` } : s;
    });
    const got = readFromOfVerdict(sources, { writtenBy: 'manual', verdict: VERDICT });
    for (const u of got.unplaced) { unplaced++; say(`  REFUSED ep ${l.episode} source ${u.index}: ${u.reason}`); }
    for (const p of got.placed) if (p.noRecordHost) say(`  ep ${l.episode} source ${p.index}: no record names ${p.noRecordHost} (written as it is; the census lists it, R32)`);
    return { series_id: S, episode: l.episode, watch_position: null, rows: l.rows, read_from: got.entries };
  });
  const wplan = await planWrite(client, lists);
  say('\n3. the chapter rows (lib/episode-chapters-write.ts#planWrite)');
  for (const p of wplan.lists) {
    const now = rowsNow.filter((r) => r.episode === p.list.episode).sort((x, y) => x.seq - y.seq);
    say(`  ep ${p.list.episode}: ${p.kind}${p.p8 ? ' (P8)' : ''}`);
    say(`    stored: ${now.length ? now.map((r) => `${rowWords(r)} [${r.written_by}]`).join(' · ') : 'no rows'}`);
    say(`    ruled:  ${p.list.rows.map(rowWords).join(' · ')} [manual]`);
    say(`    sources: ${p.storedReadFrom.length} stored -> ${p.list.read_from!.length} (${p.list.read_from!.map((r) => `${r.site ?? 'no record'} ${r.kind}/${r.tells ?? 'not said'}`).join(', ')})`);
  }
  for (const r of wplan.refusedByP8 ?? []) say(`  REFUSED P8 ${r.list.series_id} ep ${r.list.episode}`);

  const refused = plan.refused.length + held + aplan.refused.length + unplaced + (wplan.refusedByP8?.length ?? 0) + (mapEdited ? 0 : 1);
  const hash = createHash('sha256').update([plan.hash, aplan.hash, wplan.hash, JSON.stringify(entry ?? null)].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: position ${plan.changes} (${plan.hash}), annotation ${aplan.positions.length} (${aplan.hash}), rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} list (${wplan.hash}); ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nTo write it, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-demon-slayer-kimetsu-no-yaiba.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log });
  await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log });
  await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: rowsNow.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM81 wave 1: demon-slayer-kimetsu-no-yaiba ep 33 rows', name: 'rm81 apply-demon-slayer-kimetsu-no-yaiba' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
