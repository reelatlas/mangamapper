// Batch 26 (RM89): what the batch's apply scripts share. The verdict values of a curated map's entries (P10: `old` and
// `new` from the verdict file, never retyped), the dry run's lines, the modes, what the verdicts propose that a map does
// not rule, and the dry run / apply of a plain map (applyMap: apply-w1.ts's, apply-w2.ts's). The gates and the write are
// the lib's (lib/anchor-research-write.ts); nothing here decides a value. The database is the caller's to hand in
// (MapDeps), so this file loads with no env.
// A batch's map may also hold the season shapes (RM89 wave 6): `first_position` (a position for an episode that holds
// none), `delete_position` (A6's deletion of a position A1 forbids, held to the sentence, START and END the ruling read)
// and `annotation_new` (a fact written through upsertAnnotation before the positions, and the one statement that rules
// a first position's back-jump). Their shapes, the plan and the dry run's lines are the lib's
// (lib/anchor-research-write.ts#positionItemsOf, firstPositionLines, deletionLines, annotationLines, seasonLines); this
// file prints them. A first_position entry's sentence, START and END are TYPED in the map and its `source` names the
// file they rest on: changesOf's held-file and settled checks do not read it, so the session's read of the dry run,
// against that source, is that check. The back-jump check is the lib's own (lib/rearrangement.ts).
import { readFileSync, readdirSync } from 'node:fs';
import { annotationLines, applyResearchedPlan, deletionLines, firstPositionLines, isPositionEntry, planResearchedChanges, positionItemsOf, readResearchInput, researchApplyFlags, seasonLines, type AnchorClient, type PositionMapEntry, type ResearchChange, type ResearchPlan } from '../../lib/anchor-research-write';
import { OUT, type Ruling, type RuledField } from './rulings-w1';

type Repair = { episode: number; field: RuledField; old: string; new: string };
type List = { episode: number; answer: string; sentence: string; sentence_after: string | null; reading: { sentence?: string } | null; repairs?: Repair[] };
export type Verdict = { series_id: string; lists: List[]; flags_for_sean?: string[] };

export const readVerdict = (file: string): Verdict => JSON.parse(readFileSync(`${OUT}/${file}`, 'utf8')) as Verdict;

/** each entry as the writer's change: `old` the value its verdict read, `new` the value it proposes. Throws on an entry
 * whose verdict does not hold it as written (a held file, an unsettled list, a repair found twice or not at all) */
export function changesOf(rulings: readonly Ruling[], held: readonly string[]): ResearchChange[] {
  const files = new Map<string, Verdict>();
  return rulings.map((r) => {
    if (held.includes(r.file)) throw new Error(`${r.file} is held (P16); no entry of this map may read it`);
    if (!files.has(r.file)) files.set(r.file, readVerdict(r.file));
    const v = files.get(r.file)!;
    if (v.series_id !== r.series) throw new Error(`${r.file} is ${v.series_id}, not ${r.series}`);
    const list = v.lists.find((l) => l.episode === r.list);
    if (!list) throw new Error(`${r.file}: no list for ep ${r.list}`);
    if (list.answer !== 'settled' || list.sentence_after == null) throw new Error(`${r.file} ep ${r.list}: not settled; a could_not_settle list is never ruled`);
    const base = { series_id: r.series, episode: r.episode, field: r.field, why: r.why };
    if (r.kind === 'sentence') {
      if (r.episode !== r.list || r.field !== 'chapters_adapted') throw new Error(`${r.series} ep ${r.episode}: a sentence entry is the list's own chapters_adapted`);
      if (list.reading?.sentence !== list.sentence_after) throw new Error(`${r.file} ep ${r.list}: reading.sentence is not sentence_after`);
      return { ...base, old: list.sentence, new: list.sentence_after };
    }
    const found = (list.repairs ?? []).filter((x) => x.episode === r.episode && x.field === r.field);
    if (found.length !== 1) throw new Error(`${r.file} ep ${r.list}: ${found.length} repairs of ep ${r.episode} ${r.field}; one expected`);
    return { ...base, old: String(found[0].old), new: String(found[0].new) };
  });
}

const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
/** the dry run's lines for the plan's positions (those `only` names, when given): every change as
 * `series ep field: "old" -> "new"`, the stored type, the tier and START / END before and after, each gate's answer */
export function planLines(plan: ResearchPlan, only?: (sid: string, ep: number) => boolean): string[] {
  const out: string[] = [];
  for (const p of plan.positions.filter((x) => !only || only(x.series_id, x.episode))) {
    for (const c of p.changes) out.push(`  ${p.series_id} ep ${p.episode} ${c.field}: ${q(c.old)} -> ${q(c.new)}`);
    out.push(`    [${p.type ?? 'no row'}] START ${p.expect.start_chapter ?? '·'} -> ${p.set.start_chapter ?? '·'}, END ${p.expect.chapter} -> ${p.set.chapter}`);
    for (const g of p.gates) out.push(`    gate: ${g}`);
    for (const c of p.changes) out.push(`    why (${c.field}): ${c.why}`);
  }
  return out;
}

