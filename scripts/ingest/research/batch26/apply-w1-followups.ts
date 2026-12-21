// Batch 26 wave 1, the follow-ups (RM89): my rulings of 2026-12-16 (call 47), the items in rulings-w1-followups.ts (P10),
// ruled to a dry run; 22 changes applied 2026-12-16 on my call 56, plan 91a30543dfef (docs/changelog.md §12.172). What decides is the lib's, where a test reaches it
// (lib/research-corrections.ts: the plan of every part, the A45 hold, the T26 collision, the count and the hash, the
// order of the writes); this script reads the rows, hands the map's items over and prints the recap:
//   an anchor's note or continue_note   lib/anchor-research-write.ts#planNoteCorrections (appended after ' | ', never
//                                       written over; held to the stored words it corrects and the values it rests on;
//                                       P8 on a derivation-tier row)
//   an annotation's chapters and note   lib/annotation-research-write.ts (the same kind; held to the row as read; a
//                                       ruling-origin row refused; the gate asked at the plan and at the apply)
//   a kind that must not stand          A45: the entry this dry run prints goes into lib/rulings/retired-annotations.ts on
//                                       my ruling, and the heal removes the row; --apply refuses while one is missing
//   an anchor A1 forbids                lib/anchor-research-write.ts#planAnchorDeletions (no item of this map today)
// No continue is written (C2). An item marked FOR SEAN is printed with its options and is not in the plan. The recap is
// one block an item: the series and episode, the field, the stored words whole, the proposed words whole, one line of
// why with its source.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1-followups.ts --dry-run
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
import { db, selectAll } from '../../lib/db';
import type { AnchorWriteClient } from '../../lib/anchor-research-write';
import type { AnnotationClient } from '../../lib/annotation-research-write';
import { applyCorrections, correctionItemsOf, correctionsApplyFlags, planCorrections, readCorrectionInput, retirementsMissing } from '../../lib/research-corrections';
import { isAnnotationRetired } from '../../lib/rulings/retired-annotations';
import { B26, FOLLOWUPS } from './rulings-w1-followups';
import { readMode } from './w1-common';

