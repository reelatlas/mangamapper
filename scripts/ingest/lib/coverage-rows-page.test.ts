// RM78 step 4 (2026-12-20): the known answers. The page I ruled on shows 41 episodes with a position, each with its
// chapters list, continue point and note (docs/restructure/2026-12-20-rm78-step4/page/data.json; copied to
// fixtures/rm78-step4-page-answers.json). This walks the stored input of those series, the walk's own reader's
// (lib/walk-input.ts#readWalkInput, saved by scripts/restructure/rm78-step4-page-input.ts into
// fixtures/rm78-step4-page-input.json), and compares the three with the page's, an episode a case.
// The input was read from the database by a session that holds its credentials (2026-12-20) and is committed beside
// the answers. It is never skipped: with the file gone, the first case fails and says how it is made again. No
// database, no clock.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { walkFromInput, walkKey } from './continues';
import { formatNumbers } from './coverage';
import { savedWalkInput, type SavedWalkInput, type WalkChapterRow } from './walk-input';

/** changed: the answer is no longer the page's own; the page's value and note are kept beside the reason */
type Answer = { case: string; series: string; episode: number; from: 'rec' | 'walk'; chapters: string; value: number; note: string; changed?: { on: string; page: { value: number; note: string }; why: string } };
type Assume = { series: string; episode: number; chapter: number; extent: WalkChapterRow['extent'] };
type Answers = { about: string; assume: Assume[]; episodes: Answer[] };
/** the file scripts/restructure/rm78-step4-page-input.ts writes */
type SavedInput = SavedWalkInput & { read_on: string; series_ids: string[] };

// by the module's own folder: `new URL(\`./fixtures/${name}\`, import.meta.url)` with a name that is not a literal is not
// resolved by Vite, and reads as a path from the disk's root (docs/LEARNINGS.md, 2026-12-20)
const file = (name: string): string => join(import.meta.dirname, 'fixtures', name);
const ANSWERS = 'rm78-step4-page-answers.json', INPUT = 'rm78-step4-page-input.json';
const answers = JSON.parse(readFileSync(file(ANSWERS), 'utf8')) as Answers;
const present = existsSync(file(INPUT));
const at = (a: { series: string; episode: number }): string => walkKey(a.series, a.episode);

describe('the page\'s answers (fixtures/rm78-step4-page-answers.json)', () => {
  it('holds the page\'s 41 episodes with a position on 20 series, 40 from the recommended row and 1 from an episode with no rows', () => {
    expect(answers.episodes).toHaveLength(41);
    expect(new Set(answers.episodes.map((a) => a.series)).size).toBe(20);
    expect(answers.episodes.filter((a) => a.from === 'rec')).toHaveLength(40);
    expect(answers.episodes.filter((a) => a.from === 'walk').map(at)).toEqual(['a-couple-of-cuckoos#25']);
  });
  it('an episode shown on two cases has one answer', () => {
    const seen = new Map<string, string>();
    for (const a of answers.episodes) {
      const answer = JSON.stringify([a.chapters, a.value, a.note]);
      expect(seen.get(at(a)) ?? answer, at(a)).toBe(answer);
      seen.set(at(a), answer);
    }
    expect(seen.size).toBe(40);
  });
  it('one answer is no longer the page\'s own, and says why: d-gray-man 98, on my call 8 (the interim reading of its partial annotation)', () => {
    const changed = answers.episodes.filter((a) => a.changed);
    expect(changed.map(at)).toEqual(['d-gray-man#98']);
    expect(changed[0].changed).toMatchObject({ on: '2026-12-20', page: { value: 144, note: 'Glimpse of ch 144' } });
    expect(changed[0].changed!.why).toMatch(/call 8/);
    expect([changed[0].value, changed[0].note]).toEqual([143, 'Ch 143 partially adapted · Glimpse of ch 144']);
  });
  it('every row the page assumed is of an episode it shows', () => {
    const shown = new Set(answers.episodes.map(at));
    expect(answers.assume.map(at).filter((k) => !shown.has(k))).toEqual([]);
  });
});

describe('the walk on the stored rows gives the page\'s answers (RULES.md lines 1 to 20), an episode a case', () => {
    it('the stored input is in the repo', () => {
      expect(present, `scripts/ingest/lib/fixtures/${INPUT} is missing, so no answer can be checked: a session with database credentials makes it again (scripts/restructure/rm78-step4-page-input.ts)`).toBe(true);
    });
    const walked = () => {
      const saved = JSON.parse(readFileSync(file(INPUT), 'utf8')) as SavedInput;
      // the rows the page assumed otherwise (said on the page: fist-of-the-north-star 144 and 145, until wave 3 reads them)
      const rows = saved.chapter_rows.map((r) => {
        const as = answers.assume.find((x) => x.series === r.series_id && x.episode === Number(r.episode) && Number(x.chapter) === Number(r.chapter));
        return as ? { ...r, extent: as.extent } : r;
      });
      return { saved, rows, walks: walkFromInput(savedWalkInput({ ...saved, chapter_rows: rows }), 'healer').walks };
    };
    it('the input holds every series the page shows, each assumed row, and rows on every episode answered from the recommended row', () => {
      const { saved, rows } = walked();
      const series = [...new Set(answers.episodes.map((a) => a.series))].sort();
      expect([...saved.series_ids].sort()).toEqual(series);
      expect(saved.series.map((s) => s.id).sort()).toEqual(series);
      const withRows = new Set(rows.map((r) => walkKey(r.series_id, Number(r.episode))));
      expect(answers.episodes.filter((a) => a.from === 'rec' && !withRows.has(at(a))).map(at)).toEqual([]);
      expect(answers.episodes.filter((a) => a.from === 'walk' && withRows.has(at(a))).map(at)).toEqual([]);
      for (const as of answers.assume) expect(rows.some((r) => r.series_id === as.series && Number(r.episode) === as.episode && Number(r.chapter) === as.chapter), `${at(as)} ch ${as.chapter}`).toBe(true);
    });
    it.each(answers.episodes.map((a) => [`${a.series} ep ${a.episode} (${a.case})`, a] as const))('%s', (_name, a) => {
      const w = walked().walks.get(at(a));
      expect(w, 'the healer walks no row here').toBeDefined();
      expect({ chapters: formatNumbers(w!.facts.cell), value: w!.value, note: w!.note }).toEqual({ chapters: a.chapters, value: a.value, note: a.note });
    });
});
