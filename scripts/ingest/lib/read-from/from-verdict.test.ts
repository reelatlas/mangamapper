// A verdict's sources to read-from rows (RM96 piece 3): real entries from verdict files of eight folders (batches 14,
// 17, 19, 20, 22, 25 and 26 in four files, and discovery), read from disk as they are, and a few made-up entries for what
// no file holds (a broken entry, a value the table refuses). No case reads a clock: every day is the lineage's own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readFromOffList, readFromOutsideRegister, readFromWordsUnused, researchedListsWithoutReadFrom, type PositionChapterRow, type ReadFromCensusRow } from '../census-checks';
import { READING_READ_FROM_KEYS } from '../episode-chapter-readings';
import { readFromListFaults } from '../episode-chapters-write';
import * as fromVerdict from './from-verdict';
import { ADDRESS_TELLS, AMBIGUOUS_ADDRESS_WORDS, SCAN_READ, hostOf, ownPageKind, isArchiveCopy, pageTitleOf, readDayOf, readFromOfVerdict, readerNamed, tellsOf } from './from-verdict';
import { LINEAGE_KIND_OPENINGS, SITES, checkSites, kindOfLineage } from './index';

// vitest runs from the repo root (vite.config.ts)
const R = join(process.cwd(), 'scripts/ingest/research');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const verdict = (f: string): any => JSON.parse(readFileSync(join(R, f), 'utf8'));
const OPTS = { writtenBy: 'manual' as const, verdict: 'scripts/ingest/research/x/out/y.json' };
const run = (sources: unknown[]) => readFromOfVerdict(sources, OPTS);
const list = (f: string, episode: number) => verdict(f).lists.find((x: { episode: number }) => x.episode === episode);
/** a row as [kind, tells, the rule that set it, site, archived, read_on] */
const brief = (p: { entry: { kind: string; tells: string | null; site: string | null; archived: boolean; read_on: string | null }; tellsBy: string | null }) =>
  [p.entry.kind, p.entry.tells, p.tellsBy, p.entry.site, p.entry.archived, p.entry.read_on];
const site = (id: string) => SITES.find((s) => s.id === id)!;

describe('bare URLs (batches 14 to 25): the register gives the kind; what a page tells is said or left empty', () => {
  it("batch 14, railgun ep 49: the Toaru wiki's '<series> Episode 01' and 'Manga Chapter 043'; a series page, Moegirl and ja-WP say nothing", () => {
    const r = run(verdict('batch14/out/a-certain-scientific-railgun.json').anchors[0].sources);
    expect(r.unplaced).toEqual([]);
    expect(r.placed.map(brief)).toEqual([
      ['a_fan_wiki', 'episode', 'address', 'fandom', false, null],
      ['a_fan_wiki', 'chapters', 'address', 'fandom', false, null],
      ['a_fan_wiki', 'chapters', 'address', 'fandom', false, null],
      ['a_fan_wiki', null, null, 'moegirl', false, null],
      ['a_fan_wiki', null, null, 'fandom', false, null],
      ['wikipedia', null, null, 'wikipedia', false, null],
    ]);
    expect(r.entries.every((e) => e.lineage === null && e.chapter === null && e.written_by === 'manual' && e.verdict === OPTS.verdict)).toBe(true);
  });

  it("batch 20, bleach ep 190: the wiki's API page of Episode 190 and a season's page tell the episode; TV Tokyo by its record; the guide's chart says nothing", () => {
    const a = verdict('batch20/out/bleach-w11a.json').anchors.find((x: { episode: number }) => x.episode === 190);
    expect(run(a.sources).placed.map(brief)).toEqual([
      ['a_fan_wiki', 'episode', 'address', 'fandom', false, null],
      ['anime_filler_guide', null, null, 'anime-filler-guide', false, null],
      ['licensor', 'episode', 'record', 'tv-tokyo', true, null],
      ['wikipedia', 'episode', 'address', 'wikipedia', false, null],
    ]);
  });

  it("batch 25, naruto-shippuden ep 1: an archive's copy with the host's :80 is still TV Tokyo's", () => {
    const a = verdict('batch25/out/naruto-shippuden-w1a.json').anchors.find((x: { episode: number }) => x.episode === 1);
    const tv = run(a.sources).placed.find((p) => p.entry.url?.includes('tv-tokyo'))!;
    expect(brief(tv)).toEqual(['licensor', 'episode', 'record', 'tv-tokyo', true, null]);
  });

  it('a robots file is not a source (batch 26, vampire-knight)', () => {
    const src = verdict('batch26/out/vampire-knight.json').lists.flatMap((l: { sources?: { url: string }[] }) => l.sources ?? []).filter((s: { url: string }) => s.url.endsWith('robots.txt'));
    expect(src).toHaveLength(1);
    const r = run(src);
    expect(r.entries).toEqual([]);
    expect(r.unplaced.map((u) => u.reason)).toEqual(['a robots file: what a site allows, not a source']);
  });
});

