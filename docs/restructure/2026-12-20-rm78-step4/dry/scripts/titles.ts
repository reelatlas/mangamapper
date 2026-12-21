// read-only: every series' title, for the dry run's page (so a row reads a title where episodes.json holds no episode of its series)
//   INGEST_DRY_RUN=1 npx tsx --env-file=.env.ingest docs/restructure/2026-12-20-rm78-step4/dry/scripts/titles.ts <out.json>
import { writeFileSync } from 'node:fs';
import { selectAll } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/db.ts';
async function main() {
  const series = await selectAll<{ id: string; title: string }>('series', 'id, title');
  const out: Record<string, string> = {};
  for (const s of series.sort((a, b) => (a.id < b.id ? -1 : 1))) out[s.id] = s.title;
  writeFileSync(process.argv[2], JSON.stringify(out, null, 0) + '\n');
  console.log(`${series.length} titles written`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