/** an entry of a batch's map: a ruled change of a stored position, or one of the lib's season shapes */
export type MapEntry = Ruling | PositionMapEntry;

/** the two modes, as the readings' apply has them */
export function readMode(argv: readonly string[]): { mode: 'dry' } | { mode: 'apply'; expectChanges: number; expectPlan: string } | { refused: string } {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry === apply) return { refused: 'give exactly one of --dry-run or --apply --expect-changes N --expect-plan H' };
  if (dry) return { mode: 'dry' };
  const at = (n: string) => { const i = argv.indexOf(n); return i < 0 ? '' : (argv[i + 1] ?? ''); };
  const n = at('--expect-changes'), h = at('--expect-plan');
  if (!/^\d+$/.test(n) || !/^[0-9a-f]{12}$/.test(h)) return { refused: '--apply needs --expect-changes N and --expect-plan H, the dry run\'s' };
  return { mode: 'apply', expectChanges: Number(n), expectPlan: h };
}

/** a map whose entries a dry run names as ruled there, not in the map being run */
export type OtherMap = { file: string; rulings: readonly Ruling[] };

/** what the verdicts propose that no entry of `rulings` rules: reported, never applied (P10). A held file is one line
 * (`apart`); a proposal another map rules is named with that map, never as not ruled; a list the map PLACES by a
 * first_position entry (`placing`) is said to be placed there, on the entry's own source, never as not ruled */
export function unruledLines(rulings: readonly Ruling[], held: readonly string[], apart: string, others: readonly OtherMap[] = [], placing: readonly PositionMapEntry[] = []): string[] {
  const out: string[] = [];
  const has = (rs: readonly Ruling[], sid: string, ep: number, field: string, kind: string) => rs.some((r) => r.series === sid && r.episode === ep && r.field === field && r.kind === kind);
  const elsewhere = (sid: string, ep: number, field: string, kind: string) => others.find((m) => has(m.rulings, sid, ep, field, kind))?.file;
  // `  <head>: <what>not ruled`, or `ruled in <map>, not this map` where another map rules it
  const said = (head: string, what: string, sid: string, ep: number, field: string, kind: string) => {
    const at = elsewhere(sid, ep, field, kind);
    return `  ${head}: ${what}${at ? `ruled in ${at}, not this map` : 'not ruled'}`;
  };
  for (const file of readdirSync(OUT).filter((f) => f.endsWith('.json')).sort()) {
    if (held.includes(file)) { out.push(`  ${file}: ${apart}`); continue; }
    const v = readVerdict(file);
    for (const l of v.lists) {
      // the series' own position entries rule it, not this list: said once a list, never "not ruled" beside them
      const own = placing.filter((p) => p.series === v.series_id);
      const firsts = own.filter((p) => p.kind === 'first_position');
      if (firsts.length && (l.answer !== 'settled' || firsts.some((p) => p.episode === l.episode))) {
        const sources = [...new Set(firsts.map((p) => (p.kind === 'first_position' ? p.source : '')))].join(', ');
        const deleting = own.filter((p) => p.kind === 'delete_position').map((p) => p.episode);
        out.push(`  ${v.series_id} ep ${l.episode}: ${l.answer} in the verdict; the map places the series by first_position on eps ${firsts.map((p) => p.episode).join(', ')}${deleting.length ? ` and deletes ep ${deleting.join(', ')}` : ''}, its values typed in the map and resting on their own source (${sources}), which this check does not read`);
        continue;
      }
      if (l.answer !== 'settled') { out.push(`  ${v.series_id} ep ${l.episode}: ${l.answer}, not ruled`); continue; }
      if (l.sentence_after !== l.sentence && !has(rulings, v.series_id, l.episode, 'chapters_adapted', 'sentence')) out.push(said(`${v.series_id} ep ${l.episode}`, 'sentence_after ', v.series_id, l.episode, 'chapters_adapted', 'sentence'));
      for (const x of l.repairs ?? []) if (!has(rulings, v.series_id, x.episode, x.field, 'repair')) out.push(said(`${v.series_id} ep ${x.episode} ${x.field} (repair of list ${l.episode})`, '', v.series_id, x.episode, x.field, 'repair'));
    }
    for (const f of v.flags_for_sean ?? []) out.push(`  ${v.series_id} flag for Sean, not ruled: ${f.slice(0, 140)}${f.length > 140 ? '…' : ''}`);
  }
  return out;
}

