// RM78 step 4, the workshop's page (2026-12-20; its rounds: ../RECORD.md): a SKETCH of the recommended rules, run on the stored rows so
// the page's examples are real. It is not the repo's walk and nothing reads it but this page: the build (step 3) writes
// the rules into lib/ with their cases. What it sketches, each my words of 2026-12-20 or the recommendation put to me:
//  - the chapters list: every chapter the episode adapts, whole, shortened or in part; a scene from another chapter, a
//    glimpse and a re-shown chapter are not in it and are named in the note (my ruling of 2026-12-20, round 5, which is
//    my answer of 2026-12-16 again: a bigger piece from elsewhere is a part, and a part is in the list);
//  - the rest of a chapter after a glimpse counts as the whole chapter;
//  - a chapter is finished at the first episode that holds it whole, else at the last episode that shows a new part
//    of it (my answer of 2026-12-16), and a chapter shown only once, as a part, is never finished;
//  - the continue point: the episode's last chapter in order where it stops partway through it, else the next chapter
//    not yet finished; a chapter left open earlier in the episode, a scene and a skip never move it (C1 and C2 as they
//    stand; the "earliest chapter left open" of round 2 was reversed by me the same day);
//  - the note: one phrase a fact, ordered by the first chapter each names, joined by " · "; every part is named
//    "partially adapted", and where it began is said only when its earlier part stands further back than the last
//    BEGUN_WINDOW canon or mixed episodes (../RULES.md, lines 14 and 15).
// What it does not do: a skip is taken from today's note where today's list agrees with the rows, and worked out only
// from the rows otherwise (no rule for an episode not mapped between two rows).
import { formatNumbers } from '../../../../scripts/ingest/lib/coverage';

export type SRow = { episode: number; chapter: number; extent: string; weight: string | null; reshown: boolean; first_episode: number | null; pages_from: number | null; pages_to: number | null; certainty: string };
export type Rec = { chapters: string; start: number | null; end: number | null; value: number | null; kind: string; note: string; backend: string[] };

const story = (r: SRow) => !r.reshown && r.weight !== 'glimpse';
const moved = (r: SRow) => r.extent === 'moved_scene';
const wholeExtent = (r: SRow) => r.extent === 'whole' || r.extent === 'shortened';

/** how many canon or mixed episodes back a part's earlier part may stand before the note says where it began (my
 *  number of 2026-12-20: "within the last like 5 episodes that are either ... mixed or ... have any canon") */
export const BEGUN_WINDOW = 5;

