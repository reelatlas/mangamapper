// C2 / C7 — the dry run of every continue point and note that would move (RM78 step 4 piece 6, 2026-12-20; RULES.md
// line 12, my ruling of 2026-12-20: no continue point is set by hand). Before anything is written, I read what would
// move: the coverage healer's plan (lib/continue-plans.ts#planHealerContinues, every step but a leave) and the release
// plan of every hand-set point (planContinueReleases, every row), and, since RM78 step 4 piece 5, the rows a rule would
// put right by RULES.md line 22 (lib/census-checks.ts#neighborsShareWholeOf: a whole or shortened row on a chapter two
// neighboring episodes share, the census's neighbors_share_whole read on the same input) and where an annotation and
// its row disagree (lib/census-checks.ts#annotationsAgainstRows, T28: the census's annotation_against_row), in one plan
// with its counts
// and its hash, and the two files scripts/ingest/dry-continues.ts writes from it: dry-continues.json (every row) and dry-continues.md (the
// counts, then the first REPORT_ROWS rows of each kind). Deterministic: rows by series id (code point), then episode;
// no timestamp in either file; the plan's hash (twelve hex digits of a sha256 over the sorted plan, as
// lib/continues.ts#planContinueRulings hashes its plan) in both, so two runs on the same data write the same bytes.
// Pure: no read, no write, no clock. There is no apply here: a flag the script does not know is refused by name.
import { createHash } from 'node:crypto';
import { annotationAgainstRowOrder, neighborShareWholeOrder, type AnnotationAgainstRow, type NeighborShareWhole } from './census-checks';
import { byPosition, NOT_WALKED_WORDS, RULING_WORDS, type ContinueCols, type HealerAction, type HealerPlan, type HealerReason, type ReleasePlan, type ReleaseRow } from './continue-plans';

/** where the files go unless --out names another folder */
export const DRY_CONTINUES_OUT = 'docs/restructure/2026-12-20-rm78-step4/build/dry';
/** the rows of each kind the page shows; the rest are in the JSON */
export const REPORT_ROWS = 40;

/** what a healer step moves: a value, a kind, a note on a row that holds a point; a point gained or cleared; a curated
 * kind restamped (C6) */
export type HealerMove = 'value' | 'kind' | 'note' | 'gains' | 'cleared' | 'restamped';
export type DryHealerRow = { series_id: string; episode: number; action: Exclude<HealerAction, 'leave'>; reason: HealerReason; moves: HealerMove[]; stored: ContinueCols; next: ContinueCols };
export type DryCounts = {
  hand_set: number; equal: number; equal_note_changes: number; equal_kind_changes: number; equal_value_cleared: number;
  differs: number; stands_by_ruling: number; not_walked: number; hand_set_without_value: number;
  healer_values_move: number; healer_kinds_move: number; healer_notes_move: number;
  cleared: number; cleared_not_walked: number; gains: number; restamped: number;
  /** RULES.md line 22: the rows a rule would put right */
  neighbors_share_whole: number;
  /** T28: the chapters an annotation and its row disagree on, and how many of them are the position's stored END */
  annotation_against_row: number; annotation_against_row_at_end: number;
};
export type DryContinuesPlan = { scope: string[] | null; hash: string; counts: DryCounts; healer: DryHealerRow[]; release: ReleaseRow[]; neighbors_share_whole: NeighborShareWhole[]; annotation_against_row: AnnotationAgainstRow[] };

/** what a step moves, read from the row as read and the UPDATE */
export function healerMoves(stored: ContinueCols, action: Exclude<HealerAction, 'leave'>, next: ContinueCols): HealerMove[] {
  if (action === 'clear') return ['cleared'];
  if (action === 'restamp') return ['restamped'];
  if (stored.continue_chapter == null) return ['gains'];
  const out: HealerMove[] = [];
  if (Number(stored.continue_chapter) !== Number(next.continue_chapter)) out.push('value');
  if ((stored.continue_kind ?? null) !== (next.continue_kind ?? null)) out.push('kind');
  if ((stored.continue_note ?? null) !== (next.continue_note ?? null)) out.push('note');
  return out;
}

/** the rows the census's two row classes list on the dry run's own input: line 22's (neighborsShareWholeOf over the
 * same walk and rows) and T28's (annotationsAgainstRows over the same positions, annotations and rows) */
export type DryRowLists = { neighbors_share_whole: readonly NeighborShareWhole[]; annotation_against_row: readonly AnnotationAgainstRow[] };

