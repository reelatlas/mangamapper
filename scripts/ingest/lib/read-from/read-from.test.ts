// The Read-from register (RM96): its own check, siteOf on real addresses the verdicts cite, the look-again days, the
// shared tool's host list, and how many of the verdicts' source entries the records resolve today. No case reads a
// clock: every day is a record's own or the case's.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EPISODE_CHAPTER_SOURCE_KINDS } from '../episode-chapters';
import { READ_FROM_KINDS, SITES, addDays, checkSites, closedDoors, kindOf, lookAgainOn, siteOf, toolHosts } from './index';
import type { ReadFromSite } from './index';

// vitest runs from the repo root (vite.config.ts)
const ROOT = process.cwd();
const exists = (p: string) => existsSync(join(ROOT, p));
const byId = (id: string) => SITES.find((s) => s.id === id)!;
const copy = (): ReadFromSite[] => structuredClone(SITES);

describe('the register passes its own check', () => {
  it('every record, every home on disk', () => {
    expect(checkSites(SITES, { exists })).toEqual([]);
  });

  it('thirteen kinds, each once, the first eight the stored column\'s own words', () => {
    expect(READ_FROM_KINDS).toHaveLength(13);
    expect(new Set(READ_FROM_KINDS).size).toBe(13);
    for (const k of EPISODE_CHAPTER_SOURCE_KINDS) expect(READ_FROM_KINDS).toContain(k);
    for (const k of ['licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills']) expect(READ_FROM_KINDS).toContain(k);
  });
});

describe('a broken copy of the register fails the check', () => {
  const failsWith = (sites: ReadFromSite[], words: string) => {
    const errors = checkSites(sites, { exists });
    expect(errors.some((e) => e.includes(words)), `expected an error with "${words}", got ${JSON.stringify(errors)}`).toBe(true);
  };
  it('an id used twice', () => {
    const s = copy();
    s.push({ ...s[0], hosts: [], hostSuffixes: [], urlPrefixes: [] });
    failsWith(s, 'duplicate id');
  });
  it('an id that is not kebab-case', () => {
    const s = copy();
    s[0].id = 'Anime_Filler_List';
    failsWith(s, 'not kebab-case');
  });
  it('a host in two records', () => {
    const s = copy();
    s.find((x) => x.id === 'mangadex')!.hosts.push('weebcentral.com');
    failsWith(s, 'host weebcentral.com is also claimed by');
  });
  it('a suffix in two records', () => {
    const s = copy();
    s.find((x) => x.id === 'kingdom-fandom')!.hostSuffixes = ['.fandom.com'];
    failsWith(s, 'suffix .fandom.com is also claimed by');
  });
  it('a host written with a scheme', () => {
    const s = copy();
    s.find((x) => x.id === 'opwiki')!.hosts = ['https://opwiki.org'];
    failsWith(s, 'is not a lower-case host');
  });
  it('a word outside each closed list', () => {
    const s = copy() as unknown as Record<string, unknown>[];
    s[0].kind = 'a_blog';
    s[1].standing = 'readable';
    s[2].tells = ['rumors'];
    s[3].confidenceCap = 'low';
    s[4].language = 'klingon';
    s[5].joinKey = 'tmdb_id';
    failsWith(s as unknown as ReadFromSite[], "kind 'a_blog'");
    failsWith(s as unknown as ReadFromSite[], "standing 'readable'");
    failsWith(s as unknown as ReadFromSite[], "tells 'rumors'");
    failsWith(s as unknown as ReadFromSite[], "confidenceCap 'low'");
    failsWith(s as unknown as ReadFromSite[], "language 'klingon'");
    failsWith(s as unknown as ReadFromSite[], "joinKey 'tmdb_id'");
  });
  it('a home that is not on disk', () => {
    const s = copy();
    s[0].homes = [{ path: 'docs/no-such-file.md' }];
    failsWith(s, "home 'docs/no-such-file.md' does not exist");
  });
  it('a day that is not a day', () => {
    const s = copy();
    s[0].standingReadOn = '2026-02-30';
    failsWith(s, 'is not a day');
  });
  it('a look-again day on an open site, or before its reading', () => {
    const open = copy();
    open.find((x) => x.id === 'opwiki')!.lookAgainOn = '2027-01-01';
    failsWith(open, 'lookAgainOn on an open standing');
    const early = copy();
    early.find((x) => x.id === 'tv-tokyo')!.lookAgainOn = '2026-12-01';
    failsWith(early, 'lookAgainOn is not after standingReadOn');
  });
  it('a ruling with no day', () => {
    const s = copy();
    delete s.find((x) => x.id === 'kitsunekko-mirror')!.ruledOn;
    failsWith(s, 'ruledBy and ruledOn go together');
  });
  it('a host no prose surveyed, written with no citation count', () => {
    const s = copy();
    delete s.find((x) => x.id === 'kanzenshuu')!.cited;
    failsWith(s, "'not surveyed' holds only what the verdicts show");
  });
});