/** a plain map's run: its entries, the files it never reads, and the words its lines carry */
export type ApplyMap = {
  /** the lines' prefix, `[batch26 apply-w1]` */
  name: string;
  /** the map's file, named in the first line (`rulings-w1.ts`) */
  mapFile: string;
  /** the script, named in the apply line (`apply-w1.ts`) */
  script: string;
  /** the ruled changes, and the season shapes (first_position, delete_position, annotation_new) */
  rulings: readonly MapEntry[];
  /** files apart (their own map and apply), and the one line each prints */
  held: readonly string[];
  apart: string;
  /** maps whose entries this map's dry run names as ruled there */
  others?: readonly OtherMap[];
  /** the words a FIRST position's row carries as its note (where the position comes from), for a map of first positions:
   * the writer also appends them to a changed row's note, so a map that holds changes leaves it unset */
  firstNote?: string;
};
/** the database, handed in by the script (lib/db.ts needs the env file) */
export type MapDeps = { selectAll: Parameters<typeof readResearchInput>[0]; boundsFor: Parameters<typeof readResearchInput>[2]; client: AnchorClient };

/** the dry run or the apply of a plain map through the one writer: every change, every gate's answer, what is not ruled,
 * the plan hash and the exact apply line; the apply writes only the plan the dry run printed. Nothing goes to the note or
 * to asterisk_review (apply-w1.ts's header says why), but a map of first positions alone may name its rows' note
 * (`firstNote`; refused beside a change, whose note it would be appended to) */
export async function applyMap(m: ApplyMap, deps: MapDeps, argv: readonly string[]): Promise<void> {
  const mode = readMode(argv);
  if ('refused' in mode) { console.error(`${m.name} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const rulings = m.rulings.filter((r): r is Ruling => !isPositionEntry(r));
  const changes = changesOf(rulings, m.held);
  const items = positionItemsOf(m.rulings.filter(isPositionEntry));
  const input = await readResearchInput(deps.selectAll, [...changes, ...items.firsts, ...items.deletions, ...items.annotations].map((c) => c.series_id), deps.boundsFor);
  if (m.firstNote && changes.length) { console.error(`${m.name} refused: firstNote is for a map of first positions alone; this map holds ${changes.length} changes, and the writer would append it to their notes`); process.exitCode = 2; return; }
  const plan = planResearchedChanges(input, changes, { note: m.firstNote ?? null, ...items });
  const positions = new Set(m.rulings.map((r) => `${r.series}#${r.episode}`)).size;
  console.log(`${m.name} ${m.rulings.length} ruled entries on ${positions} positions (${m.mapFile}), values from ${OUT}${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  for (const l of planLines(plan)) console.log(l);
  if (plan.annotations.length) { console.log(`\nnew annotations (written first, through upsertAnnotation):`); for (const l of annotationLines(plan)) console.log(l); }
  if (plan.firsts.length) { console.log(`\nfirst positions (no position stored today):`); for (const l of firstPositionLines(plan)) console.log(l); }
  if (plan.deletions.length) { console.log(`\ndeletions (written last):`); for (const l of deletionLines(plan)) console.log(l); }
  if (plan.firsts.length) { console.log(`\nthe season as the apply leaves it:`); for (const l of seasonLines(input, plan)) console.log(l); }
  console.log(`\nproposed by the verdicts, not ruled (reported, not applied):`);
  for (const l of unruledLines(rulings, m.held, m.apart, m.others, m.rulings.filter(isPositionEntry))) console.log(l);
  const held = [...plan.positions, ...plan.firsts].filter((p) => p.held.length);
  console.log(`\n${m.name} ${plan.changes} changes on ${plan.positions.length + plan.firsts.length} positions${plan.firsts.length || plan.deletions.length || plan.annotations.length ? ` (${plan.firsts.length} first positions, ${plan.deletions.length} deletions, ${plan.annotations.length} new annotations)` : ''}; ${plan.standing.length} already standing; ${plan.refused.length} refused; ${held.length} positions a gate answers otherwise`);
  for (const s of plan.standing) console.log(`  STANDS ${s}`);
  for (const r of plan.refused) console.log(`  REFUSED ${r}`);
  for (const p of held) console.log(`  GATE ${p.series_id} ep ${p.episode}: ${p.held.join('; ')}`);
  console.log(`  plan ${plan.hash}`);
  if (mode.mode === 'dry') {
    const flags = researchApplyFlags(plan);
    console.log(flags ? `\nTo write them: npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/${m.script} ${flags}` : '\nNo apply line: every refusal and every gate answer is curated first (P10), then the dry run is read again.');
    return;
  }
  const got = await applyResearchedPlan({ client: deps.client, plan, expectChanges: mode.expectChanges, expectPlan: mode.expectPlan, review: false, log: (s) => console.log(s) });
  console.log(`${m.name} wrote ${got.changes} changes on ${got.positions} positions`);
}
