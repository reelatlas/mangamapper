// Batch 26 wave 1 (RM89), Saint Seiya apart: a DRY RUN on the hold I lifted to one on 2026-12-16 (rulings-w1-saint-seiya.ts
// says what it rests on: V6, N22). Three parts, each listed apart, every sentence before and after:
//   (a) the four lists of the verdict: the sentence replaced by sentence_after (the rows come from the reading after,
//       readings-w1.ts --map saint-seiya);
//   (b) the verdict's five neighbor repairs;
//   (c) the plain sentences still in Wikipedia's numbering: every other position whose sentence has no words
//       (episode-chapter-readings.ts#hasWords) and whose highest chapter stands above its stored END by exactly N22's shift, moved by N22's own map entry (lib/sentence-shift.ts#shiftSentence, the
//       shift and its first chapter read from the rulings, never typed here).
// All three go through the one writer (lib/anchor-research-write.ts): `old` held to the value read, every gate, P8,
// a compare-and-set. The dry run also names the lists the lib's converter leaves waiting today beside (c), and every
// position whose new sentence still sits outside its stored START to END. Notes and asterisk_review: nothing written,
// for apply-w1.ts's reasons (and here a replaced note would drop N22's per-row marker, which the migration selects on).
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1-saint-seiya.ts --dry-run
//   --apply --expect-changes N --expect-plan H    only on my ruling of the dry run
import { db, selectAll } from '../../lib/db';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, researchApplyFlags, type AnchorClient, type ResearchChange } from '../../lib/anchor-research-write';
import { SECOND_ROUND_WAITS, convertSeries, workNotStored, type ConvertPosition } from '../../lib/episode-chapters-convert';
import { hasWords } from '../../lib/episode-chapter-readings';
import { ALL_RULINGS } from '../../lib/rulings/index';
import { sentenceInside, shiftSentence, spaceShiftOf } from '../../lib/sentence-shift';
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
  const input = await readResearchInput(selectAll, [SS]);
  const mine = input.anchors.filter((a) => a.series_id === SS);

  // (c): every other position whose sentence is one shift above its END
  const why = `N22 made to the words: the sentence is in Wikipedia's numbering, its highest chapter one shift above the stored END; every chapter from ${shift.from_chapter} moves by ${shift.shift} (N22's entry, the rulings); a proposal on the dry run I lifted the hold to on 2026-12-16`;
  const partC: ResearchChange[] = [], notMoved: string[] = [];
  for (const a of mine) {
    if (a.chapters_adapted == null || partA.has(a.episode) || partB.has(a.episode)) continue;
    const s = shiftSentence(a.chapters_adapted, shift, { start: a.start_chapter, end: a.chapter });
    // (c) is the PLAIN sentences: a worded one was written by research, often after N22's re-migration, in the true space
    // with a tail past END; it is named for my eye, never moved
    if (s.moved && hasWords(a.chapters_adapted)) notMoved.push(`ep ${a.episode} ${JSON.stringify(a.chapters_adapted.slice(0, 90))}… (START ${a.start_chapter ?? '·'}, END ${a.chapter}): worded, one shift above END; not moved (the shift would give ${JSON.stringify(s.sentence.slice(0, 40))}…, ${sentenceInside(s.sentence, { start: a.start_chapter, end: a.chapter }) ? 'inside' : 'outside'} START to END)`);
    else if (s.moved) partC.push({ series_id: SS, episode: a.episode, field: 'chapters_adapted', old: a.chapters_adapted, new: s.sentence, why });
    else if (s.why === 'off END by another amount') notMoved.push(`ep ${a.episode} ${JSON.stringify(a.chapters_adapted)} (START ${a.start_chapter ?? '·'}, END ${a.chapter}): above END by another amount, not moved`);
  }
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
  console.log(`  waiting, not in (c): ${[...waiting].filter((e) => !C.has(e)).sort((a, b) => a - b).map((e) => `${e}${partA.has(e) ? ' (a)' : partB.has(e) ? ' (b)' : ` (${shiftSentence(mine.find((a) => a.episode === e)?.chapters_adapted ?? '', shift, { start: mine.find((a) => a.episode === e)?.start_chapter ?? null, end: mine.find((a) => a.episode === e)?.chapter ?? 0 }).why})`}`).join(', ') || 'none'}`);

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
