// Batch 26 wave 1, the follow-ups (RM89): my rulings of 2026-12-16 (call 47), the items in rulings-w1-followups.ts (P10),
// ruled to a DRY RUN; --apply only on my ruling of that dry run. Every item through the lib's writer for its kind (P2):
//   an anchor's note or continue_note   lib/anchor-research-write.ts#planNoteAppends / applyNoteAppends (appended after
//                                       ' | ', never written over; held to the stored words it corrects)
//   an annotation's chapters and note   lib/annotation-research-write.ts (the same kind; held to the row as read; the
//                                       gate, annotationProblem, asked at the plan and at the apply)
//   a kind that must not stand          A45: the entry this dry run prints goes into lib/rulings/retired-annotations.ts on
//                                       my ruling, and the healer (assert-overrides) removes the row; --apply refuses
//                                       while an entry is missing, and deletes nothing itself
//   an anchor A1 forbids                A6's deletion: lib/anchor-research-write.ts#planAnchorDeletions (a filler row
//                                       only, every column held as read)
// No continue is written (C2: the walk derives it; apply-batch: a continue on a row the same apply deletes lands
// nothing). For B the dry run prints the coverage walk on the series as stored and with ep 12's anchor taken out, read
// through lib/coverage.ts (read only). An item marked FOR SEAN is printed with its options and is not in the plan.
// The recap is one block an item: the series and episode, the field, the stored words whole, the proposed words whole,
// one line of why with its source.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1-followups.ts --dry-run
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
import { createHash } from 'node:crypto';
import { db, selectAll } from '../../lib/db';
import { applyAnchorDeletions, applyNoteAppends, planAnchorDeletions, planNoteAppends, type AnchorWriteClient, type DeletableAnchor } from '../../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../../lib/annotation-research-write';
import { isAnnotationRetired } from '../../lib/rulings/retired-annotations';
import { ENTRIES as STANDING } from '../../lib/rulings/standing-annotations';
import { ANCHOR_SUPPRESSED } from '../../lib/rulings/anchor-suppressed';
import { buildCoverage, kindFor, walkContinue, type CoverageAnchor, type CoverageAnnotation } from '../../lib/coverage';
import { B26, FOLLOWUPS, type AnnotationItem, type DeleteItem, type FollowupItem, type NoteItem, type RetireItem } from './rulings-w1-followups';
import { readMode } from './w1-common';

