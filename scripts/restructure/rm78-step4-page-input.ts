// RM78 step 4 (2026-12-20): the stored input of the series the page shows, saved for the known-answer test
// (scripts/ingest/lib/coverage-rows-page.test.ts). The page I ruled on gives 41 episodes their chapters list, continue
// point and note (scripts/ingest/lib/fixtures/rm78-step4-page-answers.json, copied from
// docs/restructure/2026-12-20-rm78-step4/page/data.json); a test may not read the database, so what the walk reads for
// those series is read once here, through the walk's own reader (lib/walk-input.ts#readWalkInput over
// lib/db.ts#selectAll, the paged read of P32), and written to scripts/ingest/lib/fixtures/rm78-step4-page-input.json.
// READ-ONLY: five selects and one file written in the repo; nothing is written to the database (run it as a dry run,
// which lib/dry-run.ts holds to reads).
// The file's shape is lib/walk-input.ts#saveWalkInput's, which the test reads back through savedWalkInput: every column
// the reader reads but two of a chapter row, `note` and `verdict` (free text the walk never reads).
//   INGEST_DRY_RUN=1 npx tsx --env-file=.env.ingest scripts/restructure/rm78-step4-page-input.ts
// Then: npx vitest run scripts/ingest/lib/coverage-rows-page.test.ts, and commit the file with the result. The file is
// in the repo since 2026-12-20; the test fails without it.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { selectAll } from '../ingest/lib/db';
import { readWalkInput, saveWalkInput } from '../ingest/lib/walk-input';

const fixture = (name: string): string => join(import.meta.dirname, '..', 'ingest', 'lib', 'fixtures', name);
const lines = (rows: readonly unknown[]): string => (rows.length ? `[\n${rows.map((r) => `    ${JSON.stringify(r)}`).join(',\n')}\n  ]` : '[]');
/** today, by the machine's own calendar (never toISOString, which is UTC's day) */
const today = (): string => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

async function main(): Promise<void> {
  const answers = JSON.parse(readFileSync(fixture('rm78-step4-page-answers.json'), 'utf8')) as { episodes: { series: string; episode: number }[] };
  const ids = [...new Set(answers.episodes.map((a) => a.series))].sort();
  const input = await readWalkInput(selectAll, ids);
  const missing = ids.filter((id) => !input.series.some((s) => s.id === id));
  if (missing.length) throw new Error(`no series row for ${missing.join(', ')}: the page's series are not all in the database. Nothing written`);
  const saved = saveWalkInput(input);
  const unanswered = answers.episodes.filter((a) => !input.anchors.some((x) => x.series_id === a.series && Number(x.episode) === a.episode));
  const out = [
    '{',
    `  "read_on": ${JSON.stringify(today())},`,
    `  "series_ids": ${JSON.stringify(ids)},`,
    `  "series": ${lines(saved.series)},`,
    `  "anchors": ${lines(saved.anchors)},`,
    `  "types": ${lines(saved.types)},`,
    `  "annotations": ${lines(saved.annotations)},`,
    `  "chapter_rows": ${lines(saved.chapter_rows)}`,
    '}',
    '',
  ].join('\n');
  const path = fixture('rm78-step4-page-input.json');
  writeFileSync(path, out);
  console.log(`read ${ids.length} series: ${input.anchors.length} positions, ${input.types.length} episodes, ${input.annotations.length} annotations, ${saved.chapter_rows.length} chapter rows`);
  console.log(`wrote ${path} (${Buffer.byteLength(out)} bytes)`);
  if (unanswered.length) console.log(`NOTE: ${unanswered.length} of the page's episodes hold no position today: ${unanswered.map((a) => `${a.series} ep ${a.episode}`).join(', ')}. Their cases will fail, and say so`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