/** the one plan the two files are written from: the healer's steps that write, the release plan's rows, and the two
 * row lists, each sorted */
export function dryContinuesPlan(healer: HealerPlan, release: ReleasePlan, scope: readonly string[] | null, lists: DryRowLists): DryContinuesPlan {
  const rows: DryHealerRow[] = [];
  for (const st of healer.steps) {
    if (st.action === 'leave' || !st.set) continue;
    const next: ContinueCols = { ...st.stored, ...st.set };
    rows.push({ series_id: st.series_id, episode: st.episode, action: st.action, reason: st.reason, moves: healerMoves(st.stored, st.action, next), stored: st.stored, next });
  }
  rows.sort(byPosition);
  const rel = [...release.rows].sort(byPosition);
  const put = [...lists.neighbors_share_whole].sort(neighborShareWholeOrder);
  const against = [...lists.annotation_against_row].sort(annotationAgainstRowOrder);
  const has = (m: HealerMove) => rows.filter((r) => r.moves.includes(m)).length;
  const c = release.counts;
  const counts: DryCounts = {
    hand_set: c.manual, equal: c.equal, equal_note_changes: c.equal_note_changes, equal_kind_changes: c.equal_kind_changes, equal_value_cleared: c.equal_value_cleared,
    differs: c.differs, stands_by_ruling: c.stands_by_ruling, not_walked: c.not_walked, hand_set_without_value: c.manual_without_value,
    healer_values_move: has('value'), healer_kinds_move: has('kind'), healer_notes_move: has('note'),
    cleared: has('cleared'), cleared_not_walked: rows.filter((r) => r.reason === 'series_loose' || r.reason === 'series_no_instrument').length, gains: has('gains'), restamped: has('restamped'),
    neighbors_share_whole: put.length,
    annotation_against_row: against.length, annotation_against_row_at_end: against.filter((r) => r.where === 'at END' || r.where === 'at START and END').length,
  };
  const sc = scope ? [...new Set(scope)].sort() : null;
  const hash = createHash('sha256').update(JSON.stringify({ scope: sc, healer: rows, release: rel, neighbors_share_whole: put, annotation_against_row: against })).digest('hex').slice(0, 12);
  return { scope: sc, hash, counts, healer: rows, release: rel, neighbors_share_whole: put, annotation_against_row: against };
}


const cell = (s: string): string => s.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');
const num = (n: number | null, unit: 'ch' | 'vol' = 'ch'): string => (n == null ? 'none' : unit === 'vol' ? `vol ${n}` : String(n));
const point = (chapter: number | null, kind: string | null, note: string | null, unit: 'ch' | 'vol' = 'ch'): string =>
  chapter == null && kind == null && note == null ? 'none' : `${num(chapter, unit)} [${kind ?? 'no kind'}]${note ? ` "${note}"` : ''}`;
const walkCell = (r: ReleaseRow): string => {
  const w = r.walk!;
  return `${num(w.value, r.unit)} [${w.kind}]${w.stored ? '' : ' (END + 1, not stored)'}${w.note ? ` "${w.note}"` : ''}`;
};

type Section = { title: string; rows: { series_id: string; episode: number; stored: string; next: string }[] };