describe('siteOf on addresses the verdicts cite', () => {
  // each address is copied from the verdict file named beside it
  const cases: [string, string, string, boolean][] = [
    ['batch14/out/naruto-shippuden.json', "https://naruto.fandom.com/wiki/The_Eight-Tails_vs._Sasuke (infobox 'chapters' field, fetched via api.php)", 'fandom', false],
    ['batch20/out/reborn-slivers.json', 'https://web.archive.org/web/20100706104948/http://www.tv-tokyo.co.jp:80/contents/reborn/episodes/episodes8/', 'tv-tokyo', true],
    ['batch26/out/kingdom.json', 'https://web.archive.org/web/20261208234607/https://kingdom.fandom.com/wiki/Episode_16', 'kingdom-fandom', true],
    ['batch18/out/ajin-demi-human.json', 'https://web.archive.org/web/20200217013515/http://www.allyouranime.net/ajin-animemanga-comparison-season-2-episode-1/', 'allyouranime', true],
    ['batch17/out/x.json', 'https://api.mangadex.org/manga/19121da9-452e-4f98-8eb4-4ef63cf7186f/aggregate', 'mangadex', false],
    ['batch26/out/kingdom.json', 'https://weebcentral.com/chapters/01J76XYTQFVDXNQESJ8TDECPBD', 'weeb-central', false],
    ['batch17/out2/eyeshield-21-contested.json', 'https://www.b-ch.com/titles/8777/039', 'bandai-channel', false],
    ['batch26/out/relife.json', 'https://subf2m.co/subtitles/relife-kanketsu-hen/english/2930735', 'subf2m', false],
    ['batch14/out/silver-spoon.json', 'https://ja.wikipedia.org/wiki/%E9%8A%80%E3%81%AE%E5%8C%99_Silver_Spoon', 'wikipedia', false],
    ['batch14/out/black-butler.json', 'https://graphql.anilist.co (Media ids 166715, 179054, 20670, 21425, 20606)', 'anilist', false],
    ['batch14/out/dragon-ball-z-kai.json', 'https://www.kanzenshuu.com/episode/kai/eps-001/', 'kanzenshuu', false],
    ['batch22/out/fullmetal-alchemist-w3.json', "https://kitsunekko.net/subtitles/japanese/Fullmetal%20Alchemist/Fullmetal%20Alchemist%20(01-51).zip (file 'Fullmetal Alchemist.S01E13.JA.srt')", 'subtitle-sites-closed', false],
    ['batch18/out/sword-art-online.json', 'https://www.crunchyroll.com/anime-news/2017/08/04-1/sword-art-online-the-movie-ordinal-scale-dvdblu-ray-comes-with-sequel-novel', 'crunchyroll', false],
    ['batch17/out/emma-a-victorian-romance.json', 'https://spqr.hatenablog.com/entry/20070708/p1', 'japanese-recap-blogs', false],
  ];
  for (const [file, url, id, archived] of cases) {
    it(`${id}${archived ? ', archived' : ''} (${file})`, () => {
      expect(readFileSync(join(ROOT, 'scripts/ingest/research', file), 'utf8')).toContain(JSON.stringify(url).slice(1, -1).replace(/\\'/g, "'"));
      const m = siteOf(url);
      expect(m?.site.id).toBe(id);
      expect(m?.archived).toBe(archived);
    });
  }

  it('a path of a shared host wins over the host: the kitsunekko mirror on GitHub (SUB-SURVEY-2.md:110-114)', () => {
    expect(siteOf('https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror/main/subtitles/anime_tv/x/.kitsuinfo.json')?.site.id).toBe('kitsunekko-mirror');
    expect(siteOf('https://api.github.com/repos/Ajatt-Tools/kitsunekko-mirror/git/trees/abc')?.site.id).toBe('kitsunekko-mirror');
    expect(siteOf('https://api.github.com/repos/someone/else')?.site.id).toBe('github');
    expect(siteOf('https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror-two/x')?.site.id).toBe('github');
  });
  it('the exact host before the longest suffix, and a bare host', () => {
    expect(siteOf('kingdom.fandom.com')?.by).toBe('host');
    expect(siteOf('onepiece.fandom.com')?.by).toBe('suffix');
    expect(kindOf('https://en.wikipedia.org/wiki/List_of_Naruto_episodes')).toBe('wikipedia');
  });
  it('free text, an unknown host, and an archive of an unknown host are null; the archive itself is its own record', () => {
    expect(siteOf("MangaDex ch 109 'Sting' — 20 page images read")).toBeNull();
    expect(siteOf('https://example.org/page')).toBeNull();
    expect(siteOf('https://web.archive.org/web/2020/https://example.org/page')).toBeNull();
    expect(siteOf('https://web.archive.org/cdx/search/cdx?url=x')?.site.id).toBe('wayback-machine');
  });
});

describe('closed doors and the shared tool', () => {
  it('a day plus 90 by the calendar, across a month and a year', () => {
    expect(addDays('2026-12-17', 90)).toBe('2027-03-17');
    expect(addDays('2026-08-22', 90)).toBe('2026-11-20');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
  it('a closed door looks again 90 days after its reading; an open site never', () => {
    expect(lookAgainOn(byId('tv-tokyo'))).toBe('2027-03-14');
    expect(lookAgainOn(byId('opwiki'))).toBeNull();
    expect(lookAgainOn({ ...byId('tv-tokyo'), lookAgainOn: '2027-01-02' })).toBe('2027-01-02');
    const days = closedDoors().map((d) => d.lookAgainOn);
    expect(days).toEqual([...days].sort());
  });
  it("the tool's hosts are the records read through it only, and tool-hosts.json says the same", () => {
    expect(toolHosts()).toEqual(['hot.planeptune.us', 'official.lowee.us', 's1.bzcdn.net', 's2.bzcdn.net', 'scans.lastation.us', 'weebcentral.com', 'www.twbzmg.com']);
    const file = JSON.parse(readFileSync(resolve(ROOT, 'scripts/ingest/lib/read-from/tool-hosts.json'), 'utf8'));
    expect(file.hosts).toEqual(toolHosts());
  });
});

// docs/restructure/2026-12-17-rm96/verdict_sources.py's reading: every JSON under research/<batch>/out*/, each
// `sources[]` and `citations[]` entry, a string or an object's `url`; a `sources` value is not walked further
function sourceEntries(o: unknown, out: string[]): string[] {
  if (Array.isArray(o)) for (const x of o) sourceEntries(x, out);
  else if (o && typeof o === 'object') {
    for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
      if ((k === 'sources' || k === 'citations') && Array.isArray(v)) {
        for (const s of v) {
          if (typeof s === 'string') out.push(s);
          else if (s && typeof s === 'object' && typeof (s as { url?: unknown }).url === 'string') out.push((s as { url: string }).url);
        }
      } else if (k !== 'sources') sourceEntries(v, out);
    }
  }
  return out;
}
function verdictFiles(): string[] {
  const res = join(ROOT, 'scripts/ingest/research');
  const files: string[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      if (f.startsWith('.')) continue;
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.json')) files.push(p);
    }
  };
  for (const batch of readdirSync(res)) {
    const b = join(res, batch);
    if (batch.startsWith('.') || !statSync(b).isDirectory()) continue;
    for (const out of readdirSync(b)) if (out.startsWith('out') && statSync(join(b, out)).isDirectory()) walk(join(b, out));
  }
  return files;
}

describe("coverage: the verdicts' source entries the register resolves today", () => {
  // Held as numbers: a new record moves RESOLVED, and this case is updated with it. The rest are the next records to
  // write; the session's report lists them by host and count.
  const ENTRIES = 25203;
  const RESOLVED = 22664;
  it(`${RESOLVED} of ${ENTRIES} entries resolve to a record`, () => {
    const entries = verdictFiles().flatMap((f) => sourceEntries(JSON.parse(readFileSync(f, 'utf8')), []));
    const resolved = entries.filter((u) => siteOf(u)).length;
    const archived = entries.filter((u) => siteOf(u)?.archived).length;
    console.log(`[read-from coverage] ${resolved} of ${entries.length} source entries resolve to a record (${((100 * resolved) / entries.length).toFixed(1)} %), ${archived} of them through an archive's copy`);
    expect(entries).toHaveLength(ENTRIES);
    expect(resolved).toBe(RESOLVED);
  });
});
