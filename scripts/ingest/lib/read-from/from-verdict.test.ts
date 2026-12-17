// A verdict's sources to read-from rows (RM96 piece 3): real entries from verdict files of eight folders (batches 14,
// 17, 20, 22, 25 and 26 in three files, and discovery), read from disk as they are, and a few made-up entries for what
// no file holds (a broken entry, a value the table refuses). No case reads a clock: every day is the lineage's own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readFromListFaults } from '../episode-chapters-write';
import { hostOf, isArchiveCopy, kindOfLineage, readDayOf, readFromOfVerdict } from './from-verdict';

// vitest runs from the repo root (vite.config.ts)
const R = join(process.cwd(), 'scripts/ingest/research');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const verdict = (f: string): any => JSON.parse(readFileSync(join(R, f), 'utf8'));
const OPTS = { writtenBy: 'manual' as const, verdict: 'scripts/ingest/research/x/out/y.json' };
const run = (sources: unknown[]) => readFromOfVerdict(sources, OPTS);
const brief = (e: { kind: string; tells: string; site: string | null; archived: boolean; read_on: string | null }) => [e.kind, e.tells, e.site, e.archived, e.read_on];

describe('bare URLs (batches 14 to 25): the register gives the kind', () => {
  it('batch 14, railgun ep 49: fan wiki pages, Moegirl, Japanese Wikipedia; no lineage, no read day', () => {
    const src = verdict('batch14/out/a-certain-scientific-railgun.json').anchors[0].sources;
    const r = run(src);
    expect(r.unplaced).toEqual([]);
    expect(r.folded).toBe(0);
    expect(r.entries.map(brief)).toEqual([
      ['a_fan_wiki', 'mapping', 'fandom', false, null],
      ['a_fan_wiki', 'mapping', 'fandom', false, null],
      ['a_fan_wiki', 'mapping', 'fandom', false, null],
      ['a_fan_wiki', 'mapping', 'moegirl', false, null],
      ['a_fan_wiki', 'mapping', 'fandom', false, null],
      ['wikipedia', 'mapping', 'wikipedia', false, null],
    ]);
    expect(r.entries.every((e) => e.lineage === null && e.chapter === null && e.written_by === 'manual' && e.verdict === OPTS.verdict)).toBe(true);
    expect(r.entries.map((e) => e.url)).toEqual(src);
  });

  it("batch 20, bleach ep 190: the archive's copy of TV Tokyo is the licensor's, archived, telling the episode", () => {
    const a = verdict('batch20/out/bleach-w11a.json').anchors.find((x: { episode: number }) => x.episode === 190);
    const r = run(a.sources);
    expect(r.entries.map(brief)).toEqual([
      ['a_fan_wiki', 'mapping', 'fandom', false, null],
      ['anime_filler_guide', 'mapping', 'anime-filler-guide', false, null],
      ['licensor', 'episode', 'tv-tokyo', true, null],
      ['wikipedia', 'mapping', 'wikipedia', false, null],
    ]);
  });

  it("batch 25, naruto-shippuden ep 1: an archive's copy with the host's :80 is still TV Tokyo's", () => {
    const a = verdict('batch25/out/naruto-shippuden-w1a.json').anchors.find((x: { episode: number }) => x.episode === 1);
    const r = run(a.sources);
    const tv = r.entries.find((e) => e.url?.includes('tv-tokyo'))!;
    expect(brief(tv)).toEqual(['licensor', 'episode', 'tv-tokyo', true, null]);
    expect(r.entries).toHaveLength(a.sources.length);
  });
});

describe('a URL with words after it, and words with no URL (batches 17 and 22)', () => {
  it('batch 17, rurouni-kenshin-tb: the URL is the first word; the whole line is the lineage', () => {
    const src: string[] = verdict('batch17/out2/rurouni-kenshin-tb.json').citations;
    const r = run(src);
    expect(r.unplaced).toEqual([]);
    const first = r.entries[0];
    expect(first.url).toBe('https://kenshin.fandom.com/wiki/Trust_%26_Betrayal');
    expect(first.lineage).toBe(src[0].trim());
    expect(brief(first)).toEqual(['a_fan_wiki', 'mapping', 'fandom', false, null]);
    const afl = r.entries.find((e) => e.site === 'anime-filler-list')!;
    expect(brief(afl)).toEqual(['anime_filler_list', 'episode', 'anime-filler-list', false, null]);
  });

  it('batch 22, eyeshield-21 ep 53: free text is one row a distinct lineage, url null; a host it opens with is reported', () => {
    const holder = verdict('batch22/out/eyeshield-21-w3.json').annotations.find((a: { sources: string[] }) => a.sources.some((s) => s.startsWith("MangaDex ch 109 'Sting' pp.5-6")));
    const r = run(holder.sources);
    expect(r.unplaced).toEqual([]);
    expect(r.entries.map((e) => [e.url, e.kind, e.tells, e.site])).toEqual(holder.sources.map(() => [null, 'another_site', 'mapping', null]));
    expect(r.entries[0].lineage).toBe("MangaDex ch 109 'Sting' pp.5-6 (page images read)");
    // no record names MangaDex by its name alone (words are not guessed into a site); a host the words open with is said
    expect(r.placed[0].noRecordHost).toBeNull();
    expect(r.placed[1].noRecordHost).toBe('itsahanzo.wordpress.com');
  });

  it('free words that open with a registered host take its record, url still null', () => {
    const r = run(["en.wikipedia.org, 'List of Eyeshield 21 episodes (1–72)', ep 52 ShortSummary"]);
    expect(r.entries[0]).toMatchObject({ url: null, site: 'wikipedia', kind: 'wikipedia', tells: 'mapping' });
  });
});

