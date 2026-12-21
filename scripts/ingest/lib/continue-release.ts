// THE RELEASE OF THE HAND-SET CONTINUE POINTS THAT EQUAL THE RULE (RM78 step 4, docs/restructure/2026-12-20-rm78-step4/
// RULES.md line 12, my ruling of 2026-12-20: "No continue point is set by hand"; my yes of 2026-12-20 to the dry run's
// call 3; C2, C7, P2). The route RULES.md line 12 sanctions from continue_source 'manual' to the healer's, named so here:
// the healer never writes a curated row (C7, lib/continue-plans.ts#planHealerContinues), and beside the release of one
// ruled row (lib/continues.ts#planContinueRulings 'release', batch 26 call 57) this is the one other way a manual row
// becomes the healer's. Nothing in C7's gates is loosened for any writer: the healer, the applies and the census read
// a manual row as before.
// Over lib/continue-plans.ts#planContinueReleases (every manual row sorted equal / differs / stands_by_ruling /
// not_walked against the healer's walk):
//   - every EQUAL row, and only those, is written what the healer writes once the row is released (its after_release:
//     the walk's value, kind and note with continue_source 'healer', or all four cleared where the walk stores nothing),
//     in one compare-and-set UPDATE a row (lib/continues.ts#updateContinue), held to every column the plan read
//     (CONTINUE_RULING_COLUMNS: the sentence, START, END and the four continue columns, a NULL by IS), so a row changed
//     since the read matches nothing: it is refused and reported, never overwritten, and the run goes on to the next;
//   - the differs, stands_by_ruling and not_walked rows are never touched: the plan lists each as left, with why.
// The plan is pure (planHandContinueRelease); the apply (applyHandContinueRelease) is held to the dry run's count of rows
// and its hash, which binds every row's set and every held column. Released, a row is no longer manual, so the next plan
// lists it nowhere and the healer's next plan leaves it settled: a second dry run after an apply plans 0.
import { createHash } from 'node:crypto';
import type { AnchorWriteClient } from './anchor-research-write';
import { CONTINUE_RULING_COLUMNS, updateContinue, walkKey, type HealerContinue } from './continues';
import { NOT_WALKED_WORDS, RULING_WORDS, type ReleaseBucket, type ReleasePlan, type ReleaseRow } from './continue-plans';

/** the columns a release holds a row to, as read */
export const RELEASE_HELD_COLUMNS = CONTINUE_RULING_COLUMNS;
type Held = Record<(typeof RELEASE_HELD_COLUMNS)[number], unknown>;
/** a chapter_anchors row as the release reads it: the held columns and the position */
export type ReleaseAnchor = { series_id: string; episode: number } & { [K in (typeof RELEASE_HELD_COLUMNS)[number]]: unknown };

/** one row the release writes */
export type HandRelease = {
  series_id: string; episode: number; unit: ReleaseRow['unit'];
  /** the hand-set point as the plan read it */
  stored: ReleaseRow['stored'];
  /** the one UPDATE: what the healer writes once the row is released */
  set: HealerContinue;
  /** every held column as read: the UPDATE's WHERE */
  expect: Held;
  kind_changes: boolean; note_changes: boolean; value_cleared: boolean;
};
/** one row the release leaves, and why */
export type HandReleaseLeft = { series_id: string; episode: number; bucket: Exclude<ReleaseBucket, 'equal'>; stored: ReleaseRow['stored']; why: string };
export type HandReleasePlan = {
  releases: HandRelease[];
  left: HandReleaseLeft[];
  /** equal rows the plan will not write: the row as given is not the one the release plan read (moved, gone, no longer manual) */
  refused: string[];
  counts: { releases: number; cleared: number; kind_changes: number; note_changes: number; refused: number } & Record<Exclude<ReleaseBucket, 'equal'>, number>;
  /** what --expect-plan holds: every release's position, set and held columns, in plan order */
  hash: string;
};

const sameValue = (a: unknown, b: unknown): boolean => (a == null || b == null ? a == null && b == null : Number.isFinite(Number(a)) && Number.isFinite(Number(b)) ? Number(a) === Number(b) : a === b);

/** why a row the release leaves is left, in words */
export function leftWhy(r: ReleaseRow): string {
  if (r.bucket === 'differs') return `differs from the rule (the walk says ${r.walk ? `${r.walk.value} [${r.walk.kind}]` : 'nothing'}): the row or the rule is put right, never released (RULES.md line 12)`;
  if (r.bucket === 'stands_by_ruling') return `stands by ${r.ruling ? RULING_WORDS[r.ruling] : 'a ruling'}`;
  return `not walked: ${r.why ? NOT_WALKED_WORDS[r.why] : NOT_WALKED_WORDS.unknown}`;
}

/** the release, planned (pure): `plan` is planContinueReleases over a read, `anchors` the chapter_anchors rows of the same
 * read (lib/walk-input.ts#readWalkInput's), the held columns taken as stored (never as the plan rounds them). Releases and
 * left rows in the plan's order (series, then episode) */