describe('the address table (rule ii), on real addresses from the verdicts', () => {
  it.each([
    ['https://en.wikipedia.org/wiki/List_of_Rurouni_Kenshin_(1996_TV_series)_episodes', 'episode'],
    ['https://en.wikipedia.org/wiki/Bleach_season_10', 'episode'],
    ['https://en.wikipedia.org/wiki/Reborn!_(season_8)', 'episode'],
    ['https://ja.wikipedia.org/wiki/%E5%90%8D%E6%8E%A2%E5%81%B5%E3%82%B3%E3%83%8A%E3%83%B3%E3%81%AE%E3%82%A2%E3%83%8B%E3%83%A1%E3%82%A8%E3%83%94%E3%82%BD%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7', 'episode'],
    ['https://en.wikipedia.org/wiki/List_of_Rurouni_Kenshin_chapters', 'chapters'],
    ['https://en.wikipedia.org/wiki/List_of_Hajime_no_Ippo_volumes_(21%E2%80%9340)', 'chapters'],
    ['https://web.archive.org/web/20261208234607/https://kingdom.fandom.com/wiki/Episode_16', 'episode'],
    ['https://saintseiya.fandom.com/es/wiki/Episodio_001', 'episode'],
    ['https://bleach.fandom.com/api.php?action=parse&page=Episode_190&prop=wikitext&format=json&redirects=1', 'episode'],
    ['https://haikyuu.fandom.com/api.php?action=parse&page=The%20Promised%20Land%20(Episode)&prop=wikitext&format=json', 'episode'],
    ['https://sailormoon.fandom.com/wiki/Act_1_Usagi_-_Sailor_Moon_(episode)', 'episode'],
    ['https://toarumajutsunoindex.fandom.com/wiki/Toaru_Kagaku_no_Railgun_T_Episode_01', 'episode'],
    ['https://nanatsu-no-taizai.fandom.com/api.php?action=parse&page=Prisoners%20of%20the%20Sky%20(Manga)&prop=wikitext&format=json', 'chapters'],
    ['https://web.archive.org/web/20251213072354/https://kingdom.fandom.com/wiki/Chapter_48', 'chapters'],
    ['https://kenshin.fandom.com/wiki/Act_165', 'chapters'],
    ['https://claymorenew.fandom.com/wiki/Scene_3', 'chapters'],
    ['https://gintama.fandom.com/wiki/Lesson_23', 'chapters'],
    ['https://skip-beat.fandom.com/wiki/ACT.002', 'chapters'],
    ['https://web.archive.org/web/20260106055619/https://conanwiki.org/wiki/Kapitel_628', 'chapters'],
    ['https://web.archive.org/web/20221219115406/https://relife.fandom.com/wiki/Report_131', 'chapters'],
    ['https://toarumajutsunoindex.fandom.com/wiki/Toaru_Kagaku_no_Railgun_Manga_Chapter_043', 'chapters'],
  ] as const)('%s tells %s', (url, tells) => {
    const p = pageTitleOf(url)!;
    expect(ADDRESS_TELLS.find((x) => x.test(p.host, p.title))?.tells).toBe(tells);
  });

  it.each([
    // a word that means both on its wiki says nothing (AMBIGUOUS_ADDRESS_WORDS): GTO's Lesson 38 is an anime episode
    // ("Lesson38 … (2000-07-30) = Lesson 97 … + Lesson 98", batch 19), TBATE's Episode 57 the webcomic's chapter, Sailor
    // Moon's plain "Act 2" either
    'https://great-teacher-onizuka-gto.fandom.com/api.php?action=parse&page=Lesson%2038:%20Great%20Treasure%20Onizuka&prop=wikitext&format=json',
    'https://tbate.fandom.com/api.php?action=parse&page=Episode_57&prop=wikitext&format=json',
    'https://sailormoon.fandom.com/wiki/Act_2_Ami_-_Sailor_Mercury',
    'https://en.wikipedia.org/wiki/ReLIFE',
    'https://ja.wikipedia.org/wiki/ARMS%E3%81%AE%E7%99%BB%E5%A0%B4%E4%BA%BA%E7%89%A9',
    'https://kenshin.fandom.com/wiki/Remembrances_Arc',
    'https://zh.moegirl.org.cn/%E6%9F%90%E7%A7%91%E5%AD%A6%E7%9A%84%E8%B6%85%E7%94%B5%E7%A3%81%E7%82%AE',
    'https://www.animefillerguide.com/anime/bleach/',
  ])('%s says nothing by its address', (url) => {
    expect(tellsOf({ saidKind: null, url, site: null, shows: null })).toEqual({ tells: null, by: null });
  });

  it("a series' own word for a chapter is certain on its own wiki only: Gintama's Lesson, not GTO's", () => {
    const lesson = (host: string) => tellsOf({ saidKind: null, url: `https://${host}/wiki/Lesson_23`, site: null, shows: null }).tells;
    expect(lesson('gintama.fandom.com')).toBe('chapters');
    expect(lesson('great-teacher-onizuka-gto.fandom.com')).toBeNull();
    expect(lesson('another.fandom.com')).toBeNull();
    // on an ambiguous wiki a title that says what it is still decides, and its other words keep their sense
    expect(tellsOf({ saidKind: null, url: 'https://sailormoon.fandom.com/wiki/Act_1_Usagi_-_Sailor_Moon_(episode)', site: null, shows: null }).tells).toBe('episode');
    expect(AMBIGUOUS_ADDRESS_WORDS.map((x) => x.host)).toEqual(['great-teacher-onizuka-gto.fandom.com', 'tbate.fandom.com', 'sailormoon.fandom.com', 'tbate.fandom.com', 'sololeveling.fandom.com', 'berserk.fandom.com']);
    // Berserk's manga chapters are Episodes too: only the title's medium decides there
    const berserk = (page: string) => tellsOf({ saidKind: null, url: `https://berserk.fandom.com/wiki/${page}`, site: null, shows: null }).tells;
    expect([berserk('Episode_40_(Manga)'), berserk('Episode_1_(1997_Anime)'), berserk('Episode_40')]).toEqual(['chapters', 'episode', null]);
  });

  it("the order: (i) the lineage's kind, (ii) the address, (iii) a record's one word, (iv) the entry's shows; else not said", () => {
    expect(tellsOf({ saidKind: 'my_viewing', url: 'https://kingdom.fandom.com/wiki/Chapter_48', site: null, shows: null })).toEqual({ tells: 'episode', by: 'lineage' });
    expect(tellsOf({ saidKind: null, url: 'https://en.wikipedia.org/wiki/List_of_Rurouni_Kenshin_chapters', site: site('wikipedia'), shows: 'events only' })).toEqual({ tells: 'chapters', by: 'address' });
    expect(tellsOf({ saidKind: null, url: 'https://weebcentral.com/chapters/X', site: site('weeb-central'), shows: 'events only' })).toEqual({ tells: 'chapters', by: 'record' });
    expect(tellsOf({ saidKind: null, url: 'https://en.wikipedia.org/wiki/Project_ARMS', site: site('wikipedia'), shows: 'events only: ep 13 holds the freeing of Kō; names no chapter' })).toEqual({ tells: 'episode', by: 'shows' });
    // rule (iv) reads the subject: "events only" alone names none
    expect(tellsOf({ saidKind: null, url: 'https://en.wikipedia.org/wiki/Project_ARMS', site: site('wikipedia'), shows: 'events only: the page names no chapter' })).toEqual({ tells: null, by: null });
    expect(tellsOf({ saidKind: null, url: 'https://en.wikipedia.org/wiki/Project_ARMS', site: site('wikipedia'), shows: 'The wiki names ch 74 for ep 44' })).toEqual({ tells: null, by: null });
    // a licensor is not forced to the episode: a licensor record with more than one word says nothing by itself
    const multi = SITES.find((s) => s.kind === 'licensor' && s.tells.length > 1);
    if (multi) expect(tellsOf({ saidKind: null, url: null, site: multi, shows: null })).toEqual({ tells: null, by: null });
  });
});