export function sketchSeries(rows: SRow[], ends: Map<number, number>, starts: Map<number, number> = new Map(), story_episodes: number[] = [...ends.keys()]) {
  const byEp = new Map<number, SRow[]>();
  for (const r of rows) (byEp.get(r.episode) ?? byEp.set(r.episode, []).get(r.episode)!).push(r);
  const byCh = new Map<number, SRow[]>();
  for (const r of rows) (byCh.get(r.chapter) ?? byCh.set(r.chapter, []).get(r.chapter)!).push(r);
  // the rest of a chapter after a glimpse: a part that starts on the page after an earlier glimpse of the same chapter,
  // where no earlier episode shows story of it, counts as the whole chapter
  const afterGlimpse = new Set<SRow>();
  for (const r of rows) {
    if (!story(r) || moved(r) || r.extent !== 'partially_adapted' || r.pages_from == null) continue;
    const before = (byCh.get(r.chapter) ?? []).filter((x) => x.episode < r.episode);
    if (before.some(story)) continue;
    if (before.some((x) => x.weight === 'glimpse' && x.pages_to != null && x.pages_to + 1 === r.pages_from)) afterGlimpse.add(r);
  }
  const isWhole = (r: SRow) => story(r) && !moved(r) && (wholeExtent(r) || afterGlimpse.has(r));
  const isPart = (r: SRow) => story(r) && !moved(r) && !isWhole(r);
  const finishedAt = (c: number): number => {
    const rs = byCh.get(c) ?? [];
    const whole = rs.filter(isWhole).map((r) => r.episode);
    if (whole.length) return Math.min(...whole);
    const parts = [...new Set(rs.filter(isPart).map((r) => r.episode))];
    if (parts.length >= 2) return Math.max(...parts);
    // one part alone: finished there only where an earlier episode showed story of the chapter (a scene moved ahead)
    return parts.length === 1 && rs.some((r) => story(r) && r.episode < parts[0]) ? parts[0] : Infinity;
  };
  const firstShown = (c: number, before: number): number | null => {
    const eps = (byCh.get(c) ?? []).filter((r) => story(r) && r.episode < before).map((r) => r.episode);
    return eps.length ? Math.min(...eps) : null;
  };
  const estimate = (rs: SRow[]) => (rs.length && rs.every((r) => r.certainty === 'worked_out') ? ' (best estimate)' : '');
  const uniq = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

  function episode(ep: number, today: { cell: string; note: string } | null): Rec | null {
    const rs = byEp.get(ep);
    if (!rs) return null;
    const inOrder = uniq(rs.filter((r) => story(r) && !moved(r)).map((r) => r.chapter));
    const start = inOrder.length ? inOrder[0] : null, end = inOrder.length ? inOrder[inOrder.length - 1] : null;
    const partHere = (c: number) => rs.some((r) => r.chapter === c && isPart(r)) && !rs.some((r) => r.chapter === c && isWhole(r));
    const open = inOrder.filter((c) => partHere(c) && finishedAt(c) > ep);
    // C1 as it stands: the next episode with a position STARTS on this END, so the two share the chapter and this
    // episode stops partway through it, also where its own row holds the chapter whole (a row no page was read for)
    const later = [...starts.keys()].filter((e) => e > ep).sort((x, y) => x - y)[0];
    if (end != null && later != null && starts.get(later) === end && !open.includes(end)) open.push(end);
    open.sort((x, y) => x - y);
    let value: number | null = null, kind = 'Next chapter';
    const stepped: number[] = [];
    // my ruling of 2026-12-20, later the same day: the continue point follows the main continuity. It is the episode's
    // last chapter in order where the episode stops partway through it, else the next chapter not yet adapted; a
    // chapter left open earlier in the episode never pulls it back (the note names it)
    if (end != null && open.includes(end)) { value = end; kind = 'Partially adapted'; }
    else if (end != null) {
      let next = Math.floor(end) + 1;
      while (next <= end + 500 && finishedAt(next) <= ep) { stepped.push(next); next++; }
      value = next; if (stepped.length) kind = 'Next new chapter';
    }
    const parts: [number, string][] = [];
    const rowsOf = (cs: number[], f: (r: SRow) => boolean) => rs.filter((r) => cs.includes(r.chapter) && f(r));
    // a scene moved here
    const scenes = uniq(rs.filter((r) => story(r) && moved(r)).map((r) => r.chapter));
    if (scenes.length) parts.push([scenes[0], `${scenes.length > 1 ? 'Scenes' : 'Scene'} from ch ${formatNumbers(scenes)}${estimate(rowsOf(scenes, moved))}`]);
    // shown before
    const re = new Map<string, number[]>();
    for (const r of rs.filter((x) => x.reshown)) { const k = r.first_episode == null ? '' : String(r.first_episode); (re.get(k) ?? re.set(k, []).get(k)!).push(r.chapter); }
    for (const [k, cs] of re) parts.push([Math.min(...cs), `Ch ${formatNumbers(uniq(cs))} re-shown${k ? ` from ep ${k}` : ''}`]);
    // a glimpse
    const glimpses = uniq(rs.filter((r) => r.weight === 'glimpse' && !r.reshown).map((r) => r.chapter));
    if (glimpses.length) parts.push([glimpses[0], `Glimpse of ch ${formatNumbers(glimpses)}`]);
    // every chapter held as a part is named so, whether the episode leaves it open or finishes it (my ruling of
    // 2026-12-20, round 5: "just let me know what was partially adapted"). Where its earlier part stands further back
    // than the last five canon or mixed episodes (filler is not counted: round 6), the note also says where it began,
    // since the rows just above it do not show it
    const recent = new Set(story_episodes.filter((e) => e < ep).sort((x, y) => y - x).slice(0, BEGUN_WINDOW));
    const lastShown = (c: number): number | null => { const eps = (byCh.get(c) ?? []).filter((r) => story(r) && r.episode < ep).map((r) => r.episode); return eps.length ? Math.max(...eps) : null; };
    const partial = uniq([...inOrder.filter(partHere), ...open]);
    const far = partial.filter((c) => lastShown(c) != null && !recent.has(lastShown(c)!));
    const near = partial.filter((c) => !far.includes(c));
    if (near.length) parts.push([near[0], `Ch ${formatNumbers(near)} partially adapted${estimate(rowsOf(near, isPart))}`]);
    const byFirst = new Map<number, number[]>();
    for (const c of far) { const f = firstShown(c, ep)!; (byFirst.get(f) ?? byFirst.set(f, []).get(f)!).push(c); }
    for (const [f, cs] of byFirst) parts.push([cs[0], `Ch ${formatNumbers(cs)} partially adapted, begun in ep ${f}${estimate(rowsOf(cs, isPart))}`]);
    // cut down
    const short = uniq(rs.filter((r) => story(r) && !moved(r) && r.extent === 'shortened').map((r) => r.chapter));
    if (short.length) parts.push([short[0], `Ch ${formatNumbers(short)} shortened`]);
    // skips and chapters stepped over: today's words where today's list is the rows' own, else from the rows
    const agrees = today != null && today.cell === formatNumbers(inOrder);
    if (agrees) {
      for (const p of today!.note.split(' · ')) {
        const m = /^(?:Skips ch|Ch) ([\d.]+)/.exec(p);
        if (m && (p.startsWith('Skips') || /previously adapted in ep/.test(p))) parts.push([Number(m[1]), p]);
      }
    } else {
      const gaps: number[] = [];
      for (let k = 1; k < inOrder.length; k++) if (inOrder[k] - inOrder[k - 1] <= 100) for (let c = Math.floor(inOrder[k - 1]) + 1; c < inOrder[k]; c++) if (!rs.some((r) => r.chapter === c)) gaps.push(c);
      const earlierEnds = [...ends].filter(([e]) => e < ep).map(([, v]) => v);
      if (earlierEnds.length && start != null) { const top = Math.max(...earlierEnds); if (start - top <= 100) for (let c = Math.floor(top) + 1; c < start; c++) if (!rs.some((r) => r.chapter === c) && !gaps.includes(c)) gaps.push(c); }
      gaps.sort((a, b) => a - b);
      const outcome = (c: number): [string, number[]] => {
        const f = finishedAt(c), shown = uniq((byCh.get(c) ?? []).filter(story).map((r) => r.episode));
        if (f < ep) return ['previously adapted in ep', shown.filter((e) => e <= f)];
        if (f !== Infinity) return ['not adapted until ep', [f]];
        return shown.length ? ['partly adapted in ep', shown] : ['not adapted in later ep', []];
      };
      const ORDER = ['previously adapted in ep', 'not adapted until ep', 'partly adapted in ep', 'not adapted in later ep'];
      const by = ORDER.map((o) => [o, gaps.filter((c) => outcome(c)[0] === o)] as const).filter(([, cs]) => cs.length);
      const phrase = (o: string, cs: number[]) => (o === 'not adapted in later ep' ? o : `${o} ${formatNumbers(uniq(cs.flatMap((c) => outcome(c)[1])))}`);
      if (by.length === 1) parts.push([gaps[0], `Skips ch ${formatNumbers(gaps)}, ${phrase(by[0][0], by[0][1])}`]);
      else if (by.length > 1) parts.push([gaps[0], `Skips ch ${formatNumbers(gaps)}: ${by.map(([o, cs]) => `${formatNumbers(cs)} ${phrase(o, cs)}`).join('; ')}`]);
      if (stepped.length) parts.push([stepped[0], `Ch ${formatNumbers(stepped)} previously adapted in ep ${formatNumbers(uniq(stepped.flatMap((c) => (byCh.get(c) ?? []).filter((r) => story(r) && r.episode <= ep).map((r) => r.episode))))}`]);
    }
    const note = parts.map((p, i) => [p[0], i, p[1]] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((p) => p[2]).join(' · ');
    // what stays on the back end
    const backend: string[] = [];
    if (start != null) backend.push(`START ${start}, END ${end}`);
    backend.push(`Continue point: ${kind}`);
    for (const r of rs) {
      const bits = [r.pages_from != null ? `p.${r.pages_from}${r.pages_to == null ? ' on' : r.pages_to !== r.pages_from ? `-${r.pages_to}` : ''}` : null, afterGlimpse.has(r) ? 'the rest after a glimpse, read whole' : null, r.certainty === 'worked_out' ? 'worked out' : null].filter(Boolean);
      if (bits.length) backend.push(`Ch ${r.chapter}: ${bits.join(', ')}`);
    }
    return { chapters: formatNumbers(inOrder), start, end, value, kind, note, backend };
  }
  return { episode };
}
