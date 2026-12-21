// read-only: the stored facts of every episode whose continue VALUE the dry run would move or question, for the dry run's page.
//   INGEST_DRY_RUN=1 npx tsx --env-file=.env.ingest docs/restructure/2026-12-20-rm78-step4/dry/scripts/episodes.ts <after.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { selectAll } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/db.ts';
type R = Record<string, any>;
async function main() {
  const [inp, out] = process.argv.slice(2);
  const plan = JSON.parse(readFileSync(inp, 'utf8')) as { healer: R[]; release: R[] };
  const want = new Map<string, Set<number>>();
  const add = (s: string, e: number) => (want.get(s) ?? want.set(s, new Set()).get(s)!).add(e);
  // every position's END first: a row that gains a stored point moves the reader only where the point is not the plain next chapter
  const all = await selectAll<R>('chapter_anchors', 'series_id, episode, chapter, start_chapter, chapters_adapted');
  const endOf = new Map(all.map((a) => [`${a.series_id}#${a.episode}`, a.chapter]));
  const plain = (s: R) => { const e = endOf.get(`${s.series_id}#${s.episode}`); return e == null ? null : Math.floor(Number(e)) + 1; };
  for (const s of plan.healer) {
    if (s.moves.includes('value') || s.action === 'clear') add(s.series_id, s.episode);
    else if (s.moves.includes('gains') && s.next?.continue_chapter != null && Number(s.next.continue_chapter) !== plain(s)) add(s.series_id, s.episode);
  }
  for (const r of plan.release) if (r.bucket !== 'equal') add(r.series_id, r.episode);
  const ids = [...want.keys()].sort();
  const pick = (x: any) => x.in('series_id', ids);
  const series = await selectAll<R>('series', 'id, title', (x: any) => x.in('id', ids));
  const anchors = all.filter((a) => want.has(a.series_id));
  const eps = await selectAll<R>('episodes', 'series_id, number, type, title', pick);
  const rows = await selectAll<R>('episode_chapters', 'id, series_id, episode, seq, work, volume, chapter, extent, story_weight, reshown, first_episode, pages_from, pages_to, placement, certainty', pick);
  const title = new Map(series.map((s) => [s.id, s.title]));
  const res: R[] = [];
  for (const id of ids) {
    const positioned = anchors.filter((a) => a.series_id === id && a.chapter != null).sort((a, b) => a.episode - b.episode);
    for (const n of [...want.get(id)!].sort((a, b) => a - b)) {
      const a = anchors.find((x) => x.series_id === id && x.episode === n);
      const e = eps.find((x) => x.series_id === id && x.number === n);
      const next = positioned.find((x) => x.episode > n);
      res.push({
        series_id: id, series: title.get(id) ?? id, episode: n, title: e?.title ?? null, type: e?.type ?? null,
        start: a?.start_chapter ?? null, end: a?.chapter ?? null, sentence: a?.chapters_adapted ?? null,
        next_episode: next?.episode ?? null, next_start: next?.start_chapter ?? null,
        rows: rows.filter((r) => r.series_id === id && r.episode === n).sort((x, y) => x.seq - y.seq).map((r) => ({ chapter: r.chapter, volume: r.volume, work: r.work, extent: r.extent, weight: r.story_weight, reshown: !!r.reshown, first_episode: r.first_episode, pages_from: r.pages_from, pages_to: r.pages_to, placement: r.placement, certainty: r.certainty })),
      });
    }
  }
  writeFileSync(out, JSON.stringify(res, null, 1) + '\n');
  console.log(`${res.length} episodes of ${ids.length} series written to ${out}`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
