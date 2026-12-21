// read-only: the annotations of the episodes on the dry run's page
import { readFileSync, writeFileSync } from 'node:fs';
import { selectAll } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/db.ts';
async function main() {
  const [inp, out] = process.argv.slice(2);
  const eps = JSON.parse(readFileSync(inp, 'utf8')) as { series_id: string; episode: number }[];
  const ids = [...new Set(eps.map((e) => e.series_id))];
  const anns = await selectAll<Record<string, any>>('episode_annotations', 'series_id, episode, kind, chapters, note', (x: any) => x.in('series_id', ids));
  const want = new Set(eps.map((e) => `${e.series_id}#${e.episode}`));
  const res: Record<string, { kind: string; chapters: string | null; note: string | null }[]> = {};
  for (const a of anns) { const k = `${a.series_id}#${a.episode}`; if (want.has(k)) (res[k] ??= []).push({ kind: a.kind, chapters: a.chapters ?? null, note: a.note ? String(a.note).slice(0, 200) : null }); }
  writeFileSync(out, JSON.stringify(res, null, 1) + '\n');
  console.log(`${Object.keys(res).length} episodes with annotations of ${want.size}`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