describe("batch 26's objects: the lineage's opening, the read day, one row a page", () => {
  it('kingdom ep 16: recaps, archived fan wiki pages and NHK, fan scans, a ja-WP read day, my viewing', () => {
    const l = verdict('batch26/out/kingdom.json').lists.find((x: { episode: number }) => x.episode === 16);
    const r = run(l.sources);
    expect(r.unplaced).toEqual([]);
    expect(r.folded).toBe(0);
    expect(r.entries).toHaveLength(23);
    expect(brief(r.entries[0])).toEqual(['episode_writeup', 'episode', 'jp-recaps-read', false, '2026-12-16']);
    // "archive of kingdom.fandom.com, captured 2026-12-08": archived; a capture day is not a read day
    expect(brief(r.entries[2])).toEqual(['a_fan_wiki', 'mapping', 'kingdom-fandom', true, null]);
    expect(brief(r.entries[3])).toEqual(['licensor', 'episode', 'nhk', true, null]);
    expect(brief(r.entries[5])).toEqual(['scan_reader', 'chapters', 'weeb-central', false, '2026-12-17']);
    // "Sean's viewing, 2026-12-17: Crunchyroll …": the opening names the kind over Crunchyroll's record
    expect(brief(r.entries[22])).toEqual(['my_viewing', 'episode', 'crunchyroll', false, '2026-12-17']);
    expect(r.entries.every((e) => e.lineage !== null && e.lineage === e.lineage.trim())).toBe(true);
  });

  it('relife ep 14: a subtitle track by its opening; nine entries citing a page already cited fold into the first', () => {
    const l = verdict('batch26/out/relife.json').lists.find((x: { episode: number }) => x.episode === 14);
    const r = run(l.sources);
    expect(l.sources).toHaveLength(47);
    expect(r.folded).toBe(9);
    expect(r.entries).toHaveLength(38);
    expect(new Set(r.entries.map((e) => e.url)).size).toBe(38);
    expect(brief(r.entries[0])).toEqual(['subtitle_track', 'episode', 'subf2m', false, '2026-12-17']);
    // the first lineage of a folded page is kept
    const firstUrl = l.sources[0].url;
    expect(r.entries.find((e) => e.url === firstUrl)!.lineage).toBe(l.sources[0].lineage.trim());
    // booklive.jp has no record: another_site, its host reported
    const bl = r.placed.filter((p) => p.noRecordHost === 'booklive.jp');
    expect(bl.length).toBe(4);
    expect(bl.every((p) => p.entry.kind === 'another_site' && p.entry.site === null && p.entry.tells === 'mapping')).toBe(true);
    // the rows pass the writer's own check, no page twice
    expect(readFromListFaults(r.entries)).toEqual([]);
  });

  it('project-arms ep 2: fan scans on two readers, a page read in my browser, a publisher with no record', () => {
    const l = verdict('batch26/out/project-arms.json').lists.find((x: { episode: number }) => x.episode === 2);
    const r = run(l.sources);
    expect(r.folded).toBe(6);
    const of = (site: string | null) => r.entries.filter((e) => e.site === site);
    expect(of('mangakatana').every((e) => e.kind === 'scan_reader' && e.tells === 'chapters')).toBe(true);
    expect(of('twbzmg').every((e) => e.kind === 'scan_reader' && e.read_on === '2026-12-17')).toBe(true);
    expect(r.placed.find((p) => p.noRecordHost === 'www.shogakukan.co.jp')!.entry).toMatchObject({ kind: 'another_site', site: null, tells: 'mapping' });
    expect(readFromListFaults(r.entries)).toEqual([]);
  });
});

describe('discovery: { url, what, tier }', () => {
  it("lost-girls' grid: `what` is the lineage; the tier is not read as a kind (the register decides)", () => {
    const src = verdict('discovery/out/grid__attack-on-titan-lost-girls.json').sources;
    const r = run(src);
    expect(r.unplaced).toEqual([]);
    expect(r.entries[0].lineage).toBe(src[0].what.trim());
    expect(r.entries[0].url).toBe(src[0].url);
    // "発売日 2017年12月08日" is no read day
    expect(r.entries[0].read_on).toBeNull();
  });
});

