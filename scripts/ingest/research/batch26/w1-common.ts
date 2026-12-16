// Batch 26 wave 1 (RM89): what the wave's two apply scripts share. The verdict values of a curated map's entries (P10:
// `old` and `new` from the verdict file, never retyped), the dry run's lines, the modes. The gates and the write are the
// lib's (lib/anchor-research-write.ts); nothing here decides a value.
import { readFileSync } from 'node:fs';
import type { ResearchChange, ResearchPlan } from '../../lib/anchor-research-write';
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
