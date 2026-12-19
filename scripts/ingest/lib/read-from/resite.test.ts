// The plan of the event that re-points a stored source to its record (RM99 (c), R32; lib/read-from/resite.ts). Every
// case hands the planner its rows; the register is the real one, since the census's reason (readFromOutsideReason)
// reads it itself, and each case takes its records from it by id. The witness is the two silver-spoon rows the census
// listed on 2026-12-19 (source rows 10641 and 10677). No case reads a clock: every day is the case's own.
import { describe, expect, it } from 'vitest';
import { readFromOutsideReason, readFromOutsideRegister } from '../census-checks';
import type { HeldReadFrom, HeldRow } from '../episode-chapters-write';
import { SITES, siteOf } from './index';
import { apartLine, byRecords, planResite, repointLine, resiteReadBack } from './resite';

const OLD = 'japanese-search-and-review';
const NEW = 'japanese-reviews-robots-closes-nothing';
const Q11 = 'https://detail.chiebukuro.yahoo.co.jp/qa/question_detail/q11113797426';
const Q22 = 'https://detail.chiebukuro.yahoo.co.jp/qa/question_detail/q12125741412';
const VERDICT = 'scripts/ingest/research/batch14/out/silver-spoon.json';

const src = (o: Partial<HeldReadFrom> & { id: number }): HeldReadFrom => ({
  series_id: 'silver-spoon', episode: 11, watch_position: null, chapter: null, tells: null, kind: 'another_site', site: NEW,
  url: Q11, archived: false, read_on: null, lineage: null, verdict: VERDICT, written_by: 'manual', ...o,
});
const witness = () => [src({ id: 10641, episode: 11, site: OLD, url: Q11 }), src({ id: 10677, episode: 22, site: OLD, url: Q22 })];
const row = (o: Partial<HeldRow> & { id: number }): HeldRow => ({
  series_id: 'silver-spoon', episode: 11, watch_position: null, seq: 1, work: null, volume: null, chapter: 29, extent: 'whole', pages_from: null, pages_to: null,
  reshown: false, first_episode: null, note: null, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: VERDICT, ...o,
} as HeldRow);

describe('the register as these cases read it', () => {
  it('holds both records, of one kind, and the address resolves to the new one', () => {
    const old = SITES.find((s) => s.id === OLD)!, now = SITES.find((s) => s.id === NEW)!;
    expect(old.kind).toBe(now.kind);
    expect(siteOf(Q11)?.site.id).toBe(NEW);
    expect(now.hosts).toContain('detail.chiebukuro.yahoo.co.jp');
  });
});