export function planHandContinueRelease(plan: ReleasePlan, anchors: readonly ReleaseAnchor[]): HandReleasePlan {
  const at = new Map(anchors.map((a) => [walkKey(a.series_id, Number(a.episode)), a]));
  const releases: HandRelease[] = [], left: HandReleaseLeft[] = [], refused: string[] = [];
  for (const r of plan.rows) {
    if (r.bucket !== 'equal') { left.push({ series_id: r.series_id, episode: r.episode, bucket: r.bucket, stored: r.stored, why: leftWhy(r) }); continue; }
    const here = `${r.series_id} ep ${r.episode}:`;
    const a = at.get(walkKey(r.series_id, r.episode));
    if (!r.after_release) { refused.push(`${here} equal with no after_release: the plan carries no answer to write`); continue; }
    if (!a) { refused.push(`${here} no chapter_anchors row in the read: nothing is written`); continue; }
    if (a.continue_source !== 'manual' || !sameValue(a.continue_chapter, r.stored.continue_chapter) || (a.continue_kind ?? null) !== r.stored.continue_kind || (a.continue_note ?? null) !== r.stored.continue_note) {
      refused.push(`${here} the row is not what the release plan read (it read ${r.stored.continue_chapter ?? 'null'} [${r.stored.continue_kind ?? 'no kind'}] manual; the row holds ${a.continue_chapter ?? 'null'} [${a.continue_kind ?? 'no kind'}] ${a.continue_source ?? 'null'}): never overwritten`);
      continue;
    }
    const expect = Object.fromEntries(RELEASE_HELD_COLUMNS.map((c) => [c, a[c] ?? null])) as Held;
    releases.push({ series_id: r.series_id, episode: r.episode, unit: r.unit, stored: r.stored, set: { ...r.after_release }, expect, kind_changes: r.kind_changes, note_changes: r.note_changes, value_cleared: r.value_cleared });
  }
  const n = (b: Exclude<ReleaseBucket, 'equal'>) => left.filter((l) => l.bucket === b).length;
  const hash = createHash('sha256').update(JSON.stringify(['hand-release', releases.map((x) => [x.series_id, x.episode, x.set, x.expect])])).digest('hex').slice(0, 12);
  return {
    releases, left, refused,
    counts: {
      releases: releases.length, cleared: releases.filter((x) => x.set.continue_chapter == null).length,
      kind_changes: releases.filter((x) => x.kind_changes).length, note_changes: releases.filter((x) => x.note_changes).length, refused: refused.length,
      differs: n('differs'), stands_by_ruling: n('stands_by_ruling'), not_walked: n('not_walked'),
    },
    hash,
  };
}

/** the exact flags that apply a release plan, as its dry run prints them */
export const handReleaseFlags = (plan: HandReleasePlan): string => `--apply --expect-rows ${plan.counts.releases} --expect-plan ${plan.hash}`;

/** a release's continue in words: `12 [walk] healer "Ch 11 partially adapted"`, or `nothing (all four cleared)` */
export const continueWords = (c: { continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source?: string | null }): string =>
  c.continue_chapter == null && c.continue_kind == null && c.continue_note == null && !c.continue_source ? 'nothing (all four cleared)' : `${c.continue_chapter ?? 'null'} [${c.continue_kind ?? 'no kind'}]${c.continue_source !== undefined ? ` ${c.continue_source ?? 'null'}` : ''} ${c.continue_note ? JSON.stringify(c.continue_note) : '(no note)'}`;

/** the apply: refused before any write when the plan refused a row, or its count or hash is not the dry run's; then one
 * compare-and-set UPDATE a release, in plan order (lib/continues.ts#updateContinue), its four columns read back in the
 * same statement and held to the set. A row that matches nothing (changed since the read) is refused and reported, never
 * overwritten, and the run goes on; a row read back otherwise than written stops the run, saying what is written */
export async function applyHandContinueRelease(o: { client: AnchorWriteClient; plan: HandReleasePlan; expectRows: number; expectPlan: string; log: (s: string) => void }): Promise<{ written: number; refused: string[] }> {
  const { plan } = o;
  if (plan.refused.length) throw new Error(`${plan.refused.length} rows refused by the plan: dry-run again. Nothing written`);
  if (plan.counts.releases !== o.expectRows || plan.hash !== o.expectPlan) throw new Error(`the plan is ${plan.counts.releases} releases, ${plan.hash}; the run expected ${o.expectRows}, ${o.expectPlan}. Dry-run again. Nothing written`);
  let written = 0;
  const refused: string[] = [];
  for (const x of plan.releases) {
    let back: Record<string, unknown> | null;
    try { back = await updateContinue(o.client, x, { ...x.set }); } catch (e) { throw new Error(`${(e as Error).message}; ${written} released before it`, { cause: e }); }
    if (!back) { refused.push(`${x.series_id} ep ${x.episode}: the row is not what the plan read (held to ${JSON.stringify(x.expect)}); not written`); o.log(`  REFUSED ${x.series_id} ep ${x.episode}: changed since the read, not written`); continue; }
    const off = (Object.keys(x.set) as (keyof HealerContinue)[]).filter((c) => !sameValue(back![c], x.set[c]));
    if (off.length) throw new Error(`${x.series_id} ep ${x.episode}: read back ${off.map((c) => `${c} ${JSON.stringify(back![c])}`).join(', ')}, written ${off.map((c) => JSON.stringify(x.set[c])).join(', ')}; ${written} released before it`);
    written++;
    o.log(`  released ${x.series_id} ep ${x.episode}: ${continueWords({ ...x.stored, continue_source: 'manual' })} -> ${continueWords(x.set)}`);
  }
  return { written, refused };
}
