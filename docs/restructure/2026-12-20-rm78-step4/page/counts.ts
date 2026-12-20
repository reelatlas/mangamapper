// RM78 step 4, the workshop's first page (2026-12-20): the counts the page states, read from the database, read-only.
//   INGEST_DRY_RUN=1 npx tsx --env-file=.env.ingest docs/restructure/2026-12-20-rm78-step4/page/counts.ts > counts.json
import { selectAll } from '../../../../scripts/ingest/lib/db';
import { readContinueRulingInput } from '../../../../scripts/ingest/lib/continues';
import { formatNumbers } from '../../../../scripts/ingest/lib/coverage';

type Row = { series_id: string; episode: number; chapter: number | null; extent: string; story_weight: string | null; pages_from: number | null; pages_to: number | null; reshown: boolean; first_episode: number | null; written_by: string; certainty: string };
type Anchor = { series_id: string; episode: number; start_chapter: number | null; chapter: number | null; continue_note: string | null; continue_source: string | null; chapters_adapted: string | null };

async function main() {
  const rows = await selectAll<Row>('episode_chapters', 'series_id, episode, chapter, extent, story_weight, pages_from, pages_to, reshown, first_episode, written_by, certainty', (x) => x);
  const anchors = await selectAll<Anchor>('chapter_anchors', 'series_id, episode, start_chapter, chapter, continue_note, continue_source, chapters_adapted', (x) => x);
  const anns = await selectAll<{ kind: string }>('episode_annotations', 'kind', (x) => x);
  const key = (r: { series_id: string; episode: number }) => `${r.series_id}|${r.episode}`;
  const byPos = new Map<string, Row[]>();
  for (const r of rows) (byPos.get(key(r)) ?? byPos.set(key(r), []).get(key(r))!).push(r);
  const story = (r: Row) => !r.reshown && r.story_weight !== 'glimpse' && r.extent !== 'moved_scene';
  const part = (r: Row) => r.extent === 'partially_adapted' && story(r);
  const n = (f: (r: Row) => boolean) => rows.filter(f).length;
  const pos = (f: (rs: Row[]) => boolean) => [...byPos.values()].filter(f).length;
  const note = (re: RegExp) => anchors.filter((a) => re.test(a.continue_note ?? '')).length;
  let startPart = 0, endPart = 0;
  for (const a of anchors) {
    const rs = byPos.get(key(a)); if (!rs) continue;
    if (a.start_chapter != null && rs.some((r) => Number(r.chapter) === Number(a.start_chapter) && part(r))) startPart++;
    if (a.chapter != null && Number(a.chapter) !== Number(a.start_chapter) && rs.some((r) => Number(r.chapter) === Number(a.chapter) && part(r))) endPart++;
  }
  // a chapter held as a first-shown part by several episodes
  const byCh = new Map<string, Set<number>>();
  for (const r of rows) if (r.chapter != null && part(r)) (byCh.get(`${r.series_id}|${r.chapter}`) ?? byCh.set(`${r.series_id}|${r.chapter}`, new Set()).get(`${r.series_id}|${r.chapter}`)!).add(r.episode);
  const held = [...byCh.values()].map((s) => [...s].sort((x, y) => x - y));
  // the walk's chapters cell (read from the list) beside the chapters the rows hold as adapted, up to the END
  const cin = await readContinueRulingInput(selectAll, null);
  let walked = 0, differs = 0;
  for (const a of anchors) {
    const rs = byPos.get(key(a)), w = cin.walks.get(`${a.series_id}#${a.episode}`);
    if (!rs || !w || a.chapter == null) continue;
    walked++;
    const held = [...new Set(rs.filter((r) => r.chapter != null && story(r) && Number(r.chapter) <= Number(a.chapter)).map((r) => Number(r.chapter)))].sort((x, y) => x - y);
    if (formatNumbers(held) !== formatNumbers(w.facts.cell)) differs++;
  }
  const kinds: Record<string, number> = {};
  for (const a of anns) kinds[a.kind] = (kinds[a.kind] ?? 0) + 1;
  console.log(JSON.stringify({
    rows: rows.length, positions: anchors.length, positions_with_rows: byPos.size, positions_without_rows: anchors.filter((a) => !byPos.has(key(a))).length,
    whole: n((r) => r.extent === 'whole'), shortened: n((r) => r.extent === 'shortened'), partially_adapted: n((r) => r.extent === 'partially_adapted'), partially_adapted_with_pages: n((r) => r.extent === 'partially_adapted' && r.pages_from != null), moved_scene: n((r) => r.extent === 'moved_scene'),
    reshown: n((r) => r.reshown), reshown_named: n((r) => r.reshown && r.first_episode != null), glimpse: n((r) => r.story_weight === 'glimpse'),
    researched: n((r) => r.certainty === 'researched'), derived: n((r) => r.certainty === 'derived'), worked_out: n((r) => r.certainty === 'worked_out'),
    pos_plain: pos((rs) => rs.every((r) => r.extent === 'whole' && !r.reshown && !r.story_weight)), pos_start_part: startPart, pos_end_part: endPart,
    pos_two_parts: pos((rs) => new Set(rs.filter(part).map((r) => r.chapter)).size >= 2), pos_moved: pos((rs) => rs.some((r) => r.extent === 'moved_scene')), pos_reshown: pos((rs) => rs.some((r) => r.reshown)), pos_shortened: pos((rs) => rs.some((r) => r.extent === 'shortened')), pos_glimpse: pos((rs) => rs.some((r) => r.story_weight === 'glimpse')),
    chapters_in_two_episodes: held.filter((e) => e.length === 2).length, chapters_in_three_or_more: held.filter((e) => e.length >= 3).length, chapters_split_far_apart: held.filter((e) => e[e.length - 1] - e[0] > e.length - 1).length,
    note_end_open: note(/partially adapted( ·|$)/), note_skip_previous: note(/Skips[^·]*previously adapted in ep/), note_skip_later: note(/not adapted until ep/), note_skip_never: note(/not adapted in later ep/), note_skip_partly: note(/partly adapted in ep/), note_stepped: note(/(^|· )Ch [\d, -]+ previously adapted in ep/),
    notes_by_rule: anchors.filter((a) => a.continue_note && a.continue_source === 'healer').length, notes_by_hand: anchors.filter((a) => a.continue_note && a.continue_source === 'manual').length,
    sentences: anchors.filter((a) => a.chapters_adapted).length, sentences_with_words: anchors.filter((a) => /\(/.test(a.chapters_adapted ?? '')).length,
    cell_walked: walked, cell_differs: differs,
    annotations: anns.length, annotation_kinds: kinds,
  }));
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