function sections(plan: DryContinuesPlan): Section[] {
  const rel = (b: ReleaseRow['bucket']) => plan.release.filter((r) => r.bucket === b);
  const storedOf = (r: ReleaseRow) => point(r.stored.continue_chapter, r.stored.continue_kind, r.stored.continue_note, r.unit);
  const heal = (m: HealerMove) => plan.healer.filter((r) => r.moves.includes(m));
  return [
    { title: 'Hand-set points equal to the rule, released', rows: rel('equal').map((r) => ({ ...r, stored: storedOf(r), next: r.after_release!.continue_chapter == null ? (storedOf(r) === 'none' ? 'none (the display derives END + 1)' : 'cleared (the display derives END + 1)') : point(r.after_release!.continue_chapter, r.after_release!.continue_kind, r.after_release!.continue_note, r.unit) })) },
    { title: 'Hand-set points differing from the rule', rows: rel('differs').map((r) => ({ ...r, stored: storedOf(r), next: walkCell(r) })) },
    { title: 'Hand-set points standing by a ruling', rows: rel('stands_by_ruling').map((r) => ({ ...r, stored: storedOf(r), next: `${walkCell(r)}; stands: ${RULING_WORDS[r.ruling!]}` })) },
    { title: 'Hand-set points not walked', rows: rel('not_walked').map((r) => ({ ...r, stored: storedOf(r), next: `not walked: ${NOT_WALKED_WORDS[r.why!]}` })) },
    { title: 'Healer values that would move', rows: heal('value').map((r) => ({ ...r, stored: point(r.stored.continue_chapter, r.stored.continue_kind, null), next: point(r.next.continue_chapter, r.next.continue_kind, null) })) },
    { title: 'Healer kinds that would move', rows: heal('kind').map((r) => ({ ...r, stored: r.stored.continue_kind ?? 'no kind', next: r.next.continue_kind ?? 'no kind' })) },
    { title: 'Healer notes that would move', rows: heal('note').map((r) => ({ ...r, stored: r.stored.continue_note ?? 'no note', next: r.next.continue_note ?? 'no note' })) },
    { title: 'Rows that would be cleared', rows: heal('cleared').map((r) => ({ ...r, stored: point(r.stored.continue_chapter, r.stored.continue_kind, r.stored.continue_note), next: r.reason === 'walk_stores_nothing' ? 'cleared (the walk stores nothing)' : `cleared (not walked: ${r.reason === 'series_loose' ? 'a loose series, A40' : 'no instrument, T25'})` })) },
    { title: 'Rows that would gain a point', rows: heal('gains').map((r) => ({ ...r, stored: 'none', next: point(r.next.continue_chapter, r.next.continue_kind, r.next.continue_note) })) },
    { title: 'Hand-set kinds restamped (C6)', rows: heal('restamped').map((r) => ({ ...r, stored: point(r.stored.continue_chapter, r.stored.continue_kind, null), next: point(r.next.continue_chapter, r.next.continue_kind, null) })) },
  ];
}

/** the two files' texts: pure, the same bytes for the same plan */
export function dryContinuesReport(plan: DryContinuesPlan): { json: string; md: string } {
  const json = `${JSON.stringify(plan, null, 2)}\n`;
  const c = plan.counts;
  const countRows: [string, number][] = [
    ['Hand-set points', c.hand_set],
    ['Equal to the rule, released', c.equal],
    ['Of them, notes that would change', c.equal_note_changes],
    ['Of them, kinds that would change', c.equal_kind_changes],
    ['Of them, cleared (the display derives END + 1)', c.equal_value_cleared],
    ['Differing from the rule', c.differs],
    ['Standing by a ruling', c.stands_by_ruling],
    ['Not walked', c.not_walked],
    ['Hand-set markers with no value', c.hand_set_without_value],
    ['Healer values that would move', c.healer_values_move],
    ['Healer kinds that would move', c.healer_kinds_move],
    ['Healer notes that would move', c.healer_notes_move],
    ['Rows that would be cleared', c.cleared],
    ['Of them, on series not walked', c.cleared_not_walked],
    ['Rows that would gain a point', c.gains],
    ['Hand-set kinds restamped (C6)', c.restamped],
    ['Rows a rule would put right (line 22)', c.neighbors_share_whole],
    ['Where an annotation and a row disagree (T28)', c.annotation_against_row],
    ['Of them, at the END', c.annotation_against_row_at_end],
  ];
  const out: string[] = [
    '# Continue points and notes that would move',
    '',
    'The dry run of RM78 step 4 piece 6: every continue point and note the coverage healer would write, every hand-set point read against the rule (`RULES.md` line 12), every row a rule would put right where two neighboring episodes share a chapter (line 22), and every chapter an annotation and its row disagree on (T28). Nothing was written to the database.',
    '',
    `- Plan: \`${plan.hash}\``,
    `- Scope: ${plan.scope ? `the series ${plan.scope.join(', ')}` : 'every series'}`,
    '- Made by: `scripts/ingest/dry-continues.ts`; every row is in `dry-continues.json`',
    '',
    '## Counts',
    '',
    '| What | Rows |',
    '|---|---|',
    ...countRows.map(([w, n]) => `| ${w} | ${n} |`),
  ];
  for (const s of sections(plan)) {
    out.push('', `## ${s.title} (${s.rows.length})`, '');
    if (!s.rows.length) { out.push('None.'); continue; }
    out.push('| Series | Episode | Stored | New |', '|---|---|---|---|');
    for (const r of s.rows.slice(0, REPORT_ROWS)) out.push(`| ${cell(r.series_id)} | ${r.episode} | ${cell(r.stored)} | ${cell(r.next)} |`);
    if (s.rows.length > REPORT_ROWS) out.push('', `${s.rows.length - REPORT_ROWS} more in \`dry-continues.json\`.`);
  }
  // RULES.md line 22: two neighbors that share a chapter each hold a part of it; a row that says whole there is put right
  const put = plan.neighbors_share_whole;
  out.push('', `## Rows a rule would put right (line 22) (${put.length})`, '');
  if (!put.length) out.push('None.');
  else {
    out.push('| Series | Episode | Chapter | Stored | Side | The other side |', '|---|---|---|---|---|---|');
    for (const r of put.slice(0, REPORT_ROWS)) out.push(`| ${cell(r.series_id)} | ${r.episode} | ${r.unit === 'vol' ? `vol ${r.chapter}` : r.chapter} | ${r.extent} | ${r.side === 'ends_on_it' ? 'ends on it' : 'starts on it'} | ep ${r.other_episode}: ${r.other_says} |`);
    if (put.length > REPORT_ROWS) out.push('', `${put.length - REPORT_ROWS} more in \`dry-continues.json\`.`);
  }
  // T28: an annotation and its row that disagree on a chapter; research settles each row
  const against = plan.annotation_against_row;
  out.push('', `## Where an annotation and a row disagree (${against.length})`, '');
  if (!against.length) out.push('None.');
  else {
    out.push(`At the END: ${plan.counts.annotation_against_row_at_end}.`, '', '| Series | Episode | Chapter | Where | The annotation | The row |', '|---|---|---|---|---|---|');
    for (const r of against.slice(0, REPORT_ROWS)) out.push(`| ${cell(r.series_id)} | ${r.episode} | ${r.unit === 'vol' ? `vol ${r.chapter}` : r.chapter} | ${r.where} | ${cell(r.annotation)} | ${r.says} (${cell(r.extent)}, ${cell(r.certainty ?? 'no certainty')}) |`);
    if (against.length > REPORT_ROWS) out.push('', `${against.length - REPORT_ROWS} more in \`dry-continues.json\`.`);
  }
  return { json, md: `${out.join('\n')}\n` };
}