const NAME = '[batch26 apply-w1-followups]';
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const k = (sid: string, ep: number) => `${sid}#${ep}`;

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const of = <T extends FollowupItem['kind']>(kind: T) => FOLLOWUPS.filter((i): i is Extract<FollowupItem, { kind: T }> => i.kind === kind);
  const notes = of('note') as NoteItem[], anns = of('annotation') as AnnotationItem[], retires = of('retire') as RetireItem[], dels = of('delete') as DeleteItem[];
  const ids = [...new Set(FOLLOWUPS.map((i) => i.series))].sort();

  const anchors = await selectAll<DeletableAnchor & CoverageAnchor>('chapter_anchors', 'series_id, episode, chapter, start_chapter, chapters_adapted, volume, source, note, continue_chapter, continue_kind, continue_note, continue_source', (x) => x.in('series_id', ids).order('series_id').order('episode'));
  const types = await selectAll<{ series_id: string; number: number; type: string | null }>('episodes', 'series_id, number, type', (x) => x.in('series_id', ids).order('series_id').order('number'));
  const stored = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.in('series_id', ids).order('series_id').order('episode'));
  const anchorAt = new Map(anchors.map((a) => [k(a.series_id, a.episode), a]));
  const typeAt = new Map(types.map((t) => [k(t.series_id, t.number), t.type]));
  const annAt = (sid: string, ep: number, kind: string) => stored.find((s) => s.series_id === sid && s.episode === ep && s.kind === kind);

  const delPlan = planAnchorDeletions({ anchors, types }, dels.map((d) => ({ series_id: d.series, episode: d.episode, rule: d.rule, why: d.why })));
  const deleting = new Set(delPlan.positions.map((p) => k(p.series_id, p.episode)));
  const notePlan = planNoteAppends(anchors, notes.map((n) => ({ series_id: n.series, episode: n.episode, field: n.field, untrue: n.untrue, words: n.words, why: n.why })), deleting);
  const annPlan = planAnnotationCorrections(stored, anns.map((a) => ({ series_id: a.series, episode: a.episode, kind: a.annotation, untrue: a.untrue, chapters: a.chapters, words: a.words, why: a.why })));
  // A45: a retirement is planned while its row stands; its lib entry lands on my ruling (the header)
  const retPlan = retires.map((r) => {
    const row = annAt(r.series, r.episode, r.annotation);
    const collides = STANDING.some((e) => e.seriesId === r.series && e.value.some((v) => v.kind === r.annotation && v.episodes.includes(r.episode)));
    return { r, row, collides, inLib: isAnnotationRetired(r.series, r.episode, r.annotation) };
  });
  const retiring = retPlan.filter((x) => x.row && !x.collides);
  const refused = [...delPlan.refused, ...notePlan.refused, ...annPlan.refused, ...retPlan.filter((x) => x.collides).map((x) => `${x.r.series} ep ${x.r.episode} ${x.r.annotation}: a standing T26 ruling holds the kind; update that entry, never retire it (apply-batch's A45 trap)`)];
  const standing = [...delPlan.standing, ...notePlan.standing, ...annPlan.standing, ...retPlan.filter((x) => !x.row).map((x) => `${x.r.series} ep ${x.r.episode} ${x.r.annotation}: no row stands; nothing to retire`)];
  const changes = delPlan.positions.length + notePlan.positions.length + annPlan.positions.length + retiring.length;
  const hash = createHash('sha256').update(JSON.stringify([delPlan.hash, notePlan.hash, annPlan.hash, retiring.map((x) => [x.r.series, x.r.episode, x.r.annotation, x.row!.chapters, x.row!.note])])).digest('hex').slice(0, 12);

  // ---- the recap: one block an item
  console.log(`${NAME} ${FOLLOWUPS.length} items (rulings-w1-followups.ts) on ${ids.length} series${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  const typeLine = (sid: string, ep: number) => `[stored type ${typeAt.get(k(sid, ep)) ?? 'no row'}]`;
  const planned = (line: string) => console.log(`  plan: ${line}`);
  for (const i of FOLLOWUPS) {
    console.log('');
    if (i.kind === 'note') {
      const a = anchorAt.get(k(i.series, i.episode));
      const p = notePlan.positions.find((x) => x.series_id === i.series && x.episode === i.episode && x.field === i.field);
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · chapter_anchors.${i.field} ${typeLine(i.series, i.episode)}`);
      console.log(`  stored:   ${q(a?.[i.field])}`);
      console.log(`  proposed: ${q(p ? p.set[i.field] : a?.[i.field])}`);
      console.log(`  corrects: ${q(i.untrue)}`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      planned(p ? 'APPEND' : [...notePlan.standing, ...notePlan.refused].filter((s) => s.startsWith(`${i.series} ep ${i.episode} ${i.field}`)).join('; '));
    } else if (i.kind === 'annotation') {
      const s = annAt(i.series, i.episode, i.annotation);
      const p = annPlan.positions.find((x) => x.series_id === i.series && x.episode === i.episode && x.kind === i.annotation);
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · episode_annotations ${i.annotation} (origin ${s?.origin ?? '·'}) ${typeLine(i.series, i.episode)}`);
      console.log(`  stored chapters:   ${q(s?.chapters)}`);
      console.log(`  stored note:       ${q(s?.note)}`);
      console.log(`  proposed chapters: ${q(p ? p.set.chapters : i.chapters)}${s && s.chapters === i.chapters ? ' (as stored)' : ''}`);
      console.log(`  proposed note:     ${q(p ? p.set.note : s?.note)}`);
      console.log(`  corrects: ${q(i.untrue)}`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      planned(p ? 'CORRECT (same kind)' : [...annPlan.standing, ...annPlan.refused].filter((x) => x.startsWith(`${i.series} ep ${i.episode} ${i.annotation}`)).join('; '));
    } else if (i.kind === 'retire') {
      const x = retPlan.find((y) => y.r === i)!;
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · episode_annotations ${i.annotation} (origin ${x.row?.origin ?? '·'}) ${typeLine(i.series, i.episode)}`);
      console.log(`  stored chapters:   ${q(x.row?.chapters)}`);
      console.log(`  stored note:       ${q(x.row?.note)}`);
      console.log(`  proposed: no ${i.annotation} row (A45: the kind no longer stands on ep ${i.episode})`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      console.log(`  the A45 entry, into lib/rulings/retired-annotations.ts on my ruling (${x.inLib ? 'in the lib today' : 'NOT in the lib today'}):`);
      console.log(`    { seriesId: '${i.series}', ruleId: 'A45', value: { episodes: [${i.episode}], kind: '${i.annotation}' }, reason: ${JSON.stringify(`${B26}: ${i.why}`)}, ruledBy: 'Sean', ruledOn: '2026-12-16', cite: ['scripts/ingest/research/batch26/${i.source.split(' ')[0]}', 'scripts/ingest/research/batch26/dry/stale-notes-w1.txt'] },`);
      planned(x.collides ? 'REFUSED (a standing T26 ruling)' : x.row ? 'RETIRE (the healer removes the row once the entry is in the lib)' : 'STANDS (no row)');
    } else if (i.kind === 'delete') {
      const a = anchorAt.get(k(i.series, i.episode));
      const p = delPlan.positions.find((x) => x.series_id === i.series && x.episode === i.episode);
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · chapter_anchors (the whole row) ${typeLine(i.series, i.episode)}`);
      console.log(`  stored:   ${a ? `START ${a.start_chapter ?? '·'}, END ${a.chapter}, volume ${a.volume ?? '·'}, source ${a.source}, chapters_adapted ${q(a.chapters_adapted)}, continue ${a.continue_chapter ?? '·'} [kind ${a.continue_kind ?? 'none'}, source ${a.continue_source ?? 'none'}], continue_note ${q(a.continue_note)}, note ${q(a.note)}` : 'no anchor'}`);
      console.log(`  proposed: no anchor on ep ${i.episode} (A6's deletion; ${i.rule}); no continue written (C2)`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      planned(p ? 'DELETE' : [...delPlan.standing, ...delPlan.refused].filter((x) => x.startsWith(`${i.series} ep ${i.episode}`)).join('; '));
      // the continue the walk derives, as stored and with this anchor taken out (read only; lib/coverage.ts)
      const [srow] = await selectAll<{ status: string; mapping_mode: string | null }>('series', 'status, mapping_mode', (x) => x.eq('id', i.series));
      const own = anchors.filter((x) => x.series_id === i.series);
      const anns = stored.filter((x) => x.series_id === i.series) as unknown as CoverageAnnotation[];
      const typeOf = (n: number) => typeAt.get(k(i.series, n)) ?? undefined;
      console.log(`  the walk (C2) on the series' canon and mixed rows (mapping_mode ${srow?.mapping_mode ?? 'chapter'}${srow?.mapping_mode === 'loose' ? ': heal-coverage-continues skips a loose series (A40), so the walk is read here, not stored' : ''}):`);
      for (const [label, rows] of [['as stored', own], [`ep ${i.episode}'s anchor taken out`, own.filter((x) => x.episode !== i.episode)]] as const) {
        const index = buildCoverage(rows, anns, typeOf, { suppressed: ANCHOR_SUPPRESSED[i.series] ?? [] });
        const last = index.rows[index.rows.length - 1];
        const said = index.rows.map((row) => { const w = walkContinue(row, index, { finale: srow?.status === 'finished' && row === last, unit: 'ch' }); return `ep ${row.episode} END ${row.chapter} → ${w.value} [${kindFor(w)}${w.stored ? '' : ', derived, not stored'}] (stored ${row.continue_chapter ?? '·'})`; });
        console.log(`    ${label}: ${said.join('; ') || 'no canon or mixed row'}`);
      }
    } else {
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · ${i.field} ${typeLine(i.series, i.episode)} — FOR SEAN, not in the plan`);
      if (i.field.startsWith('episode_annotations')) {
        const kind = i.field.split(' ')[1].replace(/,$/, '');
        const s = annAt(i.series, i.episode, kind);
        console.log(`  stored chapters: ${q(s?.chapters)}`);
        console.log(`  stored note:     ${q(s?.note)}`);
      }
      i.options.forEach((o, n) => console.log(`  option ${n + 1}: ${o}`));
      console.log(`  why it is not settled: ${i.why} (source: ${i.source})`);
    }
  }

  const forSean = FOLLOWUPS.filter((i) => i.kind === 'for_sean');
  console.log(`\n${NAME} ${changes} changes: deletions ${delPlan.positions.length}, note appends ${notePlan.positions.length}, annotation corrections ${annPlan.positions.length}, retirements (A45) ${retiring.length}; ${standing.length} already standing; ${refused.length} refused; ${forSean.length} for Sean, not in the plan`);
  for (const s of standing) console.log(`  STANDS ${s}`);
  for (const r of refused) console.log(`  REFUSED ${r}`);
  for (const f of forSean) console.log(`  FOR SEAN [${f.item}] ${f.series} ep ${f.episode}`);
  console.log(`  plan ${hash}`);
  if (mode.mode === 'dry') {
    const missing = retiring.filter((x) => !x.inLib);
    console.log(refused.length ? '\nNo apply line: every refusal is curated first (P10), then the dry run is read again.' : `\nTo write them, on my ruling only${missing.length ? ` (after the A45 entries above, ${missing.length}, are in lib/rulings/retired-annotations.ts)` : ''}: npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1-followups.ts --apply --expect-changes ${changes} --expect-plan ${hash}`);
    return;
  }
  if (refused.length) throw new Error(`${refused.length} refused: curate them and dry-run again. Nothing written`);
  if (changes !== mode.expectChanges || hash !== mode.expectPlan) throw new Error(`the plan is ${changes} changes, ${hash}; the run expected ${mode.expectChanges}, ${mode.expectPlan}. Dry-run again. Nothing written`);
  const missing = retiring.filter((x) => !isAnnotationRetired(x.r.series, x.r.episode, x.r.annotation));
  if (missing.length) throw new Error(`${missing.length} A45 entries are not in lib/rulings/retired-annotations.ts (${missing.map((x) => `${x.r.series} ep ${x.r.episode} ${x.r.annotation}`).join(', ')}): add them first. Nothing written`);
  const log = (s: string) => console.log(s);
  const a = await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: annPlan, log });
  const n = await applyNoteAppends({ client: db as unknown as AnchorWriteClient, plan: notePlan, log });
  const d = await applyAnchorDeletions({ client: db as unknown as AnchorWriteClient, plan: delPlan, log });
  console.log(`${NAME} wrote ${a} annotation corrections, ${n} note appends, ${d} deletions; ${retiring.length} retirements are the healer's (npm run heal)`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
