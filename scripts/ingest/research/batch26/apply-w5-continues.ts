// Batch 26 wave 5, the continues (RM89): my ruling of 2026-12-16 (call 57), the six entries in rulings-w5-continues.ts
// (P10), to a DRY RUN. What decides is the lib's, where a test reaches it (lib/continues.ts#planContinueRulings: a
// release where the ruled value is the walk's, a curated continue where it is not, each held to the row as read; the
// count and the hash; applyContinueRulings's compare-and-set). This script reads the rows, hands the map over and prints
// one block a row: the series and episode, the stored sentence, START and END, the stored continue (chapter, kind,
// source, the note whole), what the apply writes, what the healer writes on its next run, and the walk's value today.
// No healer runs here: after an apply, `npm run heal` (heal-coverage-continues.ts) is apply-batch's step 6.
// No screen reads a stored continue today (read 2026-12-16): src/data/catalog/supabaseSource.ts selects episode, volume,
// chapter, start_chapter; src/data/catalog/assemble.ts derives a series' continue as its latest known chapter plus one;
// docs/labels.md says of the continue words "no screen reads them yet". Outside scripts/ only refresh-afg's bundle
// (lib/anchors.ts, C7) carries the four columns over a rebuild; no view or RPC reads them.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w5-continues.ts --dry-run
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
import { db, selectAll } from '../../lib/db';
import type { AnchorWriteClient } from '../../lib/anchor-research-write';
import { applyContinueRulings, continueRulingFlags, curatedOffWalkKeys, planContinueRulings, readContinueRulingInput, type ContinueRulingRow } from '../../lib/continues';
import { W5_CONTINUES } from './rulings-w5-continues';
import { readMode } from './w1-common';

