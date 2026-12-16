// Batch 26 wave 1 (RM89), Saint Seiya apart: a DRY RUN on the hold I lifted to one on 2026-12-16 (rulings-w1-saint-seiya.ts
// says what it rests on: V6, N22). Three parts, each listed apart, every sentence before and after:
//   (a) the four lists of the verdict: the sentence replaced by sentence_after (the rows come from the reading after,
//       readings-w1.ts --map saint-seiya);
//   (b) the verdict's five neighbor repairs;
//   (c) the plain sentences still in Wikipedia's numbering: the positions lib/sentence-shift.ts#shiftedSentences
//       chooses by N22's own map entry (the shift and its first chapter read from the rulings, never typed here): a
//       sentence with no words that the move brings inside its stored START to END; a worded one it would move is
//       named for my eye, never moved. This script lists and prints; it chooses nothing.
// All three go through the one writer (lib/anchor-research-write.ts): `old` held to the value read, every gate, P8,
// a compare-and-set. The dry run also names the lists the lib's converter leaves waiting today beside (c), and every
// position whose new sentence still sits outside its stored START to END. Notes and asterisk_review: nothing written,
// for apply-w1.ts's reasons. After the apply, a second dry run names (a) and (b) as standing; the positions of (c) are
// not chosen again (their sentences then sit inside START to END) and are not named.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1-saint-seiya.ts --dry-run
//   --apply --expect-changes N --expect-plan H    only on my ruling of the dry run
import { db, selectAll } from '../../lib/db';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, researchApplyFlags, type AnchorClient, type ResearchChange } from '../../lib/anchor-research-write';
import { SECOND_ROUND_WAITS, convertSeries, workNotStored, type ConvertPosition } from '../../lib/episode-chapters-convert';
import { ALL_RULINGS } from '../../lib/rulings/index';
import { sentenceInside, shiftedSentences, spaceShiftOf } from '../../lib/sentence-shift';
import { boundsFor } from '../../lib/anchors';
import { SS, SS_RULINGS } from './rulings-w1-saint-seiya';
import { changesOf, planLines, readMode, readVerdict } from './w1-common';

