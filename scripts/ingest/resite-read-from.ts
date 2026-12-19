// RM99 (c), R32: the event that re-points a stored source to its record. The register's records are split and merged
// as sites are read again (lib/read-from/), and a stored source keeps the record id it was written with; the census
// lists a row whose address resolves to another record (read_from_outside_register). This is the event the back-fill's
// header names ("giving filled rows another kind ... is another event"), for the `site` column. An EVENT entry: it runs
// on its trigger, after its dry run is read; it is never rostered to run by itself.
//   --dry-run   reads every stored source (episode_chapters_read_from) and plans, by the census's own reason
//               (lib/read-from/resite.ts#planResite over lib/census-checks.ts#readFromOutsideReason), each row whose
//               site is not the record its address resolves to today; prints each planned row, the stored value first,
//               the counts by stored and new record, every row the census lists that is left apart with its reason, the
//               writer's plan of the touched positions, the plan's hash and the exact apply line. Writes nothing
//               (lib/db.ts refuses a write)
//   --apply --expect-rows N --expect-plan H
//               writes exactly that plan through the alone writer (lib/episode-chapters-write.ts#planReadFromWrite,
//               #applyReadFromPlan: one call a position, the position's every source sent as stored but the planned
//               rows' site, held to the ids of its stored sources and its chapter rows), under one ingest_runs row,
//               and reads back before that row is closed that each planned row holds its new record, every other source
//               of each touched position stands as it was, and the positions' chapter rows are as they were. Refused
//               with both flags, with neither, without both expects, or when the plan it computes is not N rows
//               hashing H. Only `site` changes: kind, tells, url, archived, read_on, lineage, verdict, chapter and
//               written_by are sent as stored.
//   npx tsx --env-file=.env.ingest scripts/ingest/resite-read-from.ts --dry-run
// With no row to re-point it says so and exits 0.
import { db, finishRun, selectAll, startRun } from './lib/db';
import { READ_FROM_COLUMNS } from './lib/episode-chapters';
import { applyReadFromPlan, planReadFromWrite, positionKey, positionText, readStored, readStoredReadFrom, type HeldReadFrom, type PositionClient } from './lib/episode-chapters-write';
import { apartLine, byRecords, planResite, repointLine, resiteReadBack } from './lib/read-from/resite';

const NAME = 'resite-read-from';

type Mode = { mode: 'dry' } | { mode: 'apply'; rows: number; plan: string } | { refused: string };
/** --dry-run, or --apply --expect-rows N --expect-plan H */
function readFlags(argv: readonly string[]): Mode {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry === apply) return { refused: 'give --dry-run (writes nothing) or --apply --expect-rows N --expect-plan H' };
  if (dry) return { mode: 'dry' };
  const at = (f: string) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] ?? '' : ''; };
  const n = at('--expect-rows'), h = at('--expect-plan');
  if (!/^\d+$/.test(n) || !/^[0-9a-f]{12}$/.test(h)) return { refused: '--apply needs --expect-rows N and --expect-plan H (twelve hex digits), as the dry run printed them' };
  return { mode: 'apply', rows: Number(n), plan: h };
}

const line = (s = '') => console.log(s);

