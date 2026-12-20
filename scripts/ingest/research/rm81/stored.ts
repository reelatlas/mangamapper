// RM81 (2026-12-20): what the database holds today for one series' episodes, read-only: the position, its continue,
// its chapter rows, its annotations and the episode's type, one block an episode. A package's `old` values are read
// from this, never from a verdict's `value_stored` (the edges moved on 2026-12-20, changelog §12.199).
//   INGEST_DRY_RUN=1 npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/stored.ts <series> <ep>[-<ep>] [...]
import { selectAll } from '../../lib/db';

const [sid, ...spans] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!sid || !spans.length) { console.error('usage: stored.ts <series> <ep>[-<ep>] [...]'); process.exit(2); }
const eps = new Set<number>();
for (const s of spans) { const [a, b] = s.split('-').map(Number); for (let e = a; e <= (b ?? a); e++) eps.add(e); }
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(v));

async function main() {
  const anchors = await selectAll<Record<string, unknown>>('chapter_anchors', 'episode, start_chapter, chapter, volume, chapters_adapted, source, continue_chapter, continue_kind, continue_source, continue_note, note', (x) => x.eq('series_id', sid));
  const rows = await selectAll<Record<string, unknown>>('episode_chapters', 'episode, seq, chapter, volume, extent, story_weight, pages_from, pages_to, reshown, first_episode, note, written_by, certainty', (x) => x.eq('series_id', sid).order('episode').order('seq'));
  const anns = await selectAll<Record<string, unknown>>('episode_annotations', 'episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', sid));
  const types = await selectAll<Record<string, unknown>>('episodes', 'number, type, title', (x) => x.eq('series_id', sid));
  for (const ep of [...eps].sort((a, b) => a - b)) {
    const t = types.find((x) => x.number === ep), a = anchors.find((x) => x.episode === ep);
    console.log(`\n== ${sid} ep ${ep} [${t?.type ?? 'no row'}] ${q(t?.title)}`);
    console.log(a ? `  position: START ${a.start_chapter ?? 'null'} END ${a.chapter ?? 'null'} vol ${a.volume ?? 'null'} [${a.source}] sentence ${q(a.chapters_adapted)}` : '  position: none');
    if (a) console.log(`  continue: ${a.continue_chapter ?? 'null'} [${a.continue_kind ?? '·'}/${a.continue_source ?? '·'}] ${q(a.continue_note)}`);
    if (a) console.log(`  note: ${q(a.note)}`);
    const rs = rows.filter((r) => r.episode === ep);
    console.log(`  rows (${rs.length}): ${rs.map((r) => `${r.chapter ?? `v${r.volume}`}:${r.extent}${r.pages_from != null ? `[p${r.pages_from}-${r.pages_to ?? ''}]` : ''}${r.reshown ? `(reshown${r.first_episode ? ` ep ${r.first_episode}` : ''})` : ''}${r.story_weight ? `{${r.story_weight}}` : ''} ${r.written_by}/${r.certainty}${r.note ? ` «${r.note}»` : ''}`).join(' · ') || 'none'}`);
    for (const n of anns.filter((x) => x.episode === ep)) console.log(`  annotation ${n.kind} {${n.chapters ?? ''}} [${n.origin ?? '·'}/${n.basis ?? '·'}] ${q(n.note)}`);
  }
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