const NAME = '[batch26 apply-w1-followups]';
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const k = (sid: string, ep: number) => `${sid}#${ep}`;

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const ids = [...new Set(FOLLOWUPS.map((i) => i.series))].sort();
  const input = await readCorrectionInput(selectAll, ids); // the lib's standing T26 map
  const { anchors, types, annotations: stored } = input;
  const anchorAt = new Map(anchors.map((a) => [k(a.series_id, a.episode), a]));
  const typeAt = new Map(types.map((t) => [k(t.series_id, t.number), t.type]));
  const annAt = (sid: string, ep: number, kind: string) => stored.find((s) => s.series_id === sid && s.episode === ep && s.kind === kind);

  const plan = planCorrections(input, correctionItemsOf(FOLLOWUPS));
  const said = (prefix: string) => plan.standing.concat(plan.refused).filter((x) => x.startsWith(prefix)).join('; ');

  // ---- the recap: one block an item
  console.log(`${NAME} ${FOLLOWUPS.length} items (rulings-w1-followups.ts) on ${ids.length} series${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  const typeLine = (sid: string, ep: number) => `[stored type ${typeAt.get(k(sid, ep)) ?? 'no row'}]`;
  const planned = (line: string) => console.log(`  plan: ${line}`);
  for (const i of FOLLOWUPS) {
    console.log('');
    if (i.kind === 'note') {
      const a = anchorAt.get(k(i.series, i.episode));
      const p = plan.notes.positions.find((x) => x.series_id === i.series && x.episode === i.episode && x.field === i.field);
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · chapter_anchors.${i.field} (source ${a?.source ?? '·'}) ${typeLine(i.series, i.episode)}`);
      console.log(`  stored:   ${q(a?.[i.field])}`);
      console.log(`  proposed: ${q(p ? p.set[i.field] : a?.[i.field])}`);
      console.log(`  corrects: ${q(i.untrue)}`);
      console.log(`  rests on: ${i.restsOn.length ? i.restsOn.map((c) => `${c} ${q(a?.[c])}`).join(', ') + ' (held as read)' : 'none of this row\'s values'}`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      planned(p ? `APPEND (tier ${a?.source}: no move)` : said(`${i.series} ep ${i.episode} ${i.field}`));
    } else if (i.kind === 'annotation') {
      const s = annAt(i.series, i.episode, i.annotation);
      const p = plan.annotations.positions.find((x) => x.series_id === i.series && x.episode === i.episode && x.kind === i.annotation);
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · episode_annotations ${i.annotation} (origin ${s?.origin ?? '·'}) ${typeLine(i.series, i.episode)}`);
      console.log(`  stored chapters:   ${q(s?.chapters)}`);
      console.log(`  stored note:       ${q(s?.note)}`);
      console.log(`  proposed chapters: ${q(p ? p.set.chapters : i.chapters)}${s && s.chapters === i.chapters ? ' (as stored)' : ''}`);
      console.log(`  proposed note:     ${q(p ? p.set.note : s?.note)}`);
      console.log(`  corrects: ${q(i.untrue)}`);
      const pos = anchorAt.get(k(i.series, i.episode));
      console.log(`  rests on: ${i.restsOn.length ? i.restsOn.map((c) => `ep ${i.episode}'s ${c} ${q(pos?.[c])}`).join(', ') + ' (held as read: checked on its row just before the update)' : 'none of the position\'s values'}`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      planned(p ? 'CORRECT (same kind)' : said(`${i.series} ep ${i.episode} ${i.annotation}`));
    } else if (i.kind === 'retire') {
      const x = plan.retirements.find((y) => y.series_id === i.series && y.episode === i.episode && y.kind === i.annotation);
      const row = annAt(i.series, i.episode, i.annotation);
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · episode_annotations ${i.annotation} (origin ${row?.origin ?? '·'}) ${typeLine(i.series, i.episode)}`);
      console.log(`  stored chapters:   ${q(row?.chapters)}`);
      console.log(`  stored note:       ${q(row?.note)}`);
      console.log(`  proposed: no ${i.annotation} row (A45: the kind no longer stands on ep ${i.episode})`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      console.log(`  the A45 entry, into lib/rulings/retired-annotations.ts on my ruling (${isAnnotationRetired(i.series, i.episode, i.annotation) ? 'in the lib today' : 'NOT in the lib today'}):`);
      console.log(`    { seriesId: '${i.series}', ruleId: 'A45', value: { episodes: [${i.episode}], kind: '${i.annotation}' }, reason: ${JSON.stringify(`${B26}: ${i.why}`)}, ruledBy: 'Sean', ruledOn: '2026-12-16', cite: ['scripts/ingest/research/batch26/${i.source.split(' ')[0]}', 'scripts/ingest/research/batch26/dry/stale-notes-w1.txt'] },`);
      planned(x ? `RETIRE (the entry ${isAnnotationRetired(i.series, i.episode, i.annotation) ? 'is' : 'is NOT yet'} in the lib; the heal removes the row, after this apply: a heal first leaves it standing in no row, and this plan's count and hash move)` : said(`${i.series} ep ${i.episode} ${i.annotation}`));
    } else if (i.kind === 'delete') {
      const a = anchorAt.get(k(i.series, i.episode));
      const p = plan.deletions.positions.find((x) => x.series_id === i.series && x.episode === i.episode);
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · chapter_anchors (the whole row) ${typeLine(i.series, i.episode)}`);
      console.log(`  stored:   ${a ? JSON.stringify(a) : 'no anchor'}`);
      console.log(`  proposed: no anchor on ep ${i.episode} (A6's deletion; ${i.rule})${p?.said.length ? `; ${p.said.join('; ')}` : ''}`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
      planned(p ? 'DELETE' : said(`${i.series} ep ${i.episode}`));
    } else if (i.kind === 'flag') {
      const a = anchorAt.get(k(i.series, i.episode));
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · ${i.field} ${typeLine(i.series, i.episode)} — FLAG FOR SEAN, not in the plan`);
      console.log(`  stored note:     ${q(a?.note)}`);
      console.log(`  stored sentence: ${q(a?.chapters_adapted)}, START ${a?.start_chapter ?? '·'}, END ${a?.chapter ?? '·'}`);
      console.log(`  the flag: ${i.says}`);
      console.log(`  why: ${i.why} (source: ${i.source})`);
    } else {
      console.log(`[${i.item}] ${i.series} ep ${i.episode} · ${i.field} ${typeLine(i.series, i.episode)} — FOR SEAN, not in the plan`);
      if (i.field.startsWith('episode_annotations')) {
        const s = annAt(i.series, i.episode, i.field.split(' ')[1].replace(/,$/, ''));
        console.log(`  stored chapters: ${q(s?.chapters)}`);
        console.log(`  stored note:     ${q(s?.note)}`);
      }
      i.options.forEach((o, n) => console.log(`  option ${n + 1}: ${o}`));
      console.log(`  why it is not settled: ${i.why} (source: ${i.source})`);
    }
  }

  const forSean = FOLLOWUPS.filter((i) => i.kind === 'for_sean' || i.kind === 'flag');
  console.log(`\n${NAME} ${plan.changes} changes: deletions ${plan.deletions.positions.length}, note appends ${plan.notes.positions.length}, annotation corrections ${plan.annotations.positions.length}, retirements (A45) ${plan.retirements.length}; ${plan.standing.length} already standing; ${plan.refused.length} refused; ${forSean.length} for Sean (open items and flags), not in the plan; derivation-tier rows under a planned append: ${plan.notes.positions.filter((x) => !['manual', 'research', 'wiki'].includes(String(anchorAt.get(k(x.series_id, x.episode))?.source))).length}`);
  for (const s of plan.standing) console.log(`  STANDS ${s}`);
  for (const r of plan.refused) console.log(`  REFUSED ${r}`);
  for (const f of forSean) console.log(`  FOR SEAN [${f.item}] ${f.series} ep ${f.episode}`);
  console.log(`  plan ${plan.hash}`);
  if (mode.mode === 'dry') {
    const flags = correctionsApplyFlags(plan);
    const missing = retirementsMissing(plan, isAnnotationRetired).length;
    console.log(flags ? `\nTo write them, on my ruling only${missing ? ` (after the A45 entries above, ${missing}, are in lib/rulings/retired-annotations.ts)` : ''}: npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1-followups.ts ${flags}` : '\nNo apply line: every refusal is curated first (P10), then the dry run is read again.');
    return;
  }
  const got = await applyCorrections({ anchorClient: db as unknown as AnchorWriteClient, annotationClient: db as unknown as AnnotationClient, plan, expectChanges: mode.expectChanges, expectPlan: mode.expectPlan, log: (s) => console.log(s) }); // the lib's retirement map
  console.log(`${NAME} wrote ${got.annotations} annotation corrections, ${got.notes} note appends, ${got.deletions} deletions; ${got.retirements} retirements are the heal's (npm run heal)`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
