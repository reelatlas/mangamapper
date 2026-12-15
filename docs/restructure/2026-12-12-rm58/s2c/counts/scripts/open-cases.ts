// Read-only counts the third blind read of RM78 asked for (2026-12-15). Run from the repo root:
//   npx tsx --env-file=.env.ingest /private/tmp/.../open-cases.ts --dry-run
// --dry-run makes lib/db's client refuse every write.
import { selectAll } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/db';
import { convertSeries, workNotStored, onlyFillerBetween, type ConvertPosition } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/episode-chapters-convert';

type Stored = ConvertPosition & { series_id: string; start_chapter: number | null; chapter: number | null };

const ints = (s: string): number[] => {
  const out: number[] = [];
  for (const m of s.matchAll(/(?<![A-Za-z])(\d+)(?:\.\d+)?(?:\s*[-–]\s*(\d+))?/g)) {
    const a = Number(m[1]), b = m[2] == null ? a : Number(m[2]);
    if (b >= a && b - a < 400) for (let n = a; n <= b; n++) out.push(n); else out.push(a);
  }
  return out;
};
const outsideParens = (s: string) => s.replace(/\([^()]*\)/g, ' ').replace(/\([^()]*\)/g, ' ');
const insideParens = (s: string) => [...s.matchAll(/\(([^()]*)\)/g)].map((m) => m[1]).join(' ; ');
// inside a parenthesis: drop page, episode and volume talk before reading numbers
const notPages = (s: string) => s.replace(/\d+\s*\/\s*\d+/g, ' ').replace(/\d+(?:st|nd|rd|th)\b/gi, ' ').replace(/\d+\s*-?\s*(?:pages?|panels?|min|sec|s\b)/gi, ' ').replace(/\b(?:ch(?:apter)?s?\.?)\s*/gi, ' ').replace(/\b(?:pp?|pages?|eps?|episodes?|vols?|v|volume)\.?\s*\d+(?:\s*[-–,]\s*\d+)*(?:\s*-\s*end)?/gi, ' ');

async function main() {
  const stored = await selectAll<Stored>('chapter_anchors', 'series_id, episode, chapters_adapted, source, start_chapter, chapter', (q) => q.order('series_id').order('episode'));
  const series = await selectAll<{ id: string; source_type: string | null }>('series', 'id, source_type', (q) => q.order('id'));
  const episodes = await selectAll<{ series_id: string; number: number; type: string }>('episodes', 'series_id, number, type', (q) => q.order('series_id').order('number'));
  const sourceType = new Map(series.map((s) => [s.id, s.source_type]));
  const types = new Map<string, Map<number, string>>();
  for (const e of episodes) types.set(e.series_id, (types.get(e.series_id) ?? new Map()).set(e.number, e.type));
  const bySeries = new Map<string, Stored[]>();
  for (const p of stored) bySeries.set(p.series_id, [...(bySeries.get(p.series_id) ?? []), p]);

  const open: string[] = [], emptyStart: string[] = [], k6: string[] = [], greedyOut: string[] = [], greedyIn: string[] = [];
  let rowsTotal = 0, partial = 0, whole = 0;
  for (const [id, ps] of bySeries) {
    const tps = types.get(id) ?? new Map<number, string>();
    const conv = convertSeries(id, ps, { workNotStored: workNotStored(sourceType.get(id)), episodeTypes: tps });
    const pos = new Map(ps.map((p) => [p.episode, p]));
    const listOf = new Map(conv.lists.map((l) => [l.episode, l]));
    const eps = ps.map((p) => p.episode).sort((a, b) => a - b);
    const withSentence = eps.filter((e) => (pos.get(e)!.chapters_adapted ?? '').trim() !== '');
    rowsTotal += conv.rows.length;
    const rowsBy = new Map<number, typeof conv.rows>();
    for (const r of conv.rows) rowsBy.set(r.episode!, [...(rowsBy.get(r.episode!) ?? []), r]);
    for (const [ep, rows] of rowsBy) {
      const i = withSentence.indexOf(ep);
      const neighbors = [withSentence[i - 1], withSentence[i + 1]].filter((x) => x != null) as number[];
      for (const r of rows) {
        const c = Number(r.chapter);
        if (r.extent === 'partially_adapted') {
          partial++;
          for (const n of neighbors) {
            const np = pos.get(n)!, nl = listOf.get(n)!;
            const names = ints(outsideParens(np.chapters_adapted ?? '')).includes(c);
            if (!names) continue;
            const outside = (np.chapter != null && c > Number(np.chapter)) || (np.start_chapter != null && c < Number(np.start_chapter));
            // 1. the partner itself waits as outside START to END, and the shared chapter is the one outside
            if ((nl as { reason?: string }).reason === 'outside_start_end' && outside) open.push(`${id} ${ep} ch ${c} | partner ep ${n}: ${np.chapters_adapted} [START ${np.start_chapter} END ${np.chapter}]`);
            // 2. the later partner's START is empty
            if (n > ep && np.start_chapter == null) emptyStart.push(`${id} ${ep} ch ${c} | ep ${n}: ${np.chapters_adapted} [START empty END ${np.chapter}]`);
          }
        } else {
          whole++;
          // 4. a greedy reading of every other position's sentence
          for (const o of ps) {
            if (o.episode === ep || !o.chapters_adapted) continue;
            if (ints(outsideParens(o.chapters_adapted)).includes(c)) greedyOut.push(`${id} ${ep} ch ${c} whole | ep ${o.episode}: ${o.chapters_adapted}`);
            else if (ints(notPages(insideParens(o.chapters_adapted))).includes(c)) greedyIn.push(`${id} ${ep} ch ${c} whole | ep ${o.episode}: ${o.chapters_adapted}`);
          }
        }
      }
      // 3. K6: this list's END is written whole, and the next position (only filler between) stores START on it
      const me = pos.get(ep)!;
      const endRow = rows.find((r) => Number(r.chapter) === Number(me.chapter));
      const j = eps.indexOf(ep);
      const next = eps[j + 1];
      if (endRow && endRow.extent === 'whole' && next != null && onlyFillerBetween(ep, next, tps)) {
        const np = pos.get(next)!;
        if (np.start_chapter != null && Number(np.start_chapter) === Number(me.chapter)) k6.push(`${id} ${ep} END ${me.chapter} whole: ${me.chapters_adapted} | ep ${next}: ${np.chapters_adapted ?? 'null'} [START ${np.start_chapter} END ${np.chapter}]`);
      }
    }
  }
  const show = (name: string, xs: string[], n = 400) => {
    console.log(`\n${name}: ${xs.length}`);
    const step = Math.max(1, Math.floor(xs.length / n));
    for (let i = 0; i < xs.length && i / step < n; i += step) console.log('   ' + xs[i].slice(0, 230));
  };
  console.log(`rows ${rowsTotal} · whole ${whole} · partially_adapted ${partial}`);
  show('1. OPEN CASE: a partial row whose partner waits outside START to END on that same chapter', open);
  show('2. boundary rows whose later partner stores no START', emptyStart, 6);
  show('3. K6: END written whole while the next position stores START on it', k6);
  show('4a. a whole row whose chapter another position names anywhere outside parentheses (greedy)', greedyOut);
  show('4b. a whole row whose chapter another position names inside a parenthesis, page talk aside', greedyIn);
}
main().then(() => process.exit(0));
