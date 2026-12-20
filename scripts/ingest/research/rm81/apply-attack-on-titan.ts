// RM81 wave 1, Attack on Titan: the entries of rulings-attack-on-titan.ts (P10; research/rm81/CURATION.md, my calls of
// 2026-12-20) as ONE package through the one writer of each table: the positions with ep 77's new `rearranged {117}`
// (lib/anchor-research-write.ts), the rearranged notes of eps 80 and 87 (lib/annotation-research-write.ts), and each
// changed sentence's chapter rows with their sources (lib/episode-chapters-write.ts). The live map edits (reviewed
// specials, related works) land in the same commit and are written by the heal; the dry run reads them against the
// stored rows. Built 2026-12-19 to a DRY RUN put to me; --apply only on my ruling of it.
//   --dry-run                     every plan, stored value first, every gate's answer and refusal, one hash, the apply line
//   --apply --expect-plan H       writes, in that order, only if the plans hash to H and nothing is refused or held
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-attack-on-titan.ts --dry-run
// Known today (read on the verifier's copy of the rows, 2026-12-19): the writer refuses ep 37's and ep 75's START and
// sentence, each a stored NULL a change cannot fill (anchor-research-write.ts's header), so the dry run prints no apply
// line until that writer can fill one. After an apply: `npm run heal` (the continues, the map edits), then the census.
import { createHash } from 'node:crypto';
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { annotationLines, applyResearchedPlan, planResearchedChanges, readResearchInput, type AnchorClient } from '../../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../../lib/annotation-research-write';
import { applyPlan, planWrite, readStored, rowWords, type PositionClient, type PositionList } from '../../lib/episode-chapters-write';
import { REVIEWED_NUMBERED_SPECIALS } from '../../lib/rulings/reviewed-specials';
import { relatedWorkRuling } from '../../lib/rulings/related-works';
import { ANNOTATIONS, CHANGES, CORRECTIONS, MAP_EDITS, NOTE, ROWS, S, sourcesOf } from './rulings-attack-on-titan';

