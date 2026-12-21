// RM81 wave 3 context generator (my go of 2026-12-21: "ready to do the research pass"): the positions research has
// to settle before a rule can read a row alone (my answers of 2026-12-20 to the dry run's calls 2, 4 and 6, RM78 step
// 4). A target is a series; its asks are POSITIONS (one episode each), every one recomputed from the rows as stored
// today (P11), never from the lists of 2026-12-20 (w3-lists/ is that day's count):
//   - an annotation and a row disagree on a chapter's share   lib/census-checks.ts#annotationsAgainstRows
//   - a continue point set by hand differs from the rule, or stands by a named ruling   lib/continue-plans.ts#planContinueReleases
//   - two neighbors share a chapter and a row says whole      lib/census-checks.ts#neighborsShareWholeOf
//   - a position named by hand below (NAMED), each with where the question came from
// Each ask prints the position whole as stored (its type, its anchor, its chapter rows, its annotations) and the
// questions on it. The series' whole stored state is its context of `context.ts <outdir> 3`, beside this file.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/context-w3.ts <outdir> [3a|3b|...]
// Read-only on the database (the client refuses every write); writes only to <outdir>.
import { mkdirSync, writeFileSync } from 'node:fs';
import { DRY_RUN_ENV } from '../../lib/dry-run';
import { annotationsAgainstRows, neighborsShareWholeOf } from '../../lib/census-checks';
import { planContinueReleases } from '../../lib/continue-plans';
import { walkFromInput } from '../../lib/continues';
import { readWalkInput } from '../../lib/walk-input';

const OUT = process.argv[2];
const WAVE = process.argv[3] ?? null;
if (!OUT) { console.error('usage: context-w3.ts <outdir> [3a|3b|...]'); process.exit(2); }

/** [series, wave]. Wave 3a (2026-12-21): the series where a ruling of mine waits on the wave (Fist of the North Star
 * 144, call 7; D.Gray-man 98, call 8) and where a hand-set continue point differs from the rule (call 4), most first */
export const W3_TARGETS: [string, string][] = [
  ['naruto-shippuden', '3a'],
  ['fist-of-the-north-star', '3a'],
  ['d-gray-man', '3a'],
  ['tokyo-mew-mew', '3a'],
  ['detective-conan', '3a'],
  ['hajime-no-ippo-the-fighting', '3a'],
  ['ajin-demi-human', '3a'],
  ['magic-knight-rayearth', '3a'],
  ['kingdom', '3a'],
  ['tokyo-ghoul-re', '3a'],
];

/** positions named by hand, each with the record the question comes from; an episode already listed gains the question */
const NAMED: Record<string, { episode: number; question: string }[]> = {
  'fist-of-the-north-star': [
    { episode: 144, question: 'my ruling of 2026-12-20 (RM78 step 4, call 7): the hand value 195 retires and the rule decides, 196 with chs 195 and 196 partially adapted, once the pages are read. Its rows are assumed, not read: what eps 144 and 145 adapt of chs 195, 196 and 197, by pages' },
  ],
  'd-gray-man': [
    { episode: 98, question: 'my ruling of 2026-12-20 (RM78 step 4, call 8): the rule decides, with the glimpse of ch 144 named and out of the list. Which chapter the rule gives rests on one fact: is ch 143 whole in ep 98 (the row says so: 144) or a part shared with ep 99 (the stored words "shared with ep 99": 143)' },
    { episode: 99, question: 'its row on ch 143 is stored re-shown and no source was read for it again (CURATION-W2.md, "Wave 3\'s list"): what ep 99 shows of ch 143, first shown or re-shown, by pages' },
  ],
  'naruto-shippuden': [
    { episode: 72, question: 'its rows on chs 312 and 314 are stored re-shown and no source was read for them again (CURATION-W2.md, "Wave 3\'s list"): what ep 72 shows of each, first shown or re-shown, by pages' },
  ],
  'tokyo-mew-mew': [
    { episode: 38, question: 'a sliver sign-off that left my queue on my yes of 2026-12-20, to be read under the rules as they stand (A10, A47, T28 as amended that day): what the short piece is, its pages, its weight with the reason' },
  ],
};

type Position = { episode: number; questions: string[] };