const NAME = '[batch26 apply-w1-saint-seiya]';

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const shift = spaceShiftOf(ALL_RULINGS, SS);
  if (!shift) throw new Error(`${SS}: no N22 space migration in the rulings`);
  const ruled = changesOf(SS_RULINGS, []);
  const partA = new Set(SS_RULINGS.filter((r) => r.kind === 'sentence').map((r) => r.episode));
  const partB = new Set(SS_RULINGS.filter((r) => r.kind === 'repair').map((r) => r.episode));
  const input = await readResearchInput(selectAll, [SS], boundsFor);
  const mine = input.anchors.filter((a) => a.series_id === SS);

  // (c): the lib chooses (plain sentences the ruled shift brings inside START to END)
  const why = `N22 made to the words: the sentence is in Wikipedia's numbering; every chapter from ${shift.from_chapter} moves by ${shift.shift} (N22's entry, the rulings), which brings it inside the stored START to END; a proposal on the dry run I lifted the hold to on 2026-12-16`;
  const chosen = shiftedSentences(mine, shift, new Set([...partA, ...partB]));
  const partC: ResearchChange[] = chosen.moved.map((m) => ({ series_id: SS, episode: m.episode, field: 'chapters_adapted', old: m.old, new: m.new, why }));
  const notMoved = chosen.worded.map((w) => `ep ${w.episode} ${JSON.stringify(w.sentence.slice(0, 90))}…: worded, named and not moved (the shift would give ${JSON.stringify(w.would.slice(0, 50))}…)`);
  for (const u of chosen.unread) notMoved.push(`ep ${u.episode} ${JSON.stringify(u.sentence.slice(0, 90))}: not read whole (a count outside every parenthesis), not moved`);
  const C = new Set(partC.map((c) => c.episode));
  const plan = planResearchedChanges(input, [...ruled, ...partC]);
  const inPart = (set: Set<number>) => (sid: string, ep: number) => sid === SS && set.has(ep);

  console.log(`${NAME} N22's shift ${shift.shift} from ch ${shift.from_chapter} (the rulings); ${mine.length} positions read${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  console.log(`\n(a) the verdict's four lists: the sentence replaced by sentence_after`);
  for (const l of planLines(plan, inPart(partA))) console.log(l);
  console.log(`\n(b) the verdict's five neighbor repairs`);
  for (const l of planLines(plan, inPart(partB))) console.log(l);
  console.log(`\n(c) the plain sentences still in Wikipedia's numbering: ${partC.length} positions`);
  for (const l of planLines(plan, inPart(C))) console.log(l);
  for (const n of notMoved) console.log(`  ${n}`);

  // the lists the converter leaves waiting today (its second round, the lib's own functions), against (c)
  const { data: s } = await db.from('series').select('source_type').eq('id', SS).single();
  const episodeTypes = new Map(input.types.filter((t) => t.series_id === SS).map((t) => [t.number, t.type ?? '']));
  const conv = convertSeries(SS, mine as ConvertPosition[], { workNotStored: workNotStored(s?.source_type), episodeTypes }, 2);
  const waits = SECOND_ROUND_WAITS as readonly string[];
  const waiting = new Set(conv.lists.filter((l) => l.second && l.wait && waits.includes(l.wait)).map((l) => l.episode));
  const fmt = (xs: Iterable<number>) => [...xs].sort((a, b) => a - b).join(', ') || 'none';
  console.log(`\nwaiting today (the converter's second round, ${SECOND_ROUND_WAITS.join(' / ')}): ${waiting.size}: ${fmt(waiting)}`);
  console.log(`  in (c), not waiting: ${fmt([...C].filter((e) => !waiting.has(e)))}`);
  console.log(`  waiting, not in (c): ${[...waiting].filter((e) => !C.has(e)).sort((a, b) => a - b).map((e) => `${e}${partA.has(e) ? ' (a)' : partB.has(e) ? ' (b)' : ' (not chosen by the shift)'}`).join(', ') || 'none'}`);

  // every changed position's new sentence against its START to END after the change
  const outside = plan.positions.filter((p) => !sentenceInside(String(p.set.chapters_adapted), { start: p.set.start_chapter as number | null, end: p.set.chapter as number }));
  console.log(`\nnew sentences outside their START to END: ${outside.length}`);
  for (const p of outside) console.log(`  ep ${p.episode} (${partA.has(p.episode) ? 'a' : partB.has(p.episode) ? 'b' : 'c'}): ${JSON.stringify(p.set.chapters_adapted)} START ${p.set.start_chapter ?? '·'} END ${p.set.chapter}`);

  const flags = readVerdict('saint-seiya-knights-of-the-zodiac.json').flags_for_sean ?? [];
  console.log(`\nthe verdict's flags for Sean, not in any part (reported, not applied): ${flags.length}`);
  for (const f of flags) console.log(`  ${f.slice(0, 160)}${f.length > 160 ? '…' : ''}`);

  const held = plan.positions.filter((p) => p.held.length);
  console.log(`\n${NAME} ${plan.changes} changes on ${plan.positions.length} positions ((a) ${partA.size}, (b) ${partB.size}, (c) ${partC.length}); ${plan.standing.length} already standing; ${plan.refused.length} refused; ${held.length} positions a gate answers otherwise`);
  for (const x of plan.standing) console.log(`  STANDS ${x}`);
  for (const r of plan.refused) console.log(`  REFUSED ${r}`);
  for (const p of held) console.log(`  GATE ${p.series_id} ep ${p.episode}: ${p.held.join('; ')}`);
  console.log(`  plan ${plan.hash}`);
  if (mode.mode === 'dry') {
    const f = researchApplyFlags(plan);
    console.log(f ? `\nTo write them, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1-saint-seiya.ts ${f}` : '\nNo apply line: every refusal and every gate answer is curated first (P10), then the dry run is read again.');
    return;
  }
  const got = await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: mode.expectChanges, expectPlan: mode.expectPlan, review: false, log: (x) => console.log(x) });
  console.log(`${NAME} wrote ${got.changes} changes on ${got.positions} positions`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