async function main() {
  const mode = readFlags(process.argv);
  if ('refused' in mode) { console.error(`[${NAME}] refused: ${mode.refused}`); process.exitCode = 2; return; }
  const DRY = mode.mode === 'dry';
  // every stored source, paged against the server's exact count (selectAll, P32)
  const stored = await selectAll<HeldReadFrom>('episode_chapters_read_from', `${READ_FROM_COLUMNS.join(', ')}, id`, (q) => q.order('id'));
  const plan = planResite(stored);
  line(`[${NAME}] ${stored.length} stored sources read; ${plan.repoints.length + plan.apart.length} listed by the census's reason; ${plan.repoints.length} planned to re-point on ${plan.lists.length} positions${DRY ? ' — DRY RUN, nothing written' : ''}`);
  for (const p of plan.repoints) line(`  ${repointLine(p)}`);
  line(`\nBy stored and new record: ${byRecords(plan).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none'}`);
  line(`\nListed apart (the census lists them; not planned): ${plan.apart.length}`);
  for (const a of plan.apart) line(`  ${apartLine(a)}`);
  if (!plan.repoints.length) {
    line(`\n[${NAME}] no stored source to re-point: nothing ${DRY ? 'to write' : 'written'}`);
    return;
  }

  const client = db as unknown as PositionClient;
  const wplan = await planReadFromWrite(client, plan.lists);
  // the writer read the stored sources again: each touched position must hold exactly the rows this plan read
  const drift = wplan.lists.filter((p) => p.stored.map((r) => Number(r.id)).sort((a, b) => a - b).join() !== (plan.ids.get(positionKey(p.list)) ?? []).join());
  line(`\nThe writer: ${wplan.toWrite.lists} positions, ${wplan.toWrite.rows} sources sent (${plan.repoints.length} re-pointed, ${wplan.toWrite.rows - plan.repoints.length} as stored) over ${wplan.toWrite.replaced} stored; new ${wplan.counts.new}, the same ${wplan.counts.same}, replacements ${wplan.counts.replacement}; refused ${wplan.refused.length}`);
  for (const r of wplan.refused) line(`  REFUSED ${positionText(r.list)}: ${r.refused.join('; ')}`);
  line(`\n  plan ${plan.hash}`);
  if (wplan.refused.length) throw new Error(`${wplan.refused.length} positions are refused by the alone writer; nothing written`);
  if (drift.length) throw new Error(`${drift.length} positions' sources changed between two reads (${drift.map((p) => positionText(p.list)).join('; ')}); nothing written, run the dry run again`);
  if (wplan.counts.replacement !== plan.lists.length) throw new Error(`the writer plans ${wplan.counts.replacement} replacements of ${plan.lists.length} positions; every touched position is a replacement: nothing written`);
  if (DRY) {
    line(`\nTo write them: npx tsx --env-file=.env.ingest scripts/ingest/${NAME}.ts --apply --expect-rows ${plan.repoints.length} --expect-plan ${plan.hash}`);
    return;
  }
  if (plan.repoints.length !== mode.rows || plan.hash !== mode.plan) throw new Error(`computed ${plan.repoints.length} rows hashing ${plan.hash}, the dry run read said ${mode.rows} hashing ${mode.plan}: refused, nothing written (a stored source changed since)`);

  const note = `${NAME}: ${plan.repoints.length} sources re-pointed to the record their address resolves to on ${plan.lists.length} positions (${byRecords(plan).map(([k, n]) => `${k} ${n}`).join(', ')}; RM99 (c), R32); ${plan.apart.length} listed apart`;
  const series = plan.lists.map((l) => l.series_id);
  const done = await applyReadFromPlan({
    // the event's own hold is its expects above; the writer's, from its plan of this run, hold each call to the ids read
    client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: stored.length, note, name: NAME,
    log: (x) => console.error(x),
    run: {
      start: () => startRun('resolve'),
      // the event's read-back runs before the run row is closed ok, so the one ingest_runs row says what it found
      finish: async (id, status, counters, words) => {
        if (status === 'ok') {
          const faults = resiteReadBack(plan, await readStoredReadFrom(client, series), wplan.lists.flatMap((p) => p.rows), await readStored(client, series));
          if (faults.length) {
            const why = `${NAME}: read back, ${faults.length} faults: ${faults.slice(0, 10).join(' · ')}`;
            await finishRun(id, 'error', counters, why);
            throw new Error(why);
          }
        }
        await finishRun(id, status, counters, words);
      },
    },
  });
  line(`\n[${NAME}] wrote ${done.rows} sources on ${done.lists} positions (${plan.repoints.length} re-pointed), read back`);
}

main().catch((e) => { console.error(`[${NAME}] ${(e as Error).message}`); process.exitCode = 1; });
