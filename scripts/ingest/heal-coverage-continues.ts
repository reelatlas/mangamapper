// THE COVERAGE HEALER — C2 (amended 2026-12-13, "the point flows forward"; Sean, RM58 wave 4b) over every anchored
// canon / mixed row: continue_chapter = the END while it is still open (C1), else END + 1 stepping over every chapter
// finished at or before this episode; a chapter the episode jumped over never moves it, and is a fact on the row the
// note words (lib/coverage.ts#walkContinue / rowFacts / continueNote — the ONE derivation the audit and the apply read
// too, P2). Rules:
//   - a HEALER row (continue_source 'healer', or null with a value, or no continue): written when the walk stores a
//     value (kind open / walk / post_series, or an END + 1 whose row carries a note, stored as walk) and the stored row
//     differs; CLEARED when the walk stores nothing (END + 1, nothing to note: the display derives it) and a healer
//     value stands, an END + 1 [walk] too (lib/coverage.ts#healerRowSettled, 2026-12-16). Value, kind, the ruled note. A stored 'hole' (retired 2026-12-13, C6) is re-derived whole.
//   - a CURATED row (continue_source 'manual' — an apply / ruling — or 'source') is never overwritten (C7): the audit
//     lists a disagreement (continue_offwalk_curated) for Sean; the healer only migrates a stale KIND vocabulary
//     ('parity' / 'unseen' / 'hole', or none) where the VALUE already agrees with the walk.
//   - loose series (borrow-maps) and series without an instrument are not walked (A40 / T25). A healer value left on
//     one is CLEARED (C7: no walk stands behind it; lib/coverage.ts#healerLeftoverOffWalk); a curated row there is
//     never touched.
// Re-runnable; converges in one pass. --dry-run prints every change, the stored value first, without writing.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-coverage-continues.ts [--dry-run] [seriesId ...]
import { db, selectAll, DRY_RUN } from './lib/db';
import { seriesHasInstrument } from './lib/rulings/source-kinds';
import { continueValueAgrees, healerLeftoverOffWalk, healerRowSettled, kindFor } from './lib/coverage';
import { isCuratedContinue, UNWRITTEN_CONTINUE_KINDS, walkedInScope, walkFromInput, walkKey } from './lib/continues'; // the kinds a curated row may carry that the healer brings to the walk's own where the value agrees (C6)
import { readWalkInput } from './lib/walk-input';

const DRY = DRY_RUN;
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const quote = (note: string | null | undefined): string => (note ? `"${String(note).slice(0, 150)}"` : '(no note)');

async function main() {
  // C2: the walk's one reader (lib/walk-input.ts) and its one build (lib/continues.ts#walkFromInput), in the healer's
  // scope (walkedInScope: not loose, a mode set, an instrument, T25), A44's suppressed rows passed (RM78 step 4 piece 1)
  const input = await readWalkInput(selectAll, ONLY.length ? ONLY : null);
  const { walks, indexes } = walkFromInput(input, 'healer');
  const targets = input.series.filter((s) => walkedInScope(s, 'healer'));
  let written = 0, cleared = 0, restamped = 0, curatedOff = 0, rowsWalked = 0, clearedOffWalk = 0;
  // C7 where no walk is made: a loose series (A40) or one with no instrument (T25) keeps no healer value
  const offWalk = input.series.filter((s) => s.mapping_mode === 'loose' || !seriesHasInstrument(s.source_type));
  for (const s of offWalk) {
    const rows = input.anchors.filter((a) => a.series_id === s.id); // in episode order, as read
    const lines: string[] = [];
    for (const row of rows) {
      if (!healerLeftoverOffWalk(row)) continue;
      lines.push(`  ep${row.episode}: healer continue ${row.continue_chapter ?? '(none)'} [${row.continue_kind ?? 'no kind'}] ${quote(row.continue_note)} CLEARED — the series is not walked (${s.mapping_mode === 'loose' ? 'loose, A40' : 'no instrument, T25'}), so no healer value stands (C7)`);
      if (!DRY) {
        const { error } = await db.from('chapter_anchors').update({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }).eq('series_id', s.id).eq('episode', row.episode);
        if (error) throw new Error(`${s.id} ep${row.episode}: ${error.message}`);
      }
      clearedOffWalk++;
    }
    if (lines.length) console.log(`== ${s.id}\n${lines.join('\n')}`);
  }
  for (const s of targets) {
    const index = indexes.get(s.id);
    if (!index) continue; // no position on the series
    const lines: string[] = [];
    for (const row of index.rows) {
      rowsWalked++;
      const w = walks.get(walkKey(s.id, row.episode))!;
      if (isCuratedContinue(row) || row.continue_source === 'source') {
        // C7: never the healer's to change; C6 (amended): a retired kind, or none, on an agreeing value is restamped
        if (row.continue_chapter != null && continueValueAgrees(row, w) && row.continue_kind !== kindFor(w) && (row.continue_kind == null || UNWRITTEN_CONTINUE_KINDS.has(row.continue_kind))) {
          lines.push(`  ep${row.episode}: curated continue ${row.continue_chapter} — kind ${row.continue_kind ?? 'null'} → ${kindFor(w)} (C6 vocabulary; value and note kept)`);
          if (!DRY) await db.from('chapter_anchors').update({ continue_kind: kindFor(w) }).eq('series_id', s.id).eq('episode', row.episode);
          restamped++;
        } else if (!continueValueAgrees(row, w)) curatedOff++;
        continue;
      }
      if (healerRowSettled(row, w)) continue; // C2 / C7: where the walk stores nothing, no healer value stands (lib/coverage.ts)
      if (!w.stored) {
        if (row.continue_chapter == null) continue;
        lines.push(`  ep${row.episode}: healer continue ${row.continue_chapter} [${row.continue_kind ?? 'no kind'}] ${quote(row.continue_note)} CLEARED — the walk says END + 1 = ${Math.floor(w.end) + 1} with nothing to note (derived)`);
        if (!DRY) {
          const { error } = await db.from('chapter_anchors').update({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }).eq('series_id', s.id).eq('episode', row.episode);
          if (error) throw new Error(`${s.id} ep${row.episode}: ${error.message}`);
        }
        cleared++;
        continue;
      }
      lines.push(`  ep${row.episode}: continue ${row.continue_chapter ?? '(none)'} [${row.continue_kind ?? 'no kind'}] ${quote(row.continue_note)} → ${w.value} [${kindFor(w)}] ${quote(w.note)}`);
      if (!DRY) {
        const { error } = await db.from('chapter_anchors')
          .update({ continue_chapter: w.value, continue_kind: kindFor(w), continue_note: w.note || null, continue_source: 'healer' })
          .eq('series_id', s.id).eq('episode', row.episode);
        if (error) throw new Error(`${s.id} ep${row.episode}: ${error.message}`);
      }
      written++;
    }
    if (lines.length) console.log(`== ${s.id}\n${lines.join('\n')}`);
  }
  console.log(`\n[coverage] ${targets.length} series, ${rowsWalked} rows walked: written ${written}, cleared ${cleared}, kinds restamped ${restamped}; healer values cleared on series not walked ${clearedOffWalk}; curated rows off the walk (listed by the census, never touched) ${curatedOff}${DRY ? ' — DRY RUN, nothing written' : ''}`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
