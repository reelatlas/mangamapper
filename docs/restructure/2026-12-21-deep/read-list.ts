// The deep consolidate's read-list (P23), by script: every ruling record that cites C1, C2 or C7 and is not marked
// overtaken or retired, read against the row of chapter_anchors it rules on. Read-only: one paged select, no write.
// The same read as the deep of 2026-12-19 (docs/restructure/2026-12-19-rm81/deep/stale-continues.json), kept this time.
//   npx tsx --env-file=.env.ingest docs/restructure/2026-12-21-deep/read-list.ts > docs/restructure/2026-12-21-deep/read-list.json
import { ALL_RULINGS } from '../../../scripts/ingest/lib/rulings';
import { selectAll } from '../../../scripts/ingest/lib/db';

type Row = { series_id: string; episode: number; chapter: number | null; start_chapter: number | null; continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null; source: string };

async function main() {
  const rows = await selectAll<Row>('chapter_anchors', 'series_id, episode, chapter, start_chapter, continue_chapter, continue_kind, continue_note, continue_source, source', (q) => q.order('series_id').order('episode'));
  const at = new Map(rows.map((r) => [`${r.series_id}|${Number(r.episode)}`, r]));
  const marked = (w?: string) => /^(OVERTAKEN|RETIRED)/.test(w ?? '');
  const list = ALL_RULINGS.filter((e) => ['C1', 'C2', 'C7'].includes(e.ruleId) && !marked(e.retiresWhen));
  const out = { read_on: new Date().toISOString(), base: `the ${rows.length} rows of chapter_anchors as read`, matches: [] as string[], differs: [] as string[], no_row: [] as string[], other_shapes: [] as string[] };
  for (const e of list) {
    const v = e.value as Record<string, unknown>;
    // a release (C2, 2026-12-20) names the value the rule gives in `ruled`; where it names none, the rule's value is whatever the walk stores
    const ruled = v?.continue_chapter ?? v?.continue ?? (v?.kind && v?.chapter !== undefined ? v.chapter : undefined) ?? (v?.action === 'release' ? v.ruled : undefined);
    const head = `${e.seriesId}${v?.episode !== undefined ? ` ep ${v.episode}` : ''} [${e.ruleId}, ${e.ruledOn}]`;
    if (v?.episode === undefined || ruled === undefined) { out.other_shapes.push(`${head}: ${JSON.stringify(v).slice(0, 160)}${e.retiresWhen ? ` (retiresWhen: ${e.retiresWhen.slice(0, 80)})` : ''}`); continue; }
    const r = at.get(`${e.seriesId}|${Number(v.episode)}`);
    if (!r) { out.no_row.push(`${head}: ruled ${ruled}, no anchor row`); continue; }
    const stored = `stored ${r.continue_chapter ?? 'null'} [${r.continue_kind ?? '-'}] ${r.continue_source ?? '-'} (START ${r.start_chapter ?? '-'}, END ${r.chapter ?? '-'})${r.continue_note ? ` "${r.continue_note.slice(0, 70)}"` : ''}`;
    const same = Number(ruled) === Number(r.continue_chapter) || (ruled === null && r.continue_chapter === null);
    // the plain next chapter needs no stored point (C2): a ruled END + 1 with nothing stored is the rule's own answer
    const plainNext = r.continue_chapter === null && r.chapter !== null && Number(ruled) === Number(r.chapter) + 1;
    (same || plainNext ? out.matches : out.differs).push(`${head}: ruled ${ruled}${v.kind ? ` [${v.kind}]` : ''}, ${stored}${plainNext ? ' (the plain next chapter, nothing stored)' : ''}`);
  }
  console.log(JSON.stringify({ ...out, counts: { read: list.length, matches: out.matches.length, differs: out.differs.length, no_row: out.no_row.length, other_shapes: out.other_shapes.length } }, null, 1));
}
main().then(() => process.exit(0));