describe('planResite (RM99 (c))', () => {
  it('the witness: the two silver-spoon rows the census lists are planned to the new record, every other column as stored', () => {
    const rows = witness();
    expect(readFromOutsideRegister(rows)).toEqual([`detail.chiebukuro.yahoo.co.jp: 2 row(s) — site '${OLD}', url resolves to '${NEW}' 2`]);
    const plan = planResite(rows);
    expect(plan.apart).toEqual([]);
    expect(plan.repoints.map((p) => [p.row.id, p.to])).toEqual([[10641, NEW], [10677, NEW]]);
    expect(plan.lists).toHaveLength(2);
    for (const [i, l] of plan.lists.entries()) {
      const { id: _id, series_id: _s, episode: _e, watch_position: _w, ...stored } = rows[i];
      expect(l.read_from).toEqual([{ ...stored, site: NEW }]);
    }
    expect(byRecords(plan)).toEqual([[`'${OLD}' -> '${NEW}'`, 2]]);
    expect(repointLine(plan.repoints[0])).toBe(`silver-spoon, episode 11 (source row 10641): site '${OLD}' -> '${NEW}' · ${Q11}`);
    // re-pointed, the census lists nothing
    expect(readFromOutsideRegister(plan.lists.flatMap((l) => l.read_from.map((e) => ({ ...e, series_id: l.series_id, episode: l.episode, watch_position: l.watch_position }))))).toEqual([]);
  });

  it('a row that names the right record is not planned, and no position is touched', () => {
    const plan = planResite([src({ id: 1, site: NEW })]);
    expect(plan.repoints).toEqual([]);
    expect(plan.apart).toEqual([]);
    expect(plan.lists).toEqual([]);
  });

  it("a touched position's other sources go to the writer as stored, the right one and the one listed apart alike", () => {
    const plan = planResite([src({ id: 1, site: OLD }), src({ id: 2, site: NEW, url: Q22, tells: 'episode', chapter: 29 }), src({ id: 3, site: null, url: 'https://nothing-holds-this.example/page' })]);
    expect(plan.repoints.map((p) => p.row.id)).toEqual([1]);
    expect(plan.lists).toHaveLength(1);
    expect(plan.lists[0].read_from.map((e) => [e.site, e.url, e.tells, e.chapter])).toEqual([[NEW, Q11, null, null], [NEW, Q22, 'episode', 29], [null, 'https://nothing-holds-this.example/page', null, null]]);
    expect(plan.ids.get('silver-spoon\t11\t')).toEqual([1, 2, 3]);
  });

  it('an address no record holds is listed apart with its reason, never planned', () => {
    const plan = planResite([src({ id: 5, site: OLD, url: 'https://nothing-holds-this.example/page' })]);
    expect(plan.repoints).toEqual([]);
    expect(plan.apart.map((a) => a.reason)).toEqual(['not a re-point: url resolves to no record']);
    expect(apartLine(plan.apart[0])).toBe(`silver-spoon, episode 11 (source row 5): site '${OLD}' · https://nothing-holds-this.example/page — not a re-point: url resolves to no record`);
  });

  it('an archived copy of a page resolves as the census resolves it: to its page\'s record, filed under the old one or the archive\'s', () => {
    const copy = `https://web.archive.org/web/20240101000000/${Q11}`;
    const rows = [src({ id: 7, site: OLD, url: copy, archived: true }), src({ id: 8, episode: 22, site: 'wayback-machine', url: copy, archived: true })];
    expect(readFromOutsideReason(rows[0])).toBe(`site '${OLD}', url resolves to '${NEW}'`);
    const plan = planResite(rows);
    expect(plan.repoints.map((p) => [p.row.id, p.row.site, p.to])).toEqual([[7, OLD, NEW], [8, 'wayback-machine', NEW]]);
    expect(plan.lists.map((l) => [l.read_from[0].url, l.read_from[0].archived])).toEqual([[copy, true], [copy, true]]);
  });

  it('a site no record holds any more (a record merged away) is re-pointed to its address\'s record', () => {
    const plan = planResite([src({ id: 9, site: 'a-record-merged-away' })]);
    expect(plan.repoints.map((p) => [p.row.id, p.to])).toEqual([[9, NEW]]);
  });

  it("a row the new record would still leave outside (its kind is not the record's) is listed apart, and so is every other reason the census gives", () => {
    const plan = planResite([src({ id: 10, site: OLD, kind: 'scan_reader' }), src({ id: 11, site: NEW, kind: 'scan_reader', episode: 22 }), src({ id: 12, site: OLD, url: null, lineage: 'a page in words', episode: 3 })]);
    expect(plan.repoints).toEqual([]);
    expect(plan.apart.map((a) => [a.row.id, a.reason])).toEqual([
      [10, `re-pointed to '${NEW}' it would still stand outside the register: kind scan_reader, its record '${NEW}' another_site`],
      [11, `not a re-point: kind scan_reader, its record '${NEW}' another_site`],
    ]);
    // a row of words, no address: its site is all the census reads, and it lists nothing
    expect(readFromOutsideReason(src({ id: 12, site: OLD, url: null, lineage: 'a page in words' }))).toBeNull();
  });

  it('a value the writer would refuse is listed apart, not planned', () => {
    const plan = planResite([src({ id: 13, site: OLD, read_on: '2026-02-30' })]);
    expect(plan.repoints).toEqual([]);
    expect(plan.apart[0].reason).toMatch(/^re-pointed to '.+' the writer would refuse it: read_on: "2026-02-30" is not a day of the calendar$/);
  });

  it('a position where two sources become one source once re-pointed is left apart whole', () => {
    const plan = planResite([src({ id: 14, site: OLD }), src({ id: 15, site: NEW })]);
    expect(plan.repoints).toEqual([]);
    expect(plan.lists).toEqual([]);
    expect(plan.apart.map((a) => a.row.id)).toEqual([14]);
    expect(plan.apart[0].reason).toMatch(/^its position's sources, re-pointed, the writer would refuse: sources 1 and 2 are the same source/);
  });

  it('numbers read as words (numeric arrives as a string) are planned as numbers', () => {
    const plan = planResite([src({ id: '16' as unknown as number, site: OLD, chapter: '29' as unknown as number })]);
    expect(plan.repoints.map((p) => p.row.id)).toEqual([16]);
    expect(plan.lists[0].read_from[0].chapter).toBe(29);
  });

  it("the plan's hash is the same for the same rows in another order and differs when one row differs", () => {
    const a = planResite(witness()), b = planResite([...witness()].reverse());
    expect(b.hash).toBe(a.hash);
    expect(a.hash).toMatch(/^[0-9a-f]{12}$/);
    // two sources of one position, in another order: the same plan, the same hash, the same list
    const one = [src({ id: 30, site: OLD }), src({ id: 31, site: NEW, url: Q22 })];
    const [x, y] = [planResite(one), planResite([...one].reverse())];
    expect(y.hash).toBe(x.hash);
    expect(y.lists).toEqual(x.lists);
    const other = witness(); other[1] = { ...other[1], tells: 'episode' };
    expect(planResite(other).hash).not.toBe(a.hash);
    const moved = witness(); moved[0] = { ...moved[0], id: 10642 };
    expect(planResite(moved).hash).not.toBe(a.hash);
    // a source of a touched position that is not re-pointed is held too
    expect(planResite([...witness(), src({ id: 20, site: NEW, url: Q22 })]).hash).not.toBe(a.hash);
  });
});

describe('resiteReadBack', () => {
  const plan = planResite([src({ id: 1, site: OLD }), src({ id: 2, site: NEW, url: Q22 })]);
  const written = [src({ id: 101, site: NEW }), src({ id: 102, site: NEW, url: Q22 })];
  const rows = [row({ id: 50 }), row({ id: 51, seq: 2, chapter: 30 })];

  it('passes when each source stands as sent and the chapter rows are as they were', () => {
    expect(resiteReadBack(plan, written, rows, [...rows].reverse())).toEqual([]);
  });
  it('names a planned row that still holds its old record', () => {
    expect(resiteReadBack(plan, [src({ id: 101, site: OLD }), written[1]], rows, rows).join()).toMatch(/silver-spoon, episode 11: 1 source\(s\) sent do not stand there/);
  });
  it('names another source that is not as it was, and one too many', () => {
    expect(resiteReadBack(plan, [written[0], src({ id: 102, site: NEW, url: Q22, tells: 'episode' })], rows, rows)).toHaveLength(1);
    expect(resiteReadBack(plan, [...written, src({ id: 103, site: NEW, url: Q22, chapter: 30 })], rows, rows)).toEqual(['silver-spoon, episode 11: 3 sources stand there, 2 were sent']);
  });
  it('names chapter rows that are not as they were, by id or by column', () => {
    expect(resiteReadBack(plan, written, rows, [rows[0], { ...rows[1], id: 52 }])).toHaveLength(1);
    expect(resiteReadBack(plan, written, rows, [rows[0], { ...rows[1], extent: 'shortened' }])).toHaveLength(1);
  });
});