describe('what no row can be made of is unplaced, with its reason, never guessed', () => {
  it('an entry with neither a URL nor words, a number, an empty line, a URL that is not words', () => {
    const r = run([{ quote: 'q', shows: 's' }, 7, '   ', { url: 42, lineage: 'x' }, { url: 'https://en.wikipedia.org/wiki/X', lineage: 'ok' }]);
    expect(r.unplaced.map((u) => [u.index, u.reason])).toEqual([
      [1, 'neither a URL nor a lineage'],
      [2, 'not a URL, words or an object of them (number)'],
      [3, 'an empty line: neither a URL nor words'],
      [4, 'its url is not words (number)'],
    ]);
    expect(r.entries).toHaveLength(1);
  });

  it('a value the table refuses (a NUL in the words) is unplaced by the writer\'s own check', () => {
    const r = run([{ url: 'https://en.wikipedia.org/wiki/X', lineage: 'a\u0000b' }]);
    expect(r.entries).toEqual([]);
    expect(r.unplaced[0].reason).toContain('lineage: holds a NUL character');
  });

  it('two entries with no URL and the same words are one row; other words are another', () => {
    const r = run([{ lineage: "Sean's viewing, 2026-12-17: ep 14" }, { lineage: "Sean's viewing, 2026-12-17: ep 14" }, { lineage: 'stills: ep 3, 05:00-11:00' }]);
    expect(r.folded).toBe(1);
    expect(r.entries.map((e) => [e.kind, e.tells, e.url, e.read_on])).toEqual([
      ['my_viewing', 'episode', null, '2026-12-17'],
      ['stills', 'episode', null, null],
    ]);
  });
});

describe('the pieces', () => {
  it('readDayOf: a read verb before the day; a capture, a publication, a calibration or a check is no read', () => {
    expect(readDayOf('fan scan: weebcentral.com (images on official.lowee.us), read 2026-12-16 by the first reader and 2026-12-17 by the second')).toBe('2026-12-17');
    expect(readDayOf("perry-r.hatenablog.com; robots file read first and alone (…), the page read by a plain fetch (client 'mangamapper-research/1.0'), 2026-12-16")).toBe('2026-12-16');
    expect(readDayOf('archive of kingdom.fandom.com, captured 2026-12-08 (read by a plain fetch of the raw copy)')).toBeNull();
    expect(readDayOf('ホンシェルジュ per-volume summary (published 2017-12-16, before the OVA), plain fetch')).toBeNull();
    expect(readDayOf('the site calibrated on 2026-12-17 (SCAN-CALIBRATION.md, 2026-12-17)')).toBeNull();
    expect(readDayOf('resolver SERVFAIL; checked 2026-12-16')).toBeNull();
    expect(readDayOf('written for the 2012-09-17 airing; article:published_time 2012-09-17T15:00:02Z')).toBeNull();
    expect(readDayOf('read 2026-02-30')).toBeNull();
    expect(readDayOf(null)).toBeNull();
  });

  it('kindOfLineage: the four openings only; an archive is not a kind', () => {
    expect(kindOfLineage('fan scan: uploader not shown')).toBe('scan_reader');
    expect(kindOfLineage("Sean's viewing, 2026-12-17")).toBe('my_viewing');
    expect(kindOfLineage('subtitles: Crunchyroll track')).toBe('subtitle_track');
    expect(kindOfLineage('stills: 60 frames')).toBe('stills');
    expect(kindOfLineage('archive of kingdom.fandom.com')).toBeNull();
    expect(kindOfLineage('licensor synopsis')).toBeNull();
  });

  it("hostOf and isArchiveCopy: the inner page's host for an archive's copy", () => {
    expect(hostOf('https://web.archive.org/web/20070616095712/http://www.tv-tokyo.co.jp:80/anime/naruto/episodes.html')).toBe('www.tv-tokyo.co.jp');
    expect(isArchiveCopy('https://web.archive.org/web/20070616095712/http://www.tv-tokyo.co.jp:80/x')).toBe(true);
    expect(isArchiveCopy('https://web.archive.org/save')).toBe(false);
    expect(hostOf('MangaDex')).toBeNull();
  });

  it("an archive's copy of a host no record names: site null, archived, another_site", () => {
    const r = run(['https://web.archive.org/web/2014/http://www.unregistered-example.jp/story/1.html']);
    expect(brief(r.entries[0])).toEqual(['another_site', 'mapping', null, true, null]);
    expect(r.placed[0].noRecordHost).toBe('www.unregistered-example.jp');
  });
});
