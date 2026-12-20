// RM101's first case (my call 5 of RM81 wave 2, 2026-12-20; my yes of the same day on the preview,
// docs/restructure/2026-12-20-rm101-edges/PREVIEW.md): every researched position's START and END moved to what its own
// chapter rows say (lib/episode-edges.ts), through the one writer (lib/anchor-research-write.ts, P2), one package, one
// hash (kit B63). Not moved, and listed: a ruled hold (lib/rulings/edge-holds.ts: one source); a position whose rows
// reach two chapters or more beyond an edge (edge_beyond_rows: a moved scene not marked so, or the edge); a move that
// rests only on a row the converter worked out rather than research read (`certainty` worked_out: an honest gap beats a
// plausible guess, P6); and whatever the writer's own gates hold. Built 2026-12-20 to a DRY RUN; the continues follow
// at the heal (C2: the walk derives them).
//   --dry-run                     every move, stored first; what is not moved and why; one hash
//   --apply --expect-plan H       writes the plan the dry run printed, or nothing
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm101/apply-edges.ts --dry-run
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, type AnchorClient, type ResearchChange } from '../../lib/anchor-research-write';
import { deriveEnd, deriveStart, edgeKey } from '../../lib/episode-edges';
import { edgeHold } from '../../lib/rulings/edge-holds';

const NAME = '[rm101 apply-edges]';
const NOTE = 'RM101 (2026-12-20): START and END read from the chapter rows, at any size (A10, A47 ruled again; my call 5 of RM81 wave 2)';
const say = (s = '') => console.log(s);

function readMode(argv: readonly string[]): { mode: 'dry' } | { mode: 'apply'; expectPlan: string } | { refused: string } {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry === apply) return { refused: 'exactly one of --dry-run and --apply' };
  if (dry) return { mode: 'dry' };
  const i = argv.indexOf('--expect-plan');
  const h = i >= 0 ? argv[i + 1] : undefined;
  return h ? { mode: 'apply', expectPlan: h } : { refused: '--apply needs --expect-plan H from the dry run' };
}

