import { readFileSync } from 'node:fs';
import { buildCoverage, walkContinue } from '../../../../../scripts/ingest/lib/coverage';
import { isAnchorSuppressed } from '../../../../../scripts/ingest/lib/rulings/anchor-suppressed';
// Rough counts behind the continue point's open questions (RM58): why an episode holds no chapters, a point that lands on
// chapters an unmapped episode may hold, how far out of order a series runs, and a jump between two episodes.
// Run from the repo root: npx tsx open-points.ts <data folder> [<series id> <first episode> <last episode>]...
const D = process.argv[2]; if (!D) { console.error('usage: open-points.ts <data folder> [<series id> <first ep> <last ep>]...'); process.exit(1); }
const L = (n: string) => readFileSync(`${D}/${n}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const group = (xs: any[]) => { const m = new Map<string, any[]>(); for (const x of xs) m.set(x.series_id, [...(m.get(x.series_id) ?? []), x]); return m; };
// notes-full holds the notes that name chapters (partial, graft, divergence, unverified); annotations holds every kind, with no chapters
const A = group(L('anchors-full')), N = group(L('notes-full')), E = group(L('episodes')), K = group(L('annotations'));
const series = new Map<string, any>(L('series-full').map((s) => [s.id, s]));
const ranges = (xs: number[]) => { const o: string[] = []; for (let i = 0; i < xs.length; i++) { let j = i; while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1) j++; o.push(j - i >= 2 ? `${xs[i]}-${xs[j]}` : xs.slice(i, j + 1).join(', ')); i = j; } return o.join(', '); };
const RECORD = new Set(['adopted', 'side_source', 'chain_source', 'side_story', 'recap', 'graft', 'partial', 'loose_parallel']);

const recordKinds = new Map<string, number>();
const none = { filler: 0, ruled: 0, record: 0, unmapped: 0, other: 0 }; const unmappedBy = new Map<string, number>();
let back = 0, backUnknown = 0; const unknownSeries = new Map<string, number>(); const blockers = new Set<string>(); const unknownEx: string[] = [];
let skipsNever = 0, skipsUnknown = 0;
const shares: { sid: string; rows: number; back: number }[] = [];
let jumps = 0, jumpsOwn = 0, jumpsFilled = 0, jumpsUnknown = 0, endOnly = 0; const betweenEx: string[] = [], bigEx: string[] = []; const jumpSizes = { one: 0, few: 0, many: 0 };

type Ctx = { index: ReturnType<typeof buildCoverage>; eps: Map<number, any>; held: Set<number>; unmapped: { ep: number; lo: number; hi: number }[] };
const ctx = new Map<string, Ctx>();
for (const [sid, anchors] of A) {
  if (series.get(sid)?.mapping_mode === 'loose') continue;
  const eps = new Map<number, any>((E.get(sid) ?? []).map((e) => [e.number, e]));
  const notes = N.get(sid) ?? [];
  const index = buildCoverage(anchors as any, notes as any, (e) => eps.get(e)?.type);
  if (!index.rows.length) continue;
  const held = new Set(index.rows.map((r) => r.episode));
  const kinds = new Map<number, Set<string>>(); for (const n of [...notes, ...(K.get(sid) ?? [])]) kinds.set(n.episode, (kinds.get(n.episode) ?? new Set()).add(n.kind));
  for (const e of eps.values()) if (!held.has(e.number) && (e.type === 'canon' || e.type === 'mixed')) for (const k of kinds.get(e.number) ?? []) if (RECORD.has(k)) recordKinds.set(k, (recordKinds.get(k) ?? 0) + 1);
  // an unmapped canon or mixed episode, and the stretch of chapters it may hold: above the last END before it, below the next START after it
  const unmapped: Ctx['unmapped'] = [];
  for (const e of [...eps.values()].sort((x, y) => x.number - y.number)) {
    if (held.has(e.number)) continue;
    if (e.type === 'filler') { none.filler++; continue; }
    if (e.type !== 'canon' && e.type !== 'mixed') { none.other++; continue; }
    if (isAnchorSuppressed(sid, e.number)) { none.ruled++; continue; }
    if ([...(kinds.get(e.number) ?? [])].some((k) => RECORD.has(k))) { none.record++; continue; }
    none.unmapped++; unmappedBy.set(sid, (unmappedBy.get(sid) ?? 0) + 1);
    const before = index.rows.filter((r) => r.episode < e.number), after = index.rows.find((r) => r.episode > e.number);
    const lo = before.length ? Math.max(...before.map((r) => Number(r.chapter))) : 0;
    const hi = after ? Number(after.start_chapter ?? after.chapter) : Infinity;
    unmapped.push({ ep: e.number, lo, hi });
  }
  ctx.set(sid, { index, eps, held, unmapped });
  let top: number | null = null, prev: number | null = null, backRows = 0;
  for (const r of index.rows) {
    const w = walkContinue(r, index, { finale: false });
    const start = Number(r.start_chapter ?? r.chapter);
    if (top != null && start < top) backRows++;
    // 8: the point lands below the furthest chapter reached, on a chapter an earlier unmapped episode may hold
    if (top != null && w.value <= top) {
      back++;
      const b = unmapped.filter((u) => u.ep < r.episode && w.value > u.lo && w.value < u.hi);
      if (b.length) { backUnknown++; unknownSeries.set(sid, (unknownSeries.get(sid) ?? 0) + 1); for (const u of b) blockers.add(`${sid}:${u.ep}`); if (unknownEx.length < 40) unknownEx.push(`${sid} ${r.episode}: list ${r.chapters_adapted ?? '-'}, walk ${w.value} ${w.kind}, top ${top}, stored ${r.continue_chapter ?? '-'}, unmapped before: ${ranges(b.map((u) => u.ep))}`); }
    }
    // a skip inside an episode that no later episode fills, with a later unmapped episode that may hold it
    if (w.holes.length && !index.finishedLaterBy(w.holes[0], r.episode)) { skipsNever++; if (unmapped.some((u) => u.ep > r.episode && w.holes[0] > u.lo && w.holes[0] < u.hi)) skipsUnknown++; }
    // 13: a jump between two mapped episodes
    // a row with no START and no list (an END alone) says nothing of where it began: never a jump
    if (top != null && prev != null && r.start_chapter == null && r.chapters_adapted == null && start > Math.floor(top) + 1) endOnly++;
    else if (top != null && prev != null && start > Math.floor(top) + 1 && start - top <= 100) {
      const gap: number[] = []; for (let c = Math.floor(top) + 1; c < start; c++) if (!index.finishedAt(c, r.episode) && !index.listed(r).has(c)) gap.push(c);
      if (gap.length) {
        jumps++;
        const between = unmapped.filter((u) => u.ep > prev! && u.ep < r.episode);
        if (between.length) { jumpsUnknown++; if (betweenEx.length < 400) betweenEx.push(`${sid} ${prev}->${r.episode}: top ${top}, starts ${start}, unread ${ranges(gap)}, unmapped between: ${ranges(between.map((u) => u.ep))}`); } else { jumpsOwn++; if (index.finishedLaterBy(gap[0], r.episode)) jumpsFilled++; if (gap.length === 1) jumpSizes.one++; else if (gap.length <= 5) jumpSizes.few++; else { jumpSizes.many++; if (bigEx.length < 12) bigEx.push(`${sid} ${prev}->${r.episode}: top ${top}, starts ${start}, unread ${ranges(gap)}, later ep ${index.finishedLaterBy(gap[0], r.episode)}`); } }
      }
    }
    top = Math.max(top ?? 0, Number(r.chapter)); prev = r.episode;
  }
  shares.push({ sid, rows: index.rows.length, back: backRows });
}
console.log(`7. episodes with no chapters on ${ctx.size} mapped series: filler ${none.filler}; canon or mixed ruled position-less ${none.ruled}; canon or mixed with a record of what they adapt ${none.record}; canon or mixed with nothing (not mapped) ${none.unmapped}; other types ${none.other}`);
console.log('   notes on a canon or mixed episode with no chapters, by kind: ' + [...recordKinds].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
console.log('   not mapped, by series: ' + [...unmappedBy].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([s, n]) => `${s} ${n}`).join(', ') + ` (${unmappedBy.size} series)`);
console.log(`8. points that land at or below the furthest chapter reached: ${back}; of those, on a chapter an earlier unmapped episode may hold: ${backUnknown} on ${unknownSeries.size} series, behind ${blockers.size} unmapped episodes`);
console.log('   by series: ' + [...unknownSeries].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([s, n]) => `${s} ${n}`).join(', '));
for (const x of unknownEx) console.log('   ', x);
console.log(`   skips inside an episode no later episode fills: ${skipsNever}; with a later unmapped episode that may hold the first skipped chapter: ${skipsUnknown}`);
const pct = (s: { rows: number; back: number }) => (s.rows ? (100 * s.back) / s.rows : 0);
const bucket = (lo: number, hi: number) => shares.filter((s) => s.rows >= 5 && pct(s) > lo && pct(s) <= hi);
console.log(`9. share of a series' mapped episodes that start below the furthest chapter reached (series with 5 or more mapped): none ${shares.filter((s) => s.rows >= 5 && s.back === 0).length}; up to 5% ${bucket(0, 5).length}; 5-10% ${bucket(5, 10).length}; 10-20% ${bucket(10, 20).length}; 20-35% ${bucket(20, 35).length}; 35-50% ${bucket(35, 50).length}; over 50% ${bucket(50, 100).length}`);
console.log('   over 10%: ' + shares.filter((s) => s.rows >= 5 && pct(s) > 10).sort((a, b) => pct(b) - pct(a)).map((s) => `${s.sid} ${s.back}/${s.rows} ${pct(s).toFixed(0)}%`).join(', '));
console.log('   named: ' + ['food-wars', 'one-piece', 'naruto-shippuden', 'my-hero-academia', 'reborn'].map((id) => { const s = shares.find((x) => x.sid === id); return s ? `${id} ${s.back}/${s.rows} ${pct(s).toFixed(0)}%` : `${id} -`; }).join(', '));
console.log(`13. jumps between two mapped episodes that leave unread chapters: ${jumps}; an unmapped episode between them: ${jumpsUnknown}; none between: ${jumpsOwn} (one chapter ${jumpSizes.one}, two to five ${jumpSizes.few}, six or more ${jumpSizes.many}), filled by a later episode: ${jumpsFilled}; left out of the count, an END alone with no START or list: ${endOnly}`);
for (const x of bigEx) console.log('    six or more:', x);
for (const x of betweenEx.filter((x) => /^(bleach|naruto|one-piece|food-wars|kurokos-basketball|my-hero-academia|haikyu|black-clover) /.test(x)).slice(0, 14)) console.log('   ', x);

// a series' rows: today's walk, the walk with a jump between episodes counted as a skip, and the chapters unread so far
for (let i = 3; i + 2 < process.argv.length; i += 3) {
  const sid = process.argv[i], a = Number(process.argv[i + 1]), b = Number(process.argv[i + 2]); const c = ctx.get(sid);
  if (!c) { console.log(`\n${sid}: not a mapped series`); continue; }
  console.log(`\n${sid} ${a}-${b}`);
  const first = Math.min(...c.index.rows.map((r) => Number(r.start_chapter ?? r.chapter)));
  let top: number | null = null;
  for (const r of c.index.rows) {
    if (r.episode > b) break;
    const start = Number(r.start_chapter ?? r.chapter);
    if (r.episode >= a) {
      const w = walkContinue(r, c.index, { finale: false });
      const gap: number[] = []; if (top != null && start > Math.floor(top) + 1 && start - top <= 100) for (let ch = Math.floor(top) + 1; ch < start; ch++) if (!c.index.finishedAt(ch, r.episode) && !c.index.listed(r).has(ch)) gap.push(ch);
      const newTop = Math.max(top ?? 0, Number(r.chapter));
      const unread: number[] = []; for (let ch = first; ch <= newTop; ch++) if (!c.index.finishedAt(ch, r.episode)) unread.push(ch);
      const fill = gap.length ? [...new Set(gap.map((g) => c.index.finishedLaterBy(g, r.episode)).filter((x): x is number => x != null))].sort((x, y) => x - y) : [];
      console.log(`  ${r.episode} | ${c.eps.get(r.episode)?.type} | list: ${r.chapters_adapted ?? `(none) ${r.start_chapter ?? ''}-${r.chapter}`} | today ${w.value} ${w.kind}${w.holes.length ? ` holes[${ranges(w.holes)}]` : ''} | jump over [${ranges(gap)}]${gap.length ? ` filled by ep [${fill}]` : ''} | furthest ${newTop}, unread so far ${unread.length}: ${ranges(unread).slice(0, 90)}`);
    }
    top = Math.max(top ?? 0, Number(r.chapter));
  }
  for (let e = a; e <= b; e++) if (!c.held.has(e)) console.log(`  ${e} | ${c.eps.get(e)?.type ?? 'no row'} | no chapters${isAnchorSuppressed(sid, e) ? ' (ruled position-less)' : ''}`);
}