describe('a URL with words after it, and words with no URL (batches 17, 22 and 23)', () => {
  it('batch 17, rurouni-kenshin-tb: the URL is the first word; the whole line is the lineage', () => {
    const src: string[] = verdict('batch17/out2/rurouni-kenshin-tb.json').citations;
    const r = run(src);
    expect(r.unplaced).toEqual([]);
    expect(r.entries[0].url).toBe('https://kenshin.fandom.com/wiki/Trust_%26_Betrayal');
    expect(r.entries[0].lineage).toBe(src[0].trim());
    expect(r.placed.map(brief)).toEqual([
      ['a_fan_wiki', null, null, 'fandom', false, null],
      ['a_fan_wiki', null, null, 'fandom', false, null],
      ['a_fan_wiki', 'chapters', 'address', 'fandom', false, null],
      ['a_fan_wiki', 'episode', 'address', 'fandom', false, null],
      ['wikipedia', 'chapters', 'address', 'wikipedia', false, null],
      ['wikipedia', 'episode', 'address', 'wikipedia', false, null],
      ['wikipedia', 'episode', 'address', 'wikipedia', false, null],
      ['wikipedia', null, null, 'wikipedia', false, null],
      ['anime_filler_list', 'episode', 'record', 'anime-filler-list', false, null],
      ['anime_filler_guide', null, null, 'anime-filler-guide', false, null],
      ['wikipedia', null, null, 'wikipedia', false, null],
    ]);
  });

  it("batch 22, eyeshield-21 ep 53: page images read on MangaDex are a scan of the named reader; an address the words open with is that page's", () => {
    const holder = verdict('batch22/out/eyeshield-21-w3.json').annotations.find((a: { sources: string[] }) => a.sources.some((s) => s.startsWith("MangaDex ch 109 'Sting' pp.5-6")));
    const r = run(holder.sources);
    expect(r.unplaced).toEqual([]);
    expect(r.placed.map((p) => [p.entry.url, ...brief(p), p.noRecordHost])).toEqual([
      [null, 'scan_reader', 'chapters', 'lineage', 'mangadex', false, null, null],
      // itsahanzo has a record since 2026-12-17 (a watch-along's beats: the episode)
      [null, 'episode_writeup', 'episode', 'record', 'itsahanzo', false, null, null],
      [null, 'another_site', null, null, null, false, null, 'watch.plex.tv'],
    ]);
  });

  it("batch 23, eyeshield-21: a ledger's words and a repo path name no page and no reading, and are unplaced", () => {
    const all: string[] = [];
    const walk = (o: unknown): void => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'sources' && Array.isArray(v)) all.push(...v.filter((x): x is string => typeof x === 'string')); else walk(v); } };
    walk(verdict('batch23/out/eyeshield-21-w1.json'));
    const ledger = all.filter((s) => s.startsWith('Context ledger row'));
    expect(ledger.length).toBeGreaterThan(0);
    expect(run(ledger).unplaced.map((u) => u.reason)).toEqual(ledger.map(() => 'words with no URL that name no page and no kind of reading'));
    expect(run(['scripts/ingest/research/batch17/out2/dragon-ball-z-a1.json']).unplaced[0].reason).toBe('words with no URL that name no page and no kind of reading');
  });

  it('free words that open with a registered host take its record, url still null', () => {
    const r = run(["en.wikipedia.org, 'List of Eyeshield 21 episodes (1–72)', ep 52 ShortSummary", 'tv-tokyo.co.jp/contents/eyeshield21/episodes/episodes05/index.html — licensor synopsis']);
    expect(r.entries.map((e) => [e.url, e.site, e.kind])).toEqual([[null, 'wikipedia', 'wikipedia'], [null, 'tv-tokyo', 'licensor']]);
  });

  it('readerNamed: the reader a scan read names, by its host; none for words that name none', () => {
    expect(readerNamed("MangaDex, Eyeshield 21 (manga 30460ee1), ch 111 images 2-5 (page images read)")?.id).toBe('mangadex');
    expect(readerNamed('the extra chapter read directly')).toBeNull();
  });
});