type Certain = { series_id: string; episode: number; chapter: number | null; volume: number | null; reshown: boolean; extent: string; story_weight: string | null; certainty: string };

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);

  const manual = await selectAll<{ series_id: string }>('chapter_anchors', 'series_id', (q) => q.eq('source', 'manual'));
  const ids = [...new Set(manual.map((a) => a.series_id))].sort();
  const input = await readResearchInput(selectAll, ids, boundsFor);
  // how sure each row is, for the moves that rest on a row being re-shown, moved or a glimpse
  const certain = await selectAll<Certain>('episode_chapters', 'series_id, episode, chapter, volume, reshown, extent, story_weight, certainty', (q) => q.in('series_id', ids).not('episode', 'is', null).order('id'));
  const byPos = new Map<string, Certain[]>();
  for (const r of certain) (byPos.get(edgeKey(r.series_id, r.episode)) ?? byPos.set(edgeKey(r.series_id, r.episode), []).get(edgeKey(r.series_id, r.episode))!).push(r);
  /** the rows of `unit` at a position that are not story are all worked out by the converter, none read by research */
  const guessed = (k: string, unit: number) => {
    const of = (byPos.get(k) ?? []).filter((r) => Number(r.chapter ?? r.volume) === unit);
    return of.length > 0 && of.every((r) => r.certainty === 'worked_out');
  };

  const changes: ResearchChange[] = [];
  const notMoved: string[] = [];
  for (const a of input.anchors) {
    if (a.source !== 'manual') continue;
    const k = edgeKey(a.series_id, a.episode), rows = input.rows?.get(k);
    if (!rows?.length) continue;
    const at = `${a.series_id} ep ${a.episode}`;
    const end = Number(a.chapter);
    const s = a.start_chapter != null ? deriveStart(rows, Number(a.start_chapter)) : null;
    const e = deriveEnd(rows, end);
    if (s?.beyond != null || e.beyond != null) {
      if ((s && s.start !== Number(a.start_chapter)) || e.end !== end) notMoved.push(`${at}: a story row reaches ${[s?.beyond, e.beyond].filter((x) => x != null).join(' and ')}, two chapters or more beyond an edge (edge_beyond_rows): curate`);
      continue;
    }
    if (s && s.start !== Number(a.start_chapter)) {
      if (s.reason === 'start-not-shown' && guessed(k, Number(a.start_chapter))) notMoved.push(`${at}: START ${a.start_chapter} -> ${s.start} rests on a row the converter worked out (not research): listed`);
      else changes.push({ series_id: a.series_id, episode: a.episode, field: 'start_chapter', old: String(a.start_chapter), new: String(s.start), why: `A10 on its rows (${s.reason})` });
    }
    if (e.end !== end) {
      const h = edgeHold(a.series_id, a.episode, 'end');
      if (h?.value === end) notMoved.push(`${at}: END ${end} held by a ruling (rows say ${e.end}; lib/rulings/edge-holds.ts)`);
      else if (e.reason === 'end-not-shown' && guessed(k, end)) notMoved.push(`${at}: END ${end} -> ${e.end} rests on a row the converter worked out (not research): listed`);
      else changes.push({ series_id: a.series_id, episode: a.episode, field: 'end_chapter', old: String(a.chapter), new: String(e.end), why: `A47 on its rows (${e.reason})` });
    }
  }

  // the writer's own gates: a position it holds leaves the package and is listed, and the rest is planned again
  let plan = planResearchedChanges(input, changes, { note: NOTE });
  const heldAt = new Set(plan.positions.filter((p) => p.held.length).map((p) => edgeKey(p.series_id, p.episode)));
  for (const p of plan.positions.filter((x) => x.held.length)) notMoved.push(`${p.series_id} ep ${p.episode}: held by the writer: ${p.held.join('; ')}`);
  if (heldAt.size) plan = planResearchedChanges(input, changes.filter((c) => !heldAt.has(edgeKey(c.series_id, c.episode))), { note: NOTE });

  say(`\n1. the moves (stored first), by series`);
  for (const p of plan.positions) {
    const moved = (['start_chapter', 'chapter'] as const).filter((c) => String(p.expect[c]) !== String(p.set[c])).map((c) => `${c === 'chapter' ? 'END' : 'START'} ${p.expect[c]} -> ${p.set[c]}`);
    say(`  ${p.series_id} ep ${p.episode} — stored: ${p.type ?? 'no row'}: ${moved.join(', ')}${String(p.expect.volume) !== String(p.set.volume) ? ` (volume v${p.expect.volume ?? '·'} -> v${p.set.volume ?? '·'})` : ''}${p.held.length ? ` HELD: ${p.held.join('; ')}` : ''}`);
  }
  say(`\n2. not moved (${notMoved.length})`);
  for (const n of notMoved) say(`  ${n}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  const held = plan.positions.filter((p) => p.held.length).length;
  const series = new Set(plan.positions.map((p) => p.series_id)).size;
  say(`\n${NAME} plans: ${plan.changes} edge changes on ${plan.positions.length} positions in ${series} series; ${notMoved.length} not moved; ${plan.refused.length} refused; ${held} held; package ${plan.hash}`);
  if (mode.mode === 'dry') {
    say(plan.refused.length || held ? '\nNo apply line: a refusal or a hold stands.' : `\nOn my yes only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm101/apply-edges.ts --apply --expect-plan ${plan.hash}`);
    return;
  }
  if (plan.refused.length || held) throw new Error(`${plan.refused.length + held} refused or held; nothing written`);
  if (plan.hash !== mode.expectPlan) throw new Error(`the package hashes ${plan.hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log: (s) => say(s) });
  say(`${NAME} written; next: npm run heal (the continues), then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
