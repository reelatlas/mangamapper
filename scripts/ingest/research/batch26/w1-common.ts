// Batch 26 (RM89): what the batch's apply scripts share. The verdict values of a curated map's entries (P10: `old` and
// `new` from the verdict file, never retyped), the dry run's lines, the modes, what the verdicts propose that a map does
// not rule, and the dry run / apply of a plain map (applyMap: apply-w1.ts's, apply-w2.ts's). The gates and the write are
// the lib's (lib/anchor-research-write.ts); nothing here decides a value. The database is the caller's to hand in
// (MapDeps), so this file loads with no env.
// A FIRST POSITION (kind 'first_position', RM89 wave 6): a ruled sentence, START and END for an episode that holds no
// position, planned with the map's changes in one plan and one hash by the lib, which holds it where a gate answers
// otherwise (no row, A1, A44, A10, A47, an unruled back-jump). Its values are the map entry's, each resting on the
// verdict file or note the entry names. The back-jump check is lib/anchors.ts#isRearrangementAnchor, imported lazily
// inside applyMap (anchors.ts opens the database client) unless the deps hand one in; a map's `annotating` names the
// rearranged or graft annotations the batch writes BEFORE this apply, which the apply reads back first.
import { readFileSync, readdirSync } from 'node:fs';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, researchApplyFlags, type AnchorClient, type FirstPosition, type ResearchChange, type ResearchOptions, type ResearchPlan, type SeriesMark } from '../../lib/anchor-research-write';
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

/** a ruled first position: the sentence, START and END for an episode that holds none, and what it rests on */
export type FirstPositionRuling = {
  kind: 'first_position'; series: string; episode: number; sentence: string; start: string; end: string;
  /** the verdict file under OUT, or the note, the values rest on */
  source: string;
  confidence?: 'high' | 'medium';
  why: string;
};
/** an entry of a batch's map: a ruled change of a stored position, or a first position */
export type MapEntry = Ruling | FirstPositionRuling;
const isFirst = (r: MapEntry): r is FirstPositionRuling => r.kind === 'first_position';

/** the map's first positions as the lib's */
export const firstsOf = (entries: readonly MapEntry[]): FirstPosition[] =>
  entries.filter(isFirst).map((r) => ({ series_id: r.series, episode: r.episode, sentence: r.sentence, start: r.start, end: r.end, why: `${r.why} (rests on ${r.source})` }));

/** the dry run's line for each first position, the recap baseline's one line, stored first, then its gates and why:
 * `series ep N — stored: {type}, no position → proposed: "<sentence>", START a, END b, vol v (derived)` */
export function firstLines(plan: ResearchPlan): string[] {
  const out: string[] = [];
  for (const f of plan.firsts) {
    const vol = f.set.volume != null ? `vol ${f.set.volume} (derived)` : 'vol · (no boundary row for the END)';
    out.push(`  ${f.series_id} ep ${f.episode} — stored: ${f.row ? (f.type ?? 'untyped') : 'no row'}, no position → proposed: ${JSON.stringify(f.set.chapters_adapted)}, START ${f.set.start_chapter}, END ${f.set.chapter}, ${vol}`);
    for (const g of f.gates) out.push(`    gate: ${g}`);
    out.push(`    why: ${f.why}`);
  }
  return out;
}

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
 * (`apart`); a proposal another map rules is named with that map, never as not ruled */
export function unruledLines(rulings: readonly Ruling[], held: readonly string[], apart: string, others: readonly OtherMap[] = []): string[] {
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
  /** the ruled changes, and the first positions (kind 'first_position') */
  rulings: readonly MapEntry[];
  /** the rearranged or graft annotations the batch writes before this apply (the lib's header: THE BACK-JUMP) */
  annotating?: readonly SeriesMark[];
  /** files apart (their own map and apply), and the one line each prints */
  held: readonly string[];
  apart: string;
  /** maps whose entries this map's dry run names as ruled there */
  others?: readonly OtherMap[];
};
/** the database, handed in by the script (lib/db.ts needs the env file) */
export type MapDeps = { selectAll: Parameters<typeof readResearchInput>[0]; boundsFor: Parameters<typeof readResearchInput>[2]; client: AnchorClient; isRearrangement?: ResearchOptions['isRearrangement'] };

/** the dry run or the apply of a plain map through the one writer: every change, every gate's answer, what is not ruled,
 * the plan hash and the exact apply line; the apply writes only the plan the dry run printed. Nothing goes to the note or
 * to asterisk_review (apply-w1.ts's header says why) */
export async function applyMap(m: ApplyMap, deps: MapDeps, argv: readonly string[]): Promise<void> {
  const mode = readMode(argv);
  if ('refused' in mode) { console.error(`${m.name} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const rulings = m.rulings.filter((r): r is Ruling => !isFirst(r));
  const changes = changesOf(rulings, m.held);
  const firsts = firstsOf(m.rulings);
  const input = await readResearchInput(deps.selectAll, [...changes, ...firsts].map((c) => c.series_id), deps.boundsFor);
  // the back-jump check is the repo's one function; loaded only where a first position needs it (anchors.ts needs the env)
  const isRearrangement = firsts.length ? (deps.isRearrangement ?? (await import('../../lib/anchors')).isRearrangementAnchor) : undefined;
  const plan = planResearchedChanges(input, changes, { note: null, firsts, annotating: m.annotating, isRearrangement });
  const positions = new Set(m.rulings.map((r) => `${r.series}#${r.episode}`)).size;
  console.log(`${m.name} ${m.rulings.length} ruled entries on ${positions} positions (${m.mapFile}), values from ${OUT}${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  for (const l of planLines(plan)) console.log(l);
  if (plan.firsts.length) {
    console.log(`\nfirst positions (no position stored today):`);
    for (const l of firstLines(plan)) console.log(l);
    for (const a of plan.annotating) console.log(`  written first by the batch, read back before any write: ${a.series_id} ep ${a.episode} ${a.kind} {${a.chapters ?? ''}}`);
  }
  console.log(`\nproposed by the verdicts, not ruled (reported, not applied):`);
  for (const l of unruledLines(rulings, m.held, m.apart, m.others)) console.log(l);
  const held = [...plan.positions, ...plan.firsts].filter((p) => p.held.length);
  console.log(`\n${m.name} ${plan.changes} changes on ${plan.positions.length + plan.firsts.length} positions${plan.firsts.length ? ` (${plan.firsts.length} first positions)` : ''}; ${plan.standing.length} already standing; ${plan.refused.length} refused; ${held.length} positions a gate answers otherwise`);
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