describe("batch 26's objects: the lineage's opening, the read day, one row a page and a kind", () => {
  it('kingdom ep 16: recaps, archived fan wiki pages by their titles, NHK, fan scans, a ja-WP read day, my viewing', () => {
    const r = run(list('batch26/out/kingdom.json', 16).sources);
    expect(r.unplaced).toEqual([]);
    expect(r.folded).toBe(0);
    expect(r.entries).toHaveLength(23);
    expect(brief(r.placed[0])).toEqual(['episode_writeup', 'episode', 'record', 'jp-recaps-read', false, '2026-12-16']);
    // "archive of kingdom.fandom.com, captured 2026-12-08": archived; a capture day is not a read day
    expect(brief(r.placed[2])).toEqual(['a_fan_wiki', 'episode', 'address', 'kingdom-fandom', true, null]);
    expect(brief(r.placed[4])).toEqual(['a_fan_wiki', 'chapters', 'address', 'kingdom-fandom', true, null]);
    expect(brief(r.placed[5])).toEqual(['scan_reader', 'chapters', 'lineage', 'weeb-central', false, '2026-12-17']);
    expect(brief(r.placed[14])).toEqual(['wikipedia', null, null, 'wikipedia', false, '2026-12-16']);
    // "Sean's viewing, 2026-12-17: Crunchyroll …": the opening names the kind over Crunchyroll's record
    expect(brief(r.placed[22])).toEqual(['my_viewing', 'episode', 'lineage', 'crunchyroll', false, '2026-12-17']);
  });

  it('relife ep 14: one page cited as my viewing and as the licensor\'s synopsis is two sources; repeats of one kind fold, the latest read day kept', () => {
    const l = list('batch26/out/relife.json', 14);
    const r = run(l.sources);
    expect(l.sources).toHaveLength(47);
    expect(r.folded).toBe(8);
    expect(r.entries).toHaveLength(39);
    const bch = r.entries.filter((e) => e.url === 'https://www.b-ch.com/titles/6184/001');
    expect(bch.map((e) => [e.kind, e.tells])).toEqual([['my_viewing', 'episode'], ['licensor', 'episode']]);
    expect(brief(r.placed[0])).toEqual(['subtitle_track', 'episode', 'lineage', 'subf2m', false, '2026-12-17']);
    // TV Guide's record (2026-12-17) says its pages tell the episode. "plain fetch after its robots file, read
    // 2026-12-16" says the day beside a robots file: no read day is taken from it
    expect(brief(r.placed.find((p) => p.entry.site === 'tv-guide-com')!)).toEqual(['another_site', 'episode', 'record', 'tv-guide-com', false, null]);
    // a folded page keeps the latest day any of its entries was read
    const byUrl = new Map<string, string[]>();
    for (const s of l.sources as { url: string; lineage: string }[]) byUrl.set(s.url, [...(byUrl.get(s.url) ?? []), readDayOf(s.lineage) ?? '']);
    for (const e of r.entries.filter((x) => x.kind === 'scan_reader')) expect(e.read_on ?? '').toBe([...byUrl.get(e.url!)!].sort().at(-1));
    expect(readFromListFaults(r.entries)).toEqual([]);
  });

  it('project-arms ep 2: fan scans on two readers, a page read in my browser, a publisher\'s volume page told by its shows', () => {
    const r = run(list('batch26/out/project-arms.json', 2).sources);
    expect(r.folded).toBe(6);
    expect(r.entries.filter((e) => e.site === 'mangakatana').every((e) => e.kind === 'scan_reader' && e.tells === 'chapters')).toBe(true);
    // its shows name the volume's chapters and the episodes they title ("ch 3 is 共振 (ep 1's title)"): two subjects, so
    // the shows say nothing; the publisher's record (2026-12-17) says its book pages tell the chapters, and it decides first
    expect(r.placed.find((p) => p.entry.site === 'shogakukan')!).toMatchObject({ entry: { kind: 'licensor', tells: 'chapters' }, tellsBy: 'record' });
    expect(r.placed.find((p) => p.entry.site === 'shogakukan-trial-reader')!.entry).toMatchObject({ kind: 'scan_reader', tells: 'chapters' });
    expect(readFromListFaults(r.entries)).toEqual([]);
  });
});