/** the script's flags: --out <dir> and --series a,b, nothing else. A flag it does not know is refused by name: this
 * script writes nothing to the database and has no apply mode */
export function readDryContinuesArgs(argv: readonly string[]): { out: string; series: string[] | null } | { refused: string } {
  let out = DRY_CONTINUES_OUT, series: string[] | null = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = argv[i + 1];
    if (a === '--out' || a === '--series') {
      if (v == null || v.startsWith('--') || !v.trim()) return { refused: `${a} needs ${a === '--out' ? 'a folder' : 'a comma-separated list of series ids'}` };
      if (a === '--out') out = v;
      else series = [...new Set(v.split(',').map((s) => s.trim()).filter(Boolean))].sort();
      i++;
      continue;
    }
    if (a.startsWith('--')) return { refused: `${a} is not a flag of this script (--out <dir>, --series a,b): it writes nothing to the database and has no apply mode` };
    return { refused: `${a}: an unexpected word; name series with --series a,b` };
  }
  if (series && !series.length) return { refused: '--series needs a comma-separated list of series ids' };
  return { out, series };
}

/** the lines the script prints */
export const dryContinuesSummary = (plan: DryContinuesPlan): string[] => [
  `[dry-continues] plan ${plan.hash}${plan.scope ? ` (the series ${plan.scope.join(', ')})` : ''}`,
  `  hand-set ${plan.counts.hand_set}: equal ${plan.counts.equal} (notes that would change ${plan.counts.equal_note_changes}), differing ${plan.counts.differs}, standing by a ruling ${plan.counts.stands_by_ruling}, not walked ${plan.counts.not_walked}`,
  `  line 22: ${plan.counts.neighbors_share_whole} rows a rule would put right (a whole row on a chapter two neighbors share)`,
  `  T28: ${plan.counts.annotation_against_row} chapters an annotation and its row disagree on (${plan.counts.annotation_against_row_at_end} at the END)`,
  `  healer: values ${plan.counts.healer_values_move}, kinds ${plan.counts.healer_kinds_move}, notes ${plan.counts.healer_notes_move} would move; ${plan.counts.cleared} cleared (${plan.counts.cleared_not_walked} on series not walked), ${plan.counts.gains} gain a point, ${plan.counts.restamped} hand-set kinds restamped`,
];
