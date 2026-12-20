// RM78 step 4, the workshop's first page (2026-12-20): what the database holds today for the episodes the page shows,
// and what the walk says of each today, read-only. The chapters cell, the continue point and the note come from the
// repo's own walk (lib/coverage.ts through lib/continues.ts#readContinueRulingInput): nothing here works them out again.
//   INGEST_DRY_RUN=1 npx tsx --env-file=.env.ingest docs/restructure/2026-12-20-rm78-step4/page/cases.ts > data.json
import { readFileSync } from 'node:fs';
import { selectAll } from '../../../../scripts/ingest/lib/db';
import { readContinueRulingInput } from '../../../../scripts/ingest/lib/continues';
import { formatNumbers } from '../../../../scripts/ingest/lib/coverage';

type Pick = { key: string; series: string; episodes: number[] };
const spec = JSON.parse(readFileSync(new URL('./spec.json', import.meta.url), 'utf8')) as { cases: { key: string; series: string; episodes: number[]; also?: { series: string; episodes: number[] }[] }[] };
const picks: Pick[] = spec.cases.flatMap((c) => [{ key: c.key, series: c.series, episodes: c.episodes }, ...(c.also ?? []).map((a) => ({ key: c.key, ...a }))]);

async function main() {
  const ids = [...new Set(picks.map((p) => p.series))];
  const cin = await readContinueRulingInput(selectAll, ids);
  const rows = await selectAll<Record<string, unknown>>('episode_chapters', 'series_id, episode, seq, chapter, volume, extent, story_weight, pages_from, pages_to, reshown, first_episode, note, written_by, certainty', (x) => x.in('series_id', ids).order('series_id').order('episode').order('seq'));
  const eps = await selectAll<Record<string, unknown>>('episodes', 'series_id, number, type, title', (x) => x.in('series_id', ids));
  const titles = await selectAll<Record<string, unknown>>('series', 'id, title', (x) => x.in('id', ids));
  const anns = await selectAll<Record<string, unknown>>('episode_annotations', 'series_id, episode, kind, chapters', (x) => x.in('series_id', ids));
  const out = picks.map((p) => ({
    key: p.key, series: p.series, title: titles.find((t) => t.id === p.series)?.title ?? p.series,
    episodes: p.episodes.map((n) => {
      const a = cin.rows.find((r) => r.series_id === p.series && r.episode === n);
      const e = eps.find((x) => x.series_id === p.series && x.number === n);
      const w = cin.walks.get(`${p.series}#${n}`);
      return {
        episode: n, title: e?.title ?? null, type: e?.type ?? null,
        start: a?.start_chapter ?? null, end: a?.chapter ?? null, sentence: a?.chapters_adapted ?? null, tier: a?.source ?? null,
        stored_continue: a ? { value: a.continue_chapter ?? null, kind: a.continue_kind ?? null, source: a.continue_source ?? null, note: a.continue_note ?? null } : null,
        walk: w ? { value: w.value, kind: w.kind, stored: w.stored, note: w.note, cell: formatNumbers(w.facts.cell) } : null,
        rows: rows.filter((r) => r.series_id === p.series && r.episode === n).map((r) => ({ chapter: r.chapter ?? `v${r.volume}`, extent: r.extent, weight: r.story_weight, pages: r.pages_from != null ? `p.${r.pages_from}${r.pages_to == null ? ' on' : r.pages_to !== r.pages_from ? `-${r.pages_to}` : ''}` : null, reshown: r.reshown, first_episode: r.first_episode, note: r.note, by: `${r.written_by}/${r.certainty}` })),
        annotations: anns.filter((x) => x.series_id === p.series && x.episode === n).map((x) => `${x.kind} {${x.chapters ?? ''}}`),
      };
    }),
  }));
  console.log(JSON.stringify(out));
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
