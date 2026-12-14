import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildCoverage, spanContributions, walkContinue } from '../../../../../scripts/ingest/lib/coverage';
import { isAnchorSuppressed } from '../../../../../scripts/ingest/lib/rulings/anchor-suppressed';
// Builds the page that draws the continue point on real series by my rulings of 2026-12-13 (RM58): the point flows
// forward, an episode's skips are a note with what became of each chapter, every empty cell is an em dash, an
// out-of-order series shows no point.
// A sketch for my eye, on a pulled copy of the data: nothing here is the product's code, and nothing is written back.
//   npx tsx build.ts <data folder>     then     python3 -I ~/Projects/claude-kit/tooling/page-kit.py build ../index.html
// It refuses to write the page when a row I ruled on by hand does not come out as ruled (the CHECKS at the foot).
const D = process.argv[2];
if (!D) { console.error('usage: build.ts <data folder>'); process.exit(1); }
const HERE = dirname(process.argv[1]);
const L = (n: string) => readFileSync(`${D}/${n}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const SERIES = ['food-wars', 'one-piece', 'kenichi-the-mightiest-disciple', 'the-100-girlfriends-who-really-really-really-really-really-love-you', 'the-promised-neverland',
  'naruto-shippuden', 'bleach', 'the-apothecary-diaries', 'sket-dance', 'gintama'];
// a note that says what an episode with no chapters adapts, in the labels I agreed (docs/labels.md on rm58-wave4b)
const SAYS: Record<string, string> = { 'adopted:author': 'Accepted, by the author', 'adopted:studio': 'Accepted, by the studio', 'adopted:community': 'Accepted, by the fans', adopted: 'Accepted',
  side_story: 'Side story', chain_source: 'Same story, other series', side_source: 'Another work', loose_parallel: 'Loosely follows', recap: 'Recap of earlier episodes', partial: 'Part of the chapter', graft: 'Moved scene' };
const all = { anchors: L('anchors-full'), notes: L('notes-full'), eps: L('episodes'), kinds: L('annotations'), series: L('series-full') };
const segments = (s: string) => { const out: string[] = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d = Math.max(0, d - 1); if ((ch === ',' || ch === ';') && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
const span = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);

type Row = { e: number; t: string; c: number[] | null; p: number | null; sk: any[][]; pa: number; so: [number[], number[]] | null; pc: any[][]; ca: number[][]; why: string[]; last: string | null };
const out: any[] = [];
const reach: string[] = [];
for (const sid of SERIES) {
  const meta = all.series.find((s) => s.id === sid);
  if (!meta) { console.error(`no series ${sid}`); process.exit(1); }
  const anchors = all.anchors.filter((r) => r.series_id === sid && r.chapter != null).map((r) => ({ ...r })).sort((x, y) => x.episode - y.episode);
  const notes = all.notes.filter((r) => r.series_id === sid);
  const eps = new Map<number, any>(all.eps.filter((r) => r.series_id === sid).map((e) => [e.number, e]));
  const says = new Map<number, string[]>();
  for (const k of all.kinds.filter((r) => r.series_id === sid)) { const w = SAYS[k.basis ? `${k.kind}:${k.basis}` : k.kind] ?? SAYS[k.kind]; if (w) says.set(k.episode, [...new Set([...(says.get(k.episode) ?? []), w])]); }
  const canonish = (e: number) => { const t = eps.get(e)?.type; return t === undefined || t === 'canon' || t === 'mixed'; };
  const held = new Set(anchors.filter((r) => canonish(r.episode)).map((r) => r.episode));
  // not mapped: canon or mixed, no chapters, not ruled position-less, and no note that says what it adapts
  const notMapped = (e: number) => { const t = eps.get(e)?.type; return (t === 'canon' || t === 'mixed') && !held.has(e) && !isAnchorSuppressed(sid, e) && !says.has(e); };
  const gapOf = (a: number, b: number) => span(a + 1, b - 1).some(notMapped);
  // a row that stores its last chapter alone starts on the chapter after the previous episode's last, as the app works it
  // out today (src/lib/mapping.ts), where the row before it is mapped and ends below it
  let before: any = null;
  for (const r of anchors) {
    if (!canonish(r.episode)) continue;
    if (r.start_chapter == null && r.chapters_adapted == null && before && !gapOf(before.episode, r.episode) && Number(before.chapter) < Number(r.chapter)) {
      r.start_chapter = Math.min(Number(r.chapter), Math.floor(Number(before.chapter)) + 1);
      r.chapters_adapted = r.start_chapter === Number(r.chapter) ? String(r.chapter) : `${r.start_chapter}-${r.chapter}`;
    }
    before = r;
  }
  const index = buildCoverage(anchors as any, notes as any, (e) => eps.get(e)?.type);
  const rowOf = new Map(index.rows.map((r) => [r.episode, r]));
  const rows: Row[] = [];
  const named = new Map<number, { fill: number; x: number }>();
  let top: number | null = null, prev: number | null = null, back = 0;
  const numbers = [...new Set([...eps.keys(), ...rowOf.keys()])].sort((x, y) => x - y);
  for (const e of numbers) {
    const r = rowOf.get(e), type = eps.get(e)?.type ?? 'canon';
    if (!r) { rows.push({ e, t: type, c: null, p: null, sk: [], pa: 0, so: null, pc: [], ca: [], why: type === 'filler' ? [] : (says.get(e) ?? []), last: null }); continue; }
    const end = Number(r.chapter), start = r.start_chapter == null ? null : Number(r.start_chapter), listed = index.listed(r);
    const w = walkContinue(r, index, { finale: false });
    const namedHere = [...listed.entries()].filter(([, t]) => t !== 'never').map(([c]) => c);
    const near = start == null ? namedHere : namedHere.filter((c) => c <= start && start - c <= 5);
    const lo = start != null ? Math.min(start, ...near) : namedHere.length ? Math.min(...namedHere) : end;
    // the column and the pieces, read from the stored list segment by segment
    const column = new Set<number>(), tails: number[] = [], scenes: number[] = [];
    if (r.chapters_adapted == null) for (const c of start != null ? span(Math.floor(start), Math.floor(end)) : [end]) column.add(c);
    else for (const seg of segments(String(r.chapters_adapted))) {
      if (/^v(ol(ume)?)?\.?[\s-]*\d/i.test(seg)) continue;
      const m = spanContributions(seg), cs = [...m.keys()];
      if (!cs.length) continue;
      const whole = start != null && Math.min(...cs) === start && Math.max(...cs) === end;
      for (const [c, t] of m) {
        // a chapter the list marks as a part and that sits before the episode's START is a tail of the one before (A47)
        const tail = /tail|closing|last pages|final pages|end of/i.test(seg);
        if (tail && start != null && c < start) tails.push(c);
        else if (c <= end && (whole || c === start || c === end || t === 'whole' || (t === 'part' && (start == null || c >= start)))) column.add(c);
        else (tail ? tails : scenes).push(c);
      }
    }
    if (!column.size) column.add(end);
    const farBack = start != null && [...column].some((c) => start - c > 5);
    if (farBack) reach.push(`${sid} ${e}: ${[...column].sort((x, y) => x - y).join(', ')}`);
    // skipped: chapters past the furthest reached that this row starts beyond, and chapters it jumps inside; each said once
    const knowsStart = r.start_chapter != null || r.chapters_adapted != null;
    const across = prev != null && gapOf(prev, e) ? 1 : 0;
    // a skip is [chapter, fate, episodes, across]: fate 2 previously adapted (by those episodes), 1 adapted later (by that one), 0 never
    const sk: any[][] = [];
    const earlier = (c: number) => [...new Set((index.byChapter.get(c) ?? []).filter((k) => k.episode < e && (k.touch === 'whole' || k.isStart || k.isEnd)).map((k) => k.episode))].sort((x, y) => x - y);
    // a skip is what the reader sees missing: every chapter between two chapters of the cell (a jump of more than 100 is
    // another numbering, never a skip), and every chapter between the furthest reached and the cell's first
    const cell = [...column].sort((x, y) => x - y), shown = new Set<number>([...cell, ...tails, ...scenes]);
    const first = cell[0];
    if (top != null && knowsStart && first > Math.floor(top) + 1 && first - top <= 100) for (const c of span(Math.floor(top) + 1, Math.ceil(first) - 1)) if (!index.finishedAt(c, e) && !shown.has(c)) { const f = index.finishedLaterBy(c, e); sk.push([c, f ? 1 : 0, f ? [f] : [], across]); }
    for (let k = 1; k < cell.length; k++) {
      if (cell[k] - cell[k - 1] > 100) continue;
      for (const c of span(Math.floor(cell[k - 1]) + 1, Math.ceil(cell[k]) - 1)) {
        if (shown.has(c)) continue;
        if (index.finishedAt(c, e)) { sk.push([c, 2, earlier(c), 0]); continue; }
        const f = index.finishedLaterBy(c, e); sk.push([c, f ? 1 : 0, f ? [f] : [], 0]);
      }
    }
    // carried: chapters an earlier row skipped that a later episode adapts and none has yet
    const ca = [...named.entries()].filter(([c, v]) => v.fill > e && !index.finishedAt(c, e) && !column.has(c) && !sk.some((s) => s[0] === c)).map(([c, v]) => [c, v.fill, v.x]);
    for (const [c, fate, by, x] of sk) if (fate === 1) named.set(c, { fill: by[0], x });
    // the point: the last chapter while it is partly adapted, else the next chapter no episode so far has adapted
    const open = index.endOpenAt(r, e);
    let fwd = Math.floor(end) + 1; while (fwd <= end + 500 && index.finishedAt(fwd, e)) fwd++;
    const stepped = open ? [] : span(Math.floor(end) + 1, fwd - 1);
    const steppedBy = new Set<number>();
    for (const c of stepped) for (const k of index.byChapter.get(c) ?? []) if (k.episode <= e && (k.touch === 'whole' || k.isStart || k.isEnd)) steppedBy.add(k.episode);
    // a piece is [its first chapter, its words], so the page can order a row's notes by chapter
    const pc: any[][] = [];
    if (tails.length) { const s = [...new Set(tails)].sort((x, y) => x - y); pc.push([s[0], `End of ch ${s.join(', ')}`]); }
    if (scenes.length) { const s = [...new Set(scenes)].sort((x, y) => x - y); pc.push([s[0], `${s.length > 1 ? 'Scenes' : 'Scene'} from ch ${s.join(', ')}`]); }
    if (top != null && (start ?? end) < top) back++;
    rows.push({ e, t: type, c: [...column].sort((x, y) => x - y), p: open ? end : fwd, sk, pa: open ? end : 0, so: stepped.length ? [stepped, [...steppedBy].sort((x, y) => x - y)] : null, pc, ca, why: [], last: null });
    top = Math.max(top ?? 0, end); prev = e;
  }
  // the last episode's line, where the anime is finished and its last canon or mixed episode is mapped
  const lastRow = [...rows].reverse().find((r) => r.c);
  if (lastRow && meta.status === 'finished' && !numbers.some((e) => e > lastRow.e && notMapped(e))) {
    const total = meta.total_chapters;
    const leftOut = rows.some((r) => r.sk.some((x) => x[1] === 0));
    if (meta.manga_status === 'finished' && total != null && lastRow.p != null && lastRow.p > total) { lastRow.last = leftOut ? `Last episode · manga runs to ch ${total}` : 'Manga fully adapted'; lastRow.p = null; }
    else lastRow.last = meta.manga_status === 'finished' && total != null ? `Last episode · manga runs to ch ${total}` : meta.manga_status === 'publishing' ? 'Last episode · manga ongoing' : 'Last episode';
  }
  const mapped = rows.filter((r) => r.c).length;
  out.push({ id: sid, title: meta.title, mapped, back, ooo: mapped >= 5 && back / mapped > 0.5, notMapped: rows.filter((r) => !r.c && notMapped(r.e)).length, rows: rows.map((r) => [r.e, r.t, r.c, r.p, r.sk, r.pa, r.so, r.pc, r.ca, r.why, r.last]) });
}

// rows I ruled on by hand, 2026-12-13: the page is not written unless each comes out as ruled
const at = (sid: string, e: number) => out.find((s) => s.id === sid).rows.find((r: any[]) => r[0] === e);
// The 100 Girlfriends 35 holds 79 and 134: every chapter between them is a skip (my note of 2026-12-13, on round 2)
const GF35 = ['80:0:', '81:2:33', '82:2:34', '83:2:34', '84:0:', '85:1:36', ...Array.from({ length: 48 }, (_, k) => `${86 + k}:0:`)].join('|');
const CHECKS: [string, number, number | null, string][] = [
  ['food-wars', 15, 42, '35:1:17|36:1:17|37:1:17|38:1:18|39:1:18'], ['food-wars', 16, 45, ''], ['food-wars', 17, 38, ''], ['food-wars', 18, 45, ''], ['food-wars', 19, 46, ''],
  ['one-piece', 425, 530, '529:0:'], ['one-piece', 432, 532, ''], ['one-piece', 453, null, ''], ['one-piece', 510, 594, '592:2:508,509'],
  ['kenichi-the-mightiest-disciple', 38, 103, '100:0:'], ['kenichi-the-mightiest-disciple', 53, 151, '147:0:'], ['kenichi-the-mightiest-disciple', 55, 110, ''], ['kenichi-the-mightiest-disciple', 56, 178, '173:1:58|174:1:58'],
  ['the-100-girlfriends-who-really-really-really-really-really-love-you', 19, 40, '37:1:24'], ['the-100-girlfriends-who-really-really-really-really-really-love-you', 22, 47, '44:0:'],
  ['the-100-girlfriends-who-really-really-really-really-really-love-you', 33, 82, '78:0:|79:1:35|80:0:'],
  ['the-100-girlfriends-who-really-really-really-really-really-love-you', 35, 135, GF35],
  ['naruto-shippuden', 120, 245, ''], ['the-apothecary-diaries', 26, 44, '42:0:'],
];
const wrong: string[] = [];
for (const [sid, e, point, skips] of CHECKS) {
  const r = at(sid, e); const got = r ? r[4].map((s: any[]) => `${s[0]}:${s[1]}:${s[2].join(',')}`).join('|') : 'no row';
  if (!r || r[3] !== point || got !== skips) wrong.push(`${sid} ${e}: point ${r?.[3]} (ruled ${point}), skips ${got} (ruled ${skips})`);
}
const fw = at('food-wars', 18), op = at('one-piece', 453);
if (JSON.stringify(fw[6]) !== '[[40,41,42,43,44],[15,16]]') wrong.push(`food-wars 18: stepped over ${JSON.stringify(fw[6])}`);
if (JSON.stringify(op[9]) !== '["Side story"]') wrong.push(`one-piece 453: says ${JSON.stringify(op[9])}`);
if (wrong.length) { console.error('not as ruled:\n  ' + wrong.join('\n  ')); process.exit(1); }

const template = readFileSync(join(HERE, '..', 'template.html'), 'utf8');
for (const marker of ['/*DATA*/null', '<!--PAGE-KIT-->']) if (template.split(marker).length !== 2) { console.error(`template.html: the marker ${marker} must stand exactly once`); process.exit(1); }
const text = JSON.stringify({ built: '2026-12-13', series: out });
writeFileSync(join(HERE, '..', 'index.html'), template.split('<!--PAGE-KIT-->').join('<style data-from="page-kit"></style>').split('/*DATA*/null').join(text));
console.log(`rows whose cell reaches more than five chapters back of the START: ${reach.length} | ${reach.slice(0, 40).join(' | ')}`);
console.log(`index.html ${template.length + text.length} bytes | ${out.map((s) => `${s.id.slice(0, 14)} ${s.rows.length} rows, ${s.mapped} mapped, ${s.back} back${s.ooo ? ', out of order' : ''}`).join(' | ')} | ${CHECKS.length + 2} ruled rows checked`);
