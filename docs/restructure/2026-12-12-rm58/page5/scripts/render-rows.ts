import { readFileSync } from 'node:fs';
import { buildCoverage, walkContinue } from '../../../../../scripts/ingest/lib/coverage';
import { isAnchorSuppressed } from '../../../../../scripts/ingest/lib/rulings/anchor-suppressed';
// The continue point's rows as ruled so far (RM58, 2026-12-13), drawn for a stretch of a series: the chapters from the
// stored list, the point, and the notes a row's own columns cannot show. A sketch for my reading, not the product's code:
// the pieces (a tail, a fragment) are printed raw under each row, to be worded by hand.
// Run from the repo root: npx tsx render-rows.ts <data folder> <series id> <first episode> <last episode> <A|N|F|B|C>...
//   A: the point goes back to any skipped chapter, inside the episode or before it; N: today's point (it goes back only for a skip
//   inside the episode) and a skip before the episode is a note alone; F: the point never goes back, every skip is a note alone;
//   B: an out-of-order series shows no point; C: the point is the furthest chapter reached, plus one
const D = process.argv[2];
if (!D || (process.argv.length - 3) % 4 !== 0 || process.argv.length < 7) { console.error('usage: render-rows.ts <data folder> (<series id> <first ep> <last ep> <A|N|F|B|C>)...'); process.exit(1); }
const L = (n: string) => readFileSync(`${D}/${n}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const all = { anchors: L('anchors-full'), notes: L('notes-full'), eps: L('episodes') };
// a pair is written out; a run of three or more takes the hyphen (my ruling, 2026-12-13)
const fmt = (xs: number[]) => { const s = [...new Set(xs)].sort((x, y) => x - y), o: string[] = []; for (let i = 0; i < s.length; i++) { let j = i; while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++; o.push(j - i >= 2 ? `${s[i]}-${s[j]}` : s.slice(i, j + 1).join(', ')); i = j; } return o.join(', '); };
const DASH = '—';

for (let i = 3; i + 3 < process.argv.length; i += 4) {
  const sid = process.argv[i], a = Number(process.argv[i + 1]), b = Number(process.argv[i + 2]), mode = process.argv[i + 3];
  if (!['A', 'N', 'F', 'B', 'C'].includes(mode)) { console.error(`unknown mode ${mode}`); process.exit(1); }
  const anchors = all.anchors.filter((r) => r.series_id === sid), notes = all.notes.filter((r) => r.series_id === sid);
  const eps = new Map<number, any>(all.eps.filter((r) => r.series_id === sid).map((e) => [e.number, e]));
  if (!anchors.length) { console.error(`no positions stored for ${sid}`); process.exit(1); }
  const index = buildCoverage(anchors as any, notes as any, (e) => eps.get(e)?.type);
  const rowOf = new Map(index.rows.map((r) => [r.episode, r]));
  const unmapped = (e: number) => { const t = eps.get(e)?.type; return (t === 'canon' || t === 'mixed') && !rowOf.has(e) && !isAnchorSuppressed(sid, e); };
  console.log(`\n${sid} ${a}-${b}, ${mode}\n| Ep | Type | Ch adapted | Continue at | Notes |\n|---|---|---|---|---|`);
  let top: number | null = null, prev: number | null = null;
  const numbers = [...new Set([...eps.keys(), ...rowOf.keys()])].sort((x, y) => x - y);
  for (const e of numbers) {
    if (e > b) break;
    const r = rowOf.get(e), type = eps.get(e)?.type ?? 'no episode row';
    if (!r) { if (e >= a) console.log(`| ${e} | ${type} | ${DASH} | ${DASH} | ${isAnchorSuppressed(sid, e) ? '(ruled: what it adapts has no chapter number)' : ''} |`); continue; }
    const end = Number(r.chapter), listed = index.listed(r), w = walkContinue(r, index, { finale: false });
    const named = [...listed.entries()].filter(([, t]) => t !== 'never').map(([c]) => c);
    const start = r.start_chapter == null ? null : Number(r.start_chapter);
    const near = start == null ? named : named.filter((c) => c <= start && start - c <= 5);
    const lo = start != null ? Math.min(start, ...near) : named.length ? Math.min(...named) : end;
    // the column: the stored list, less its pieces; a row with no list shows its START to its END, or its END alone
    const column = r.chapters_adapted == null ? (start != null ? Array.from({ length: Math.floor(end) - Math.floor(start) + 1 }, (_, k) => Math.floor(start) + k) : [end]) : named.filter((c) => c <= end);
    const pieces = [...listed.entries()].filter(([c, t]) => t === 'never' || c > end).map(([c]) => c);
    // a jump between two episodes: chapters past the furthest reached that this row starts beyond, none of them shown so far;
    // claimed only where the row says where it starts and no unmapped canon or mixed episode sits between
    const knowsStart = r.start_chapter != null || r.chapters_adapted != null;
    const between = prev != null && Array.from({ length: e - prev - 1 }, (_, k) => prev! + 1 + k).some(unmapped);
    const gap: number[] = [];
    if (top != null && knowsStart && !between && lo > Math.floor(top) + 1 && lo - top <= 100) for (let c = Math.floor(top) + 1; c < lo; c++) if (!index.finishedAt(c, e) && !listed.has(c)) gap.push(c);
    const skipped = [...gap, ...w.holes];
    const newTop = Math.max(top ?? 0, end);
    let furthest = Math.floor(newTop) + 1; while (furthest <= newTop + 500 && index.finishedAt(furthest, e)) furthest++;
    let forward = Math.floor(end) + 1; while (forward <= end + 500 && index.finishedAt(forward, e)) forward++;
    const value = mode === 'B' ? DASH : mode === 'C' ? String(furthest) : mode === 'N' ? String(w.value) : mode === 'F' ? String(index.endOpenAt(r, e) ? end : forward) : String(skipped.length ? Math.min(...skipped) : w.value);
    const out: string[] = [];
    if (mode === 'A' || mode === 'N' || mode === 'F') {
      const later = new Map<number, number | null>(skipped.map((c) => [c, index.finishedLaterBy(c, e)]));
      const filled = skipped.filter((c) => later.get(c) != null), never = skipped.filter((c) => later.get(c) == null);
      if (filled.length) out.push(`Skips ch ${fmt(filled)}, not adapted until ep ${fmt(filled.map((c) => later.get(c)!))}`);
      if (never.length) out.push(`Skips ch ${fmt(never)}, not adapted in later ep`);
    }
    if (index.endOpenAt(r, e)) out.push(`Ch ${end} partially adapted`);
    if ((mode === 'A' || mode === 'N' || mode === 'F') && !w.holes.length && w.finishedEarlier.chapters.length) out.push(`Ch ${fmt(w.finishedEarlier.chapters)} adapted in ep ${fmt(w.finishedEarlier.episodes)}`);
    if (pieces.length) out.push(`[pieces: ch ${fmt(pieces)}]`);
    if (e >= a) {
      console.log(`| ${e} | ${type} | ${fmt(column)} | ${value} | ${out.join(' · ')} |`);
      console.log(`    stored list: ${r.chapters_adapted ?? '(none)'} | START ${r.start_chapter ?? '-'} END ${r.chapter} | stored point ${r.continue_chapter ?? '-'} ${r.continue_kind ?? ''} ${r.continue_source ?? ''} | today's walk ${w.value} ${w.kind}${between ? ' | an unmapped episode sits before this row' : ''}${knowsStart ? '' : ' | an END alone'}`.slice(0, 330));
    }
    top = newTop; prev = e;
  }
}