const NAME = '[batch26 apply-w5-continues]';
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const k = (sid: string, ep: number) => `${sid}#${ep}`;
const cont = (c: { continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null }) =>
  c.continue_chapter == null ? `nothing stored (chapter, kind, note, source all null${c.continue_source ? `; source ${c.continue_source}` : ''})` : `${c.continue_chapter} [${c.continue_kind ?? 'no kind'}] source ${c.continue_source ?? 'null'}, note ${q(c.continue_note)}`;

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const ids = [...new Set(W5_CONTINUES.map((r) => r.series_id))].sort();
  const input = await readContinueRulingInput(selectAll, ids);
  const rowAt = new Map(input.rows.map((r) => [k(r.series_id, r.episode), r]));
  const typeAt = new Map((input.types ?? []).map((t) => [k(t.series_id, t.number), t.type]));
  const plan = planContinueRulings(input, W5_CONTINUES);
  const said = (sid: string, ep: number) => plan.standing.concat(plan.refused).filter((x) => x.startsWith(`${sid} ep ${ep}:`)).join('; ');

  console.log(`${NAME} ${W5_CONTINUES.length} rulings (rulings-w5-continues.ts) on ${ids.length} series${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  console.log('  no screen reads a stored continue today: src/data/catalog/supabaseSource.ts selects episode, volume, chapter, start_chapter;');
  console.log('  src/data/catalog/assemble.ts derives a series\' continue as its latest known chapter + 1; docs/labels.md: "no screen reads them yet";');
  console.log('  outside scripts/ only refresh-afg\'s bundle (lib/anchors.ts, C7) carries the four columns over a rebuild; no view or RPC reads them');
  W5_CONTINUES.forEach((r, n) => {
    const a = rowAt.get(k(r.series_id, r.episode));
    const w = input.walks.get(k(r.series_id, r.episode));
    const p = plan.positions.find((x) => x.series_id === r.series_id && x.episode === r.episode);
    console.log('');
    console.log(`[${n + 1}] ${r.series_id} ep ${r.episode} · ${r.action === 'release' ? 'RELEASE to the walk' : 'CURATED continue'} [stored type ${typeAt.get(k(r.series_id, r.episode)) ?? 'no row'}]`);
    console.log(`  stored sentence:  ${q(a?.chapters_adapted)}, START ${a?.start_chapter ?? 'null'}, END ${a?.chapter ?? '·'}`);
    console.log(`  stored continue:  ${a ? `${a.continue_chapter ?? 'null'} [${a.continue_kind ?? 'no kind'}] source ${a.continue_source ?? 'null'}` : 'no row'}`);
    console.log(`  stored note:      ${q(a?.continue_note)}`);
    console.log(`  ruled:            ${r.action === 'release' ? `${r.ruled} (was ${r.was})` : `${r.chapter} [${r.kind}] (was ${r.was ?? 'null'})`}`);
    if (p) {
      console.log(`  the apply writes: ${Object.entries(p.set).filter(([c, v]) => String(p.expect[c]) !== String(v)).map(([c, v]) => `${c} ${q(p.expect[c])} -> ${q(v)}`).join('; ')}${p.action === 'release' ? ' (value, kind and note as read)' : p.expect.continue_source === 'manual' ? ' (continue_source stays "manual")' : ''}`);
      console.log(`  held to:          ${Object.keys(p.expect).join(', ')} as read`);
      console.log(`  after the apply:  ${cont(p.after)}`);
      console.log(`  listed between:   ${p.between.length ? p.between.join('; ') : 'by no continue class'}`);
      console.log(`  the hash binds:   the walk's ${Object.keys(p.walkBound).join(', ')} as planned`);
      console.log(`  the next heal:    ${p.afterHeal ? `writes ${cont(p.afterHeal)}` : p.action === 'curate' ? 'leaves it (curated, C7)' : 'leaves it (already the walk\'s)'}`);
      console.log(`  listed after it:  ${p.listedAfterHeal.length ? p.listedAfterHeal.join('; ') : 'by no continue class'}`);
    }
    console.log(`  the walk today:   ${w ? `${w.value} [${w.kind}]${w.stored ? '' : ' (END + 1, nothing stored: the display derives it)'}, note ${q(w.note)}` : 'not walked'}`);
    if (r.action === 'release') console.log(`  not (b):          kept curated it would store ${r.ruled} [${w ? (w.kind === 'default' ? 'walk' : w.kind) : '·'}] source manual, a curated value that restates the walk (C5: the apply writes a curated continue only for page-level facts the walk cannot see)`);
    console.log(`  why: ${r.why}`);
    console.log(`  plan: ${p ? (p.action === 'release' ? 'RELEASE' : 'CURATE') : said(r.series_id, r.episode)}`);
  });

  console.log(`\n${NAME} ${plan.changes} changes: releases ${plan.positions.filter((p) => p.action === 'release').length}, curated continues ${plan.positions.filter((p) => p.action === 'curate').length}; ${plan.standing.length} already standing; ${plan.refused.length} refused`);
  for (const s of plan.standing) console.log(`  STANDS ${s}`);
  for (const r of plan.refused) console.log(`  REFUSED ${r}`);
  console.log(`  plan ${plan.hash}`);
  if (mode.mode === 'dry') {
    // continue_offwalk_curated over the catalog, in the audit's scope (lib/continues.ts#curatedOffWalkKeys): today, after
    // the apply (each planned row as the plan leaves it) and after the heal (a released row as the healer leaves it)
    const cat = await readContinueRulingInput(selectAll, null, 'audit');
    const at = (p: { series_id: string; episode: number }) => k(p.series_id, p.episode);
    const moved = (pick: (p: (typeof plan.positions)[number]) => object | null): ContinueRulingRow[] => cat.rows.map((r) => {
      const p = plan.positions.find((x) => at(x) === k(r.series_id, r.episode));
      const to = p ? pick(p) : null;
      return to ? { ...r, ...to } : r;
    });
    const today = curatedOffWalkKeys(cat), afterApply = curatedOffWalkKeys({ ...cat, rows: moved((p) => p.after) }), afterHeal = curatedOffWalkKeys({ ...cat, rows: moved((p) => p.afterHeal ?? p.after) });
    console.log(`  continue_offwalk_curated over the catalog: ${today.length} today, ${afterApply.length} after the apply, ${afterHeal.length} after the heal`);
    console.log(`    after the heal: ${afterHeal.map((x) => x.replace('#', ' ')).join(', ')}`);
  }
  if (mode.mode === 'dry') {
    const flags = continueRulingFlags(plan);
    console.log(flags ? `\nTo write them, on my ruling only, then the heal (npm run heal): npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w5-continues.ts ${flags}` : '\nNo apply line: every refusal is curated first (P10), then the dry run is read again.');
    return;
  }
  const got = await applyContinueRulings({ client: db as unknown as AnchorWriteClient, plan, expectChanges: mode.expectChanges, expectPlan: mode.expectPlan, log: (s) => console.log(s) });
  console.log(`${NAME} wrote ${got} positions; the healer's next run (npm run heal) writes the released rows`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