async function main() {
  process.env[DRY_RUN_ENV] = '1'; // before lib/db.ts loads: its client refuses every write
  const { db, selectAll, DRY_RUN } = await import('../../lib/db');
  if (!DRY_RUN) throw new Error('the database client is not the read-only one; nothing read');
  mkdirSync(OUT, { recursive: true });
  const ids = W3_TARGETS.filter(([, w]) => WAVE === null || w === WAVE).map(([id]) => id);
  const input = await readWalkInput(selectAll, ids);
  const walked = walkFromInput(input, 'healer');
  const against = annotationsAgainstRows(input.anchors, input.annotations, input.chapterRows);
  const neighbors = neighborsShareWholeOf(walked.indexes, input.chapterRows);
  const releases = planContinueReleases(input, walked).rows;
  const index: string[] = [];
  for (const id of ids) {
    const at = new Map<number, Position>();
    const ask = (episode: number, q: string) => { const p = at.get(episode) ?? { episode, questions: [] }; p.questions.push(q); at.set(episode, p); };
    for (const r of against.filter((x) => x.series_id === id)) {
      ask(r.episode, `annotation_against_row: the \`${r.annotation}\` annotation on this episode names ${r.unit} ${r.chapter}, which says ${r.annotation === 'abridged' ? 'the chapter is told whole with material cut' : 'the episode holds only a part of it'}; the chapter's row says ${r.says} (extent ${r.extent}, certainty ${r.certainty ?? 'none'}), ${r.where}. Which is right for ${r.unit} ${r.chapter} in this episode: whole, shortened, or a part (and which pages); then the row or the annotation is put right`);
    }
    for (const r of releases.filter((x) => x.series_id === id && (x.bucket === 'differs' || x.bucket === 'stands_by_ruling'))) {
      const s = r.stored;
      const mine = `the continue point is set by hand at ${s.continue_chapter} [${s.continue_kind ?? '-'}]${s.continue_note ? `, its note: "${s.continue_note}"` : ''}`;
      if (r.bucket === 'differs') ask(r.episode, `continue_hand_set, differs: ${mine}. The rule, read from the rows as stored, gives ${r.walk ? `${r.walk.value} [${r.walk.kind}]${r.walk.note ? ` ("${r.walk.note}")` : ''}` : 'no value'}. No continue point is set by hand (RULES.md line 12): the rows or the rule are put right. Read what this episode and its neighbors adapt, by pages, so the rows say it; say which of the two values the pages support and which stored row, if any, is wrong`);
      else ask(r.episode, `continue_hand_set, stands by a ruling (${r.ruling ?? '?'}): ${mine}. The rule gives ${r.walk ? `${r.walk.value} [${r.walk.kind}]` : 'no value'}. Does the ruling still hold on the rows as stored today, read against the pages`);
    }
    for (const r of neighbors.filter((x) => x.series_id === id)) {
      ask(r.episode, `neighbors_share_whole: this episode ${r.side === 'ends_on_it' ? 'ends' : 'starts'} on ${r.unit} ${r.chapter} and ep ${r.other_episode} ${r.side === 'ends_on_it' ? 'starts' : 'ends'} on it; this episode's row says ${r.extent}, ep ${r.other_episode}'s says ${r.other_says}. Two neighbors that share a chapter each hold a part of it (C13): is ${r.unit} ${r.chapter} split between the two (which pages each), or is one of the two edges wrong`);
    }
    for (const n of NAMED[id] ?? []) ask(n.episode, `named: ${n.question}`);
    const positions = [...at.values()].sort((a, b) => a.episode - b.episode);
    const eps = positions.map((p) => p.episode);
    const types = await selectAll<{ number: number; type: string | null; title: string | null }>('episodes', 'number, type, title', (q) => q.eq('series_id', id).in('number', eps).order('number'));
    const anchors = await selectAll<Record<string, unknown> & { episode: number }>('chapter_anchors', 'episode, chapter, start_chapter, chapters_adapted, volume, source, continue_chapter, continue_kind, continue_source, continue_note, note', (q) => q.eq('series_id', id).in('episode', eps).order('episode'));
    const anns = await selectAll<Record<string, unknown> & { episode: number }>('episode_annotations', 'episode, kind, basis, chapters, note', (q) => q.eq('series_id', id).in('episode', eps).order('episode').order('kind'));
    const { data: s } = await db.from('series').select('title').eq('id', id).maybeSingle();
    const L: string[] = [];
    L.push(`# ${s?.title ?? id} (series_id: ${id}): RM81 wave 3, positions`);
    L.push('');
    L.push(`The asks are the ${positions.length} positions below, numbered, each one episode. The series' whole stored state is its context, ${id}.md, beside this file: read it too, since a position is read with its neighbors. Answer each by rm81/PROTOCOL.md ▸ "Positions (wave 3)". Every stored value here is OUR claim; any of them may be the error, the questions' own premises included.`);
    L.push('');
    L.push(`## The asks: ${positions.length} positions`);
    positions.forEach((p, i) => {
      const t = types.find((x) => Number(x.number) === p.episode);
      const a = anchors.find((x) => Number(x.episode) === p.episode) ?? null;
      const rows = (input.chapterRows.get(id)?.get(p.episode) ?? []).map((r) => ({ chapter: r.chapter, extent: r.extent, pages_from: r.pages_from, pages_to: r.pages_to, reshown: r.reshown, first_episode: r.first_episode, story_weight: r.story_weight, placement: r.placement ?? null, certainty: r.certainty, written_by: r.written_by, note: r.note }));
      const annotations = anns.filter((x) => Number(x.episode) === p.episode).map(({ episode: _e, ...rest }) => rest);
      L.push('');
      L.push(`### Ask ${i + 1}: position, map positions (wave 3), ep ${p.episode}${t?.title ? ` "${t.title}"` : ''}`);
      L.push(`- value: ${JSON.stringify({ episode: p.episode, type: t?.type ?? null, anchor: a, rows, annotations })}`);
      p.questions.forEach((q, n) => L.push(`- question ${n + 1}: ${q}`));
    });
    writeFileSync(`${OUT}/${id}-w3.md`, L.join('\n') + '\n');
    index.push(`${id}-w3: ${positions.length} positions, ${positions.reduce((n, p) => n + p.questions.length, 0)} questions; eps ${eps.join(', ')}`);
  }
  console.log(index.join('\n'));
}
// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(e); process.exitCode = 1; });