const NAME = '[rm81 apply-attack-on-titan]';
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

  // 1. the positions and ep 77's new annotation
  const input = await readResearchInput(selectAll, [S], boundsFor);
  const plan = planResearchedChanges(input, CHANGES, { note: NOTE, annotations: ANNOTATIONS });
  say('\n1. the positions (lib/anchor-research-write.ts#planResearchedChanges)');
  for (const l of annotationLines(plan)) say(l);
  for (const p of plan.positions) {
    say(`  ep ${p.episode} — stored: ${p.type ?? 'no row'} → no type change; tier ${p.expect.source} -> ${p.set.source}`);
    for (const c of ['chapters_adapted', 'start_chapter', 'chapter', 'volume'] as const) if (String(p.expect[c]) !== String(p.set[c])) say(`    ${c}: ${q(p.expect[c])} -> ${q(p.set[c])}`);
    say(`    gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`    HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  const held = [...plan.positions, ...plan.firsts, ...plan.annotations].filter((p) => p.held.length).length;

  // 2. the stored rearranged rows' words (asks 14, 15)
  const storedAnn = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(storedAnn, CORRECTIONS);
  say('\n2. the annotations (lib/annotation-research-write.ts#planAnnotationCorrections)');
  for (const p of aplan.positions) say(`  ep ${p.episode} ${p.kind} [${p.expect.origin}]: chapters ${q(p.expect.chapters)} -> ${q(p.set.chapters)}; note gains ' | ${CORRECTIONS.find((c) => c.episode === p.episode)?.words}'`);
  for (const s of aplan.standing) say(`  STANDS ${s}`);
  for (const r of aplan.refused) say(`  REFUSED ${r}`);

  // 3. the chapter rows and their sources (R32)
  const client = db as unknown as PositionClient;
  const stored = await readStored(client, [S]);
  let unplaced = 0;
  const lists: PositionList[] = Object.entries(ROWS).map(([ep, rows]) => {
    const s = sourcesOf(Number(ep));
    for (const u of s.unplaced) { unplaced++; say(`  REFUSED ep ${ep}: a source no row could be made of (${u.index > 0 ? 'the verdict' : 'the verifier'}'s entry ${Math.abs(u.index)}): ${u.reason}`); }
    return { series_id: S, episode: Number(ep), watch_position: null, rows, read_from: s.entries };
  });
  const wplan = await planWrite(client, lists);
  say('\n3. the chapter rows (lib/episode-chapters-write.ts#planWrite)');
  for (const p of wplan.lists) {
    const now = stored.filter((r) => r.episode === p.list.episode).sort((a, b) => a.seq - b.seq);
    say(`  ep ${p.list.episode}: ${p.kind}${p.p8 ? ' (P8)' : ''}`);
    say(`    stored: ${now.length ? now.map((r) => `${rowWords(r)} [${r.written_by}]`).join(' · ') : 'no rows'}`);
    say(`    ruled:  ${p.list.rows.map(rowWords).join(' · ')} [manual]`);
    say(`    sources: ${p.storedReadFrom.length} stored -> ${p.list.read_from!.length} (${p.list.read_from!.map((r) => `${r.kind}${r.site ? ` ${r.site}` : ', no record'}${r.chapter != null ? ` ch ${r.chapter}` : ''}`).join(', ')})`);
  }
  const p8 = wplan.refusedByP8?.length ?? 0;
  for (const r of wplan.refusedByP8 ?? []) say(`  REFUSED P8 ${r.list.series_id} ep ${r.list.episode}`);

  // 4. the live maps of this commit, against the rows the heal writes from them
  say('\n4. the live maps (lib/rulings/; written by the heal)');
  let mapFaults = 0;
  const comps = await selectAll<{ series_id: string; anilist_id: number | null }>('series_components', 'series_id, anilist_id', (x) => x.eq('series_id', S));
  for (const k of MAP_EDITS.reviewedRemoved) {
    const id = Number(k.split(':')[1]);
    const inMap = REVIEWED_NUMBERED_SPECIALS.has(k), comp = comps.some((c) => Number(c.anilist_id) === id);
    if (inMap || comp) mapFaults++;
    say(`  reviewed-specials ${k} — map: ${inMap ? 'STILL HELD' : 'removed'}; a component carrying it: ${comp ? 'YES (the removal opens an audit hit)' : 'none'}`);
  }
  const wo = await selectAll<{ series_id: string; anilist_id: number | null; note: string | null }>('watch_order_entries', 'series_id, anilist_id, note', (x) => x.in('series_id', [...new Set(MAP_EDITS.relatedNotes.map((r) => r.series_id))]));
  for (const r of MAP_EDITS.relatedNotes) {
    const rule = relatedWorkRuling(r.series_id, r.anilist_id);
    const now = wo.filter((w) => w.series_id === r.series_id && Number(w.anilist_id) === r.anilist_id);
    say(`  related-works ${r.series_id} × ${r.anilist_id} (ask ${r.ask})`);
    say(`    stored: ${now.length ? now.map((w) => q(w.note)).join(' · ') : 'no row'}`);
    say(`    map:    ${q(rule?.note)}${now.length && now.every((w) => w.note === rule?.note) ? ' (stands)' : ' (the heal writes it)'}`);
    if ('needsSeries' in r) {
      const got = await selectAll<{ id: string }>('series', 'id', (x) => x.eq('id', r.needsSeries));
      if (!got.length) mapFaults++;
      say(`    the series ${r.needsSeries} in the database: ${got.length ? 'held' : 'ABSENT: the note may not say it is minted; revert this edit'}`);
    }
  }

  const refused = plan.refused.length + held + aplan.refused.length + unplaced + p8 + mapFaults;
  const hash = createHash('sha256').update([plan.hash, aplan.hash, wplan.hash].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: positions ${plan.changes} (${plan.hash}; ${plan.annotations.length} new annotation), annotations ${aplan.positions.length} (${aplan.hash}), rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} lists (${wplan.hash}); ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nTo write it, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-attack-on-titan.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  const log = (s: string) => say(s);
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log });
  await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log });
  await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: stored.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: 'RM81 wave 1: attack-on-titan rows of the curated positions', name: 'rm81 apply-attack-on-titan' });
  say(`${NAME} written; next: npm run heal, then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