describe('discovery: { url, what, tier }', () => {
  it("lost-girls' grid: `what` is the lineage; the tier is not read as a kind (the register decides)", () => {
    const src = verdict('discovery/out/grid__attack-on-titan-lost-girls.json').sources;
    const r = run(src);
    expect(r.unplaced).toEqual([]);
    expect(r.entries[0].lineage).toBe(src[0].what.trim());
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

  it("a value the table refuses (a NUL in the words) is unplaced by the writer's own check", () => {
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
  it('readDayOf: a read verb before the day; a capture, a publication, a calibration, a check, a robots file or a refusal is no read', () => {
    expect(readDayOf('fan scan: weebcentral.com (images on official.lowee.us), read 2026-12-16 by the first reader and 2026-12-17 by the second')).toBe('2026-12-17');
    expect(readDayOf("perry-r.hatenablog.com; the page read by a plain fetch (client 'mangamapper-research/1.0'), 2026-12-16")).toBe('2026-12-16');
    expect(readDayOf('archive of kingdom.fandom.com, captured 2026-12-08 (read by a plain fetch of the raw copy)')).toBeNull();
    expect(readDayOf('ホンシェルジュ per-volume summary (published 2017-12-16, before the OVA), plain fetch')).toBeNull();
    expect(readDayOf('the site calibrated on 2026-12-17 (SCAN-CALIBRATION.md, 2026-12-17)')).toBeNull();
    expect(readDayOf('resolver SERVFAIL; checked 2026-12-16')).toBeNull();
    expect(readDayOf('written for the 2012-09-17 airing; article:published_time 2012-09-17T15:00:02Z')).toBeNull();
    // batch 26's words about a door: the robots file's day and a refusal's are not the page's
    expect(readDayOf("archive of kingdom.fandom.com, captured 2025-12-06; its robots file, read again alone 2026-12-16")).toBeNull();
    expect(readDayOf('the live page answered HTTP 403, 2026-12-16')).toBeNull();
    expect(readDayOf("its robots file, read again alone 2026-12-16; read again by me 2026-12-17 (the archive's copy)")).toBe('2026-12-17');
    expect(readDayOf('read 2026-02-30')).toBeNull();
    expect(readDayOf(null)).toBeNull();
  });

  it("the function's lineage openings ARE the register's constant (one fact, one home): no list of its own, each opening its kind and its tells", () => {
    expect(Object.keys(fromVerdict)).not.toContain('LINEAGE_KINDS');
    expect(Object.keys(fromVerdict)).not.toContain('kindOfLineage');
    for (const [open, kind] of LINEAGE_KIND_OPENINGS) {
      const r = run([{ lineage: `${open} words after it` }]);
      expect(r.entries.map((e) => e.kind), open).toEqual([kind]);
      expect(r.placed[0].tellsBy, open).toBe('lineage');
    }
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

  it("an archive's copy of a host no record names: site null, archived, another_site, nothing said", () => {
    const r = run(['https://web.archive.org/web/2014/http://www.unregistered-example.jp/story/1.html']);
    expect(brief(r.placed[0])).toEqual(['another_site', null, null, null, true, null]);
    expect(r.placed[0].noRecordHost).toBe('www.unregistered-example.jp');
  });
});

describe("a tells not said, in the reading contract's sources (lib/episode-chapter-readings.ts, unchanged: it reads the column's kinds)", () => {
  const source = { chapter: null, tells: null, kind: 'wikipedia', site: 'wikipedia', url: 'https://en.wikipedia.org/wiki/X', archived: false, read_on: null, lineage: null };
  it('a null tells is taken; a word outside the three is refused, by name', () => {
    expect(readFromListFaults([source], READING_READ_FROM_KEYS, 'sources')).toEqual([]);
    expect(readFromListFaults([{ ...source, tells: 'link' }], READING_READ_FROM_KEYS, 'sources')).toEqual(['source 1: tells: "link" is not one of mapping, chapters, episode']);
  });
});

describe("R32's four census classes over sources whose tells is not said (lib/census-checks.ts, after the rebase)", () => {
  // relife 14's real sources as the back-fill would store them, on a position of one researched row
  const placed = run(list('batch26/out/relife.json', 14).sources).entries;
  const at = { series_id: 'relife', episode: 14, watch_position: null };
  const stored: ReadFromCensusRow[] = placed.map((e) => ({ ...at, chapter: e.chapter, tells: e.tells, kind: e.kind, site: e.site, url: e.url, archived: e.archived, lineage: e.lineage, written_by: e.written_by }));
  const rows: PositionChapterRow[] = [{ ...at, chapter: 116, written_by: 'manual', certainty: 'researched' }];
  it('the rows hold nulls and words both', () => {
    expect(stored.some((r) => r.tells === null)).toBe(true);
    expect(stored.some((r) => r.tells !== null)).toBe(true);
  });
  it('read_from_word_unused reads a null as no word: it lists only the words no row holds, and none for the null', () => {
    const unused = readFromWordsUnused(stored);
    expect(unused.some((w) => /null/.test(w))).toBe(false);
    expect(unused).toContain("tells 'mapping': held by no read-from row");
    expect(unused.some((w) => w.startsWith("tells 'chapters'") || w.startsWith("tells 'episode'"))).toBe(false);
    expect(readFromWordsUnused([{ kind: 'stills', tells: null }])).toContain("tells 'episode': held by no read-from row");
  });
  it('the other three read the rows whole: the position is no backlog, nothing off its list, hosts with no record listed', () => {
    expect(researchedListsWithoutReadFrom(rows, stored)).toEqual([]);
    expect(readFromOffList(rows, stored)).toEqual([]);
    // every host relife 14 cites has a record since 2026-12-17 (booklive.jp among them); a host no record names is listed
    expect(readFromOutsideRegister(stored).some((l) => l.includes('booklive.jp'))).toBe(false);
    // a host with no record is example.org, which no record can name: a real host here breaks the day it gets one
    // (six such tests broke on 2026-12-17)
    const elsewhere = { ...stored[0], site: null, kind: 'another_site', tells: null, url: 'https://example.org/relife-14', lineage: null };
    expect(readFromOutsideRegister([...stored, elsewhere]).some((l) => l.includes('example.org'))).toBe(true);
  });
});

describe('the blind read of 2026-12-17: no wrong word in tells', () => {
  it("saint-seiya 43, 44, 62, 63: the Spanish wiki's Capítulo pages, whose shows open on the chapter, tell chapters", () => {
    const v = verdict('batch26/out/saint-seiya-knights-of-the-zodiac.json');
    for (const ep of [43, 44, 62, 63]) {
      const capitulo = run(list('batch26/out/saint-seiya-knights-of-the-zodiac.json', ep).sources).placed.filter((p) => p.entry.url?.includes('Cap%C3%ADtulo'));
      expect(capitulo.length, `ep ${ep}`).toBeGreaterThan(0);
      for (const p of capitulo) expect([p.entry.tells, p.tellsBy], `ep ${ep}`).toEqual(['chapters', 'shows']);
    }
    expect(v.series_id).toBe('saint-seiya-knights-of-the-zodiac');
  });

  it("a door's record tells only what its serves says: Kodansha's volume pages chapters, news nothing; no door says episode by default", () => {
    expect(site('kodansha').tells).toEqual(['chapters']);
    expect(site('shueisha-site').tells).toEqual(['chapters']);
    expect(site('shueisha-book-pages').tells).toEqual(['chapters']);
    expect(site('natalie').tells).toEqual([]);
    expect(site('tv-tropes').tells).toEqual([]);
    expect(tellsOf({ saidKind: null, url: 'https://www.kodansha.co.jp/comic/products/0000048308', site: site('kodansha'), shows: null })).toEqual({ tells: 'chapters', by: 'record' });
    expect(tellsOf({ saidKind: null, url: 'https://natalie.mu/comic/news/1', site: site('natalie'), shows: null })).toEqual({ tells: null, by: null });
  });

  it("MyAnimeList, two kinds of page: its forum threads tell the link, its episode pages the episode, the rest nothing (tellsWhen)", () => {
    const mal = (url: string) => tellsOf({ saidKind: null, url, site: site('myanimelist'), shows: null });
    expect(site('myanimelist').tells).toEqual([]);
    // real addresses: food-wars 17 (batch 16), a forum topic, a stack
    expect(mal('https://myanimelist.net/anime/28171/Shokugeki_no_Souma/episode/17')).toEqual({ tells: 'episode', by: 'record' });
    expect(mal('https://myanimelist.net/forum/?topicid=637237')).toEqual({ tells: 'mapping', by: 'record' });
    expect(mal('https://myanimelist.net/stacks/12345')).toEqual({ tells: null, by: null });
    const r = run(verdict('batch16/out/food-wars.json').anchors.flatMap((a: { sources: string[] }) => a.sources).filter((u: string) => /myanimelist\.net\/anime\/\d+\/[^/]+\/episode\/\d+$/.test(u)));
    expect(r.entries.length).toBeGreaterThan(0);
    expect(r.entries.every((e) => e.tells === 'episode')).toBe(true);
  });

  it("CBR: an episode review tells the episode by its address; its other articles say nothing", () => {
    const cbr = (path: string) => tellsOf({ saidKind: null, url: `https://www.cbr.com/${path}`, site: site('cbr'), shows: null }).tells;
    expect(site('cbr').tells).toEqual([]);
    expect(cbr('my-hero-academia-season-8-episode-3-review/')).toBe('episode');
    expect(cbr('solo-leveling-season-2-episode-13-review-crunchyroll/')).toBe('episode');
    expect([cbr('black-butler-story-arcs-ranked/'), cbr('komi-manga-stories-anime/'), cbr('my-hero-academia-season-8-episode-8-release-date-time/')]).toEqual([null, null, null]);
  });

  it('checkSites holds a tellsWhen: a path opening ^/ that compiles, a word of the three, an example of its own', () => {
    const ex = 'https://myanimelist.net/forum/?topicid=637237';
    const broken = SITES.map((x) => x.id === 'myanimelist' ? { ...x, tellsWhen: [{ path: 'forum', tells: 'mapping' as const, example: ex }, { path: '^/(', tells: 'mapping' as const, example: ex }, { path: '^/forum/', tells: 'link' as never, example: ex }, { path: '^/forum/', tells: 'mapping' as const, example: 'https://www.cbr.com/x/' }] } : x);
    expect(checkSites(broken)).toEqual(expect.arrayContaining([expect.stringContaining("tellsWhen path 'forum' does not open"), expect.stringContaining("tellsWhen path '^/(' is not a pattern"), expect.stringContaining("tellsWhen tells 'link'"), expect.stringContaining("tellsWhen 4's example 'https://www.cbr.com/x/' is not an address of this record")]));
  });

  it("checkSites fails a pattern that swallows a later one, and a path listed twice with two words, by the later entry's example", () => {
    const mal = SITES.find((x) => x.id === 'myanimelist')!;
    const swallow = { ...mal, tellsWhen: [{ path: '^/', tells: 'mapping' as const, example: 'https://myanimelist.net/forum/?topicid=637237' }, ...mal.tellsWhen!] };
    expect(checkSites(SITES.map((x) => (x.id === 'myanimelist' ? swallow : x)))).toEqual(expect.arrayContaining([expect.stringContaining("myanimelist: tellsWhen 3's example 'https://myanimelist.net/anime/28171/Shokugeki_no_Souma/episode/17' is taken first by tellsWhen 1")]));
    const twice = { ...mal, tellsWhen: [...mal.tellsWhen!, { ...mal.tellsWhen![0], tells: 'episode' as const }] };
    expect(checkSites(SITES.map((x) => (x.id === 'myanimelist' ? twice : x)))).toEqual(expect.arrayContaining([expect.stringContaining('myanimelist: tellsWhen 3') && expect.stringContaining('is taken first by tellsWhen 1')]));
    // the register as it stands passes (examples matched, none taken first)
    expect(checkSites(SITES).filter((e) => e.includes('tellsWhen'))).toEqual([]);
  });

  it("MyAnimeList's forum word is its thread address only (/forum/?topicid=), and archived copies read the inner page", () => {
    const mal = (url: string) => tellsOf({ saidKind: null, url, site: site('myanimelist'), shows: null }).tells;
    expect(mal('https://myanimelist.net/forum/?topicid=637237&show=50')).toBe('mapping');
    expect(mal('https://web.archive.org/web/2020/https://myanimelist.net/forum/?topicid=637237')).toBe('mapping');
    expect([mal('https://myanimelist.net/forum/?board=1'), mal('https://myanimelist.net/forum/')]).toEqual([null, null]);
  });

  it("CBR: a chapter-against-episode comparison's address says nothing", () => {
    const cbr = (path: string) => tellsOf({ saidKind: null, url: `https://www.cbr.com/${path}`, site: site('cbr'), shows: null }).tells;
    expect([cbr('one-piece-chapter-1000-anime-episode-1000/'), cbr('jujutsu-kaisen-manga-vs-anime-episode-12/')]).toEqual([null, null]);
    expect(cbr('bleach-tybw-part-3-episode-7-review/')).toBe('episode');
  });

  it('a scan read needs a reader named and words that its pages were read: an image number on a wiki list is neither', () => {
    const wiki = "ja.wikipedia.org, 'アイシールド21の登場人物' (action=parse wikitext) — 飯清仁 (ch 111 image 6)";
    expect(run([wiki]).entries[0]).toMatchObject({ kind: 'wikipedia', site: 'wikipedia' });
    expect(run(['ch 111 images 2-5 read on a scan']).unplaced[0].reason).toBe('words with no URL that name no page and no kind of reading');
    expect(SCAN_READ.test("MangaDex ch 109 'Sting' pp.5-6 (page images read)")).toBe(true);
    expect(SCAN_READ.test('(ch 111 image 6)')).toBe(false);
  });

  it('a folded page tells what its entries agree on, nulls aside; two words, nothing', () => {
    const a = { url: 'https://en.wikipedia.org/wiki/Project_ARMS', lineage: 'en-WP' };
    expect(run([{ ...a, shows: 'the article' }, { ...a, shows: 'ep 2 opens on the hostage; events only' }]).placed.map((p) => [p.entry.tells, p.tellsBy])).toEqual([['episode', 'shows']]);
    expect(run([{ ...a, shows: 'ep 2: events only' }, { ...a, shows: 'ch 6: its last page' }]).placed.map((p) => [p.entry.tells, p.tellsBy])).toEqual([[null, null]]);
  });
});

describe('the third blind read of 2026-12-17', () => {
  it("rule (iv): a comparison page whose shows name a chapter and an episode says nothing (ajin-demi-human 13's AllYourAnime pages)", () => {
    const r = run(list('batch26/out/ajin-demi-human.json', 13).sources).placed.filter((p) => p.entry.url?.includes('allyouranime'));
    expect(r).toHaveLength(2);
    for (const p of r) expect(p.entry.tells).toBeNull();
  });

  it("rule (iv): golden-kamuy 12's OVA 1 page, whose shows name the OVA and chapters, says nothing", () => {
    const p = run(list('batch26/out/golden-kamuy.json', 12).sources).placed.find((x) => x.entry.url?.includes('OVA_1'))!;
    expect(p.entry.tells).toBeNull();
  });

  it('rule (iv): a lineage that names the page "episode page" decides before shows (kamisama-kiss 13, Nanami Becomes A God)', () => {
    const p = run(list('batch26/out/kamisama-kiss.json', 13).sources).placed.find((x) => x.entry.url?.includes('Nanami_Becomes_A_God'))!;
    expect([p.entry.tells, p.tellsBy]).toEqual(['episode', 'shows']);
  });

  it("rule (ii): TBATE's and Solo Leveling's Chapter pages may be the novel's, and say nothing (the-beginning-after-the-end, solo-leveling)", () => {
    for (const u of ['https://tbate.fandom.com/api.php?action=parse&page=Chapter_33&prop=wikitext&format=json', 'https://sololeveling.fandom.com/api.php?action=parse&page=Chapter_110&prop=wikitext&format=json'])
      expect(tellsOf({ saidKind: null, url: u, site: site('fandom'), shows: null }), u).toEqual({ tells: null, by: null });
    const tbate = JSON.stringify(verdict('batch20/out/the-beginning-after-the-end-w4.json'));
    expect(tbate).toContain('Chapter_33');
  });

  it('a reader that was down or not reached is not the thing read: no scan is inferred', () => {
    expect(run(['MangaDex was down; ch 109 page images read on the publisher\'s trial instead']).unplaced[0].reason).toBe('words with no URL that name no page and no kind of reading');
    expect(run(["MangaDex ch 109 'Sting' pp.5-6 (page images read)"]).entries[0]).toMatchObject({ kind: 'scan_reader', site: 'mangadex' });
  });
});

describe('the fourth blind read of 2026-12-17: the lineage states the kind of its OWN page', () => {
  it("world-trigger 73: 'the same wiki as the episode page' names another page; chapter 122's page says nothing by it", () => {
    const p = run(list('batch26/out/world-trigger.json', 73).sources).placed.find((x) => x.entry.url?.includes('Ai_Kitora_5'))!;
    expect(p.entry.tells).not.toBe('episode');
    expect(ownPageKind(p.entry.lineage)).toBeNull();
  });
  it("kamisama-kiss: '…fandom (en), episode page.' and 'lagooncompany.fandom.com (Black Lagoon Wiki), chapter page' name their own", () => {
    expect(ownPageKind('kamisamahajimemashita.fandom (en), episode page. Read through the MediaWiki API')).toBe('episode');
    expect(ownPageKind('lagooncompany.fandom.com (Black Lagoon Wiki), chapter page')).toBe('chapters');
    expect(ownPageKind('worldtriggerwiki.com (… one lineage), its /wiki/ page read … (the same wiki as the episode page: one lineage)')).toBeNull();
    expect(ownPageKind('fandom fwd (episode page) + reverse (chapter pages) agree')).toBeNull();
  });
});
