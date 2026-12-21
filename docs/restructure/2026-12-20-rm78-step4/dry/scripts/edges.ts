// read-only: the stored START and END of every position, for the dry run's page (to tell a plain next chapter from a moved one)
import { writeFileSync } from 'node:fs';
import { selectAll } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/db.ts';
async function main() {
  const anchors = await selectAll<Record<string, any>>('chapter_anchors', 'series_id, episode, chapter, start_chapter');
  const out: Record<string, [string | null, string | null]> = {};
  for (const a of anchors.sort((x, y) => (x.series_id < y.series_id ? -1 : x.series_id > y.series_id ? 1 : x.episode - y.episode))) out[`${a.series_id}#${a.episode}`] = [a.start_chapter ?? null, a.chapter ?? null];
  writeFileSync(process.argv[2], JSON.stringify(out) + '\n');
  console.log(`${Object.keys(out).length} positions written`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
