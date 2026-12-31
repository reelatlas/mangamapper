// The Read-from register (RM96): its own check, siteOf on real addresses the verdicts cite and on the forms an address
// takes, the look-again days, the shared tool's host list, and how many of the verdicts' source entries the records
// resolve today. No case reads a clock: every day is a record's own or the case's.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EPISODE_CHAPTER_SOURCE_KINDS } from '../episode-chapters';
import { READ_FROM_KINDS, SITES, STANDINGS, STANDING_MEANS, addDays, checkSites, closedDoors, dueToLookAgain, isClosed, kindOf, lookAgainOn, siteOf, toolHosts } from './index';
import type { ReadFromSite } from './index';
import { NO_HOST, coverageOf, hostOfEntry, sourceEntries } from './coverage';
import { AS_OF, renderReadFromDoc } from '../../../restructure/read-from-doc';
import { verdictCoverage } from '../../../restructure/verdict-sources';
import { readFromFileChecks } from '../../../restructure/read-from-census';

// vitest runs from the repo root (vite.config.ts)
const ROOT = process.cwd();
const read = (p: string) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : null);
const byId = (id: string) => SITES.find((s) => s.id === id)!;
const copy = (): ReadFromSite[] => structuredClone(SITES);
/** the register as the back-fill of 2026-12-17 left it: the five doors due on their day, before their look-again of
 * 2026-12-19 wrote a newer reading. The cases of the due list are held to this copy, never to the live records, so a
 * look-again moves no case (the tidy of 2026-12-19) */
const AS_OF_1217: Record<string, Pick<ReadFromSite, 'standing' | 'standingReadOn'>> = {
  'dropped-2026-08': { standing: 'dropped', standingReadOn: '2026-08-22' },
  'dai-morisan3rd': { standing: 'could not reach', standingReadOn: '2026-09-03' },
  'kodansha-comics': { standing: 'could not reach', standingReadOn: '2026-09-05' },
  'x-com': { standing: 'could not reach', standingReadOn: '2026-09-05' },
  wikimoon: { standing: 'refused', standingReadOn: '2026-09-07' },
};
const asOf1217 = (): ReadFromSite[] => copy().map((s) => (AS_OF_1217[s.id] ? { ...s, ...AS_OF_1217[s.id], lookAgainOn: undefined } : s));
const idOf = (u: string) => siteOf(u)?.site.id ?? null;
/** the shared tool's hosts: my call 87 opened no host to it (a reader still passes the fan-scan test first) */
const TOOL_HOSTS = ['animefillerguide.com', 'hot.planeptune.us', 'official.lowee.us', 's1.bzcdn.net', 's2.bzcdn.net', 'scans.lastation.us', 'weebcentral.com', 'www.animefillerguide.com', 'www.twbzmg.com'];

describe('the register passes its own check', () => {
  it('every record, every home a mark found once in its file', () => {
    expect(checkSites(SITES, { read })).toEqual([]);
  });

  it("thirteen kinds, each once, the first eight the stored column's own words", () => {
    expect(READ_FROM_KINDS).toHaveLength(13);
    expect(new Set(READ_FROM_KINDS).size).toBe(13);
    for (const k of EPISODE_CHAPTER_SOURCE_KINDS) expect(READ_FROM_KINDS).toContain(k);
    for (const k of ['licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills']) expect(READ_FROM_KINDS).toContain(k);
  });
});

describe('a broken copy of the register fails the check', () => {
  const failsWith = (sites: ReadFromSite[], words: string) => {
    const errors = checkSites(sites, { read });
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
    const broken = s as unknown as ReadFromSite[];
    failsWith(broken, "kind 'a_blog'");
    failsWith(broken, "standing 'readable'");
    failsWith(broken, "tells 'rumors'");
    failsWith(broken, "confidenceCap 'low'");
    failsWith(broken, "language 'klingon'");
    failsWith(broken, "joinKey 'tmdb_id'");
  });
  it('a standing word no record uses', () => {
    const s = copy().filter((x) => x.standing !== 'lending only');
    failsWith(s, "standing 'lending only' is used by no record");
  });
  it('a home that is not on disk', () => {
    const s = copy();
    s[0].homes = [{ path: 'docs/no-such-file.md', mark: 'a run of words that is nowhere' }];
    failsWith(s, "home 'docs/no-such-file.md' does not exist");
  });
  it('a mark that is not in its file, one found twice, one too short and one too long', () => {
    const gone = copy();
    gone.find((x) => x.id === 'reddit')!.homes[0].mark = 'words this file never held';
    failsWith(gone, 'is found 0 times, not once');
    const twice = copy();
    twice.find((x) => x.id === 'reddit')!.homes[0] = { path: 'docs/architecture.md', mark: 'robots.txt' };
    failsWith(twice, 'not once');
    const short = copy();
    short.find((x) => x.id === 'reddit')!.homes[0].mark = 'Reddit';
    failsWith(short, 'is not one line of 10 to 60 characters');
    const long = copy();
    long.find((x) => x.id === 'reddit')!.homes[0].mark = 'x'.repeat(61);
    failsWith(long, 'is not one line of 10 to 60 characters');
  });
  it('a day that is not a day', () => {
    const s = copy();
    s[0].standingReadOn = '2026-02-30';
    failsWith(s, 'is not a day');
  });
  it('a look-again day on an open site, on my viewing, or before its reading', () => {
    const open = copy();
    open.find((x) => x.id === 'opwiki')!.lookAgainOn = '2027-01-01';
    failsWith(open, 'lookAgainOn on a site that is no closed door');
    const viewing = copy();
    viewing.find((x) => x.id === 'my-viewing')!.lookAgainOn = '2027-01-01';
    failsWith(viewing, 'lookAgainOn on a site that is no closed door');
    const early = copy();
    early.find((x) => x.id === 'reddit')!.lookAgainOn = '2026-12-01';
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

describe('no record reads more open than the files', () => {
  it("a Fandom wiki is read through api.php first, then an archive's copy, labeled, since its live pages answer a challenge (my call 83)", () => {
    expect(byId('fandom').standing).toBe('an API or a dump');
    expect(byId('fandom').how).toMatch(/^first `<wiki>\.fandom\.com\/api\.php`/);
    expect(byId('kingdom-fandom').standing).toBe('a challenge');
    expect(byId('kingdom-fandom').notes).toContain('was not tried on this wiki');
    for (const id of ['fandom', 'kingdom-fandom']) {
      expect(byId(id).how, id).toMatch(/api\.php first|^first .*api\.php/);
      expect(byId(id).how, id).toContain('labeled an archive');
      expect(byId(id).how, id).toMatch(/answers a challenge/); // call 83's condition sits in `how` itself, not only in the notes (the blind read of 2026-12-17)
      expect(byId(id).how, id).toContain('live pages');
      expect(byId(id).notes, id).toContain('My call 83 (2026-12-17, evening)');
      expect(byId(id).notes, id).not.toMatch(/until I rule/i);
      expect(byId(id).homes.some((h) => h.mark.startsWith('83. **')), id).toBe(true);
    }
    expect(byId('wayback-machine').how).not.toMatch(/until I rule/i);
    expect(byId('wayback-machine').how).toContain('weighed, never a stop alone (my ruling of 2026-12-31)');
    expect(byId('wayback-machine').homes.some((h) => h.mark.startsWith('83. **'))).toBe(true);
  });
  it("my calls 84 and 87: MAL's API is read by a script of ours, its pages stay closed by its agreement, and the filler guide opens to an agent through the shared tool", () => {
    expect(byId('myanimelist-api').standing).toBe('an API or a dump');
    expect(byId('myanimelist-api').how).toContain('which no agent reads');
    expect(byId('myanimelist-api').how).toContain("never an agent's fetch");
    expect([byId('myanimelist-api').ruledBy, byId('myanimelist-api').ruledOn]).toEqual(['call 84', '2026-12-17']);
    for (const id of ['myanimelist-api', 'anime-filler-guide']) {
      expect(byId(id).homes.some((h) => h.mark.startsWith('84. **')), id).toBe(true);
      expect(byId(id).notes, id).not.toMatch(/until I rule|put to me/i);
    }
    // call 87: a file that names only training crawlers closes nothing to a research agent
    for (const id of ['myanimelist', 'anime-filler-guide']) {
      expect(byId(id).homes.some((h) => h.mark.startsWith('87. **')), id).toBe(true);
      expect([byId(id).ruledBy, byId(id).ruledOn], id).toEqual(['call 87', '2026-12-17']);
    }
    expect(byId('anime-filler-guide').standing).toBe('read through the shared tool only');
    expect(byId('anime-filler-guide').how).toMatch(/never a walk of the site/);
    expect(toolHosts()).toContain('www.animefillerguide.com');
    // MAL's pages: closed by its agreement, never by the robots file, and no archive's copy either
    expect(byId('myanimelist').standing).toBe('an API or a dump');
    expect(byId('myanimelist').how).toMatch(/^its pages are not read, live or archived/);
  });
  it('no standing waits on a ruling of mine: the word left the list with its last record', () => {
    expect((STANDINGS as string[]).includes('held for my ruling')).toBe(false);
  });
  it("MangaKatana's image host could not be reached on 2026-12-17; the site is its listing", () => {
    expect([byId('mangakatana-images').standing, lookAgainOn(byId('mangakatana-images'))]).toEqual(['could not reach', '2027-03-17']);
    expect(byId('mangakatana').standing).toBe('a chapter listing only');
    expect(idOf('https://i1.mangakatana.com/token/x/0.jpg')).toBe('mangakatana-images');
  });
  it('the doors batch 26 met are records, each closed or barred by its robots file, but for the ones my call 87 opened, which no one has read yet', () => {
    // their files name only training crawlers (ROBOTS.md, read 2026-12-17): not judged, never read
    for (const h of ['anime.astronerdboy.com', 'anime.eiga.com', 'comicvine.gamespot.com', 'randomc.net', 'www.kodansha.co.jp', 'www.tvmaze.com']) {
      const s = siteOf(h)?.site;
      expect([s?.standing, s?.ruledBy], h).toEqual(['not judged', 'call 87']);
    }
    const met = ['tvtropes.org', 'baike.baidu.com', 'j-books.shueisha.co.jp', 'oshirukomoe.jugem.jp', 'tankobonbon.com', 'www.cbr.com', 'www.imdb.com', 'www.themoviedb.org', 'kitsu.app', 'namu.wiki', 'natalie.mu', 'www.animeclick.it', 'www.at-s.com', 'www.comics.org', 'www.mycomicshop.com', 'aiptcomics.com', 'books.shueisha.co.jp', 'www.s-manga.net', 'sevenseasentertainment.com', 'www.fandompost.com', 'www9.nhk.or.jp', 'honto.jp', 'www.cmoa.jp', 'www.shueisha.co.jp'];
    for (const h of met) {
      const s = siteOf(h)?.site;
      expect(s, h).toBeTruthy();
      expect(isClosed(s!.standing) || s!.standing === 'barred by its robots file', h).toBe(true); // a robots file alone closes nothing (2026-12-31)
    }
    expect(idOf('https://www.animenewsnetwork.com/bbs/phpBB2/viewtopic.php?p=5294845')).toBe('anime-news-network-forum');
    expect(idOf('https://www.animenewsnetwork.com/news/2026-07-31/x')).toBe('anime-news-network');
    // their batch-26 entries repeat word for word, so their homes are other marks: records of their own since 2026-12-17
    expect([idOf('subculview.com'), idOf('www.sportskeeda.com'), idOf('sportskeeda.com')]).toEqual(['subculview', 'sportskeeda', 'sportskeeda']);
    expect(lookAgainOn(byId('subculview'))).not.toBeNull();
    expect(byId('sportskeeda').standing).toBe('barred by its robots file');
  });
  it('a robots file alone is no closed door: weighed, with a file that names `Claude-User` put to me first (my ruling of 2026-12-31)', () => {
    expect(isClosed('barred by its robots file')).toBe(false);
    expect(STANDING_MEANS['barred by its robots file']).toMatch(/weighed and never a stop alone/);
    expect(STANDING_MEANS['barred by its robots file']).toMatch(/names `Claude-User` is put to me first/);
    const barred = SITES.filter((x) => x.standing === 'barred by its robots file');
    expect(barred).toHaveLength(20);
    for (const s of barred) {
      expect(lookAgainOn(s), s.id).toBeNull();
      expect(s.how, s.id).toMatch(/^not read( live)? yet/);
    }
  });
  it("MyAnimeList's pages are closed by its agreement and its API is a record of its own; an archived MAL page is the pages' record", () => {
    expect(byId('myanimelist').standing).toBe('an API or a dump');
    expect(idOf('https://api.myanimelist.net/v2/forum/topic/1')).toBe('myanimelist-api');
    const m = siteOf('https://web.archive.org/web/2020/https://myanimelist.net/forum/?topicid=135325');
    expect([m?.site.id, m?.archived]).toEqual(['myanimelist', true]);
  });
  it("GitHub's pages stand as barred; its channels for programs are open", () => {
    expect([byId('github-pages').standing, byId('github-api').standing]).toEqual(['barred by its robots file', 'an API or a dump']);
    expect(byId('github-api').ruledBy).toBe('call 73');
    expect(byId('github-api').notes).not.toMatch(/put to me/i);
    expect(idOf('https://github.com/Ajatt-Tools/kitsunekko-mirror/tree/main/subtitles')).toBe('github-pages');
    expect(idOf('https://github.com/AniraTeam/AniFiller')).toBe('github-pages');
    expect(idOf('https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror/main/x.srt')).toBe('kitsunekko-mirror');
  });
  it('a recap blog platform is no record: only hosts a file records as read', () => {
    expect(SITES.flatMap((s) => s.hostSuffixes ?? [])).toEqual(['.wikipedia.org', '.fandom.com']);
    expect(idOf('https://video.fc2.com/content/1')).toBeNull();
    expect(idOf('https://perry-r.hatenablog.com/entry/1')).toBe('jp-recaps-read');
  });
  it('the broadcast record is not open to a script until its condition is met', () => {
    expect(byId('syoboi-calendar').standing).toBe('ruled, not yet run');
    expect(lookAgainOn(byId('syoboi-calendar'))).not.toBeNull();
  });
  it('each streaming record carries the reason the survey gave its hosts', () => {
    const survey = read('scripts/ingest/research/batch26/SUB-SURVEY-1.md')!;
    const reason: Record<string, string> = {
      'streaming-barred': 'barred', 'streaming-behind-player': 'track behind the player', 'streaming-challenge': 'challenge',
      'streaming-not-carried': 'not carried', 'streaming-unreached': 'could not reach', 'streaming-hard-subbed': 'hard-subbed',
    };
    let hosts = 0;
    for (const line of survey.split('\n').filter((l) => /^\| \d+ \|/.test(l))) {
      const c = line.split('|').map((x) => x.trim());
      const host = c[3].replace(/ /g, '');
      const id = idOf(host);
      hosts++;
      if (host === 'www.crunchyroll.com') expect(id).toBe('crunchyroll');
      else if (host === 'mkissa.to') expect(id).toBe('readers-script-walls'); // a reader site, its file read again under my call 87
      else expect(c[11].startsWith(reason[id!]), `${host}: ${c[11]} in ${id}`).toBe(true);
    }
    expect(hosts).toBe(109);
  });
});

// ROBOTS.md's last table: every host of the records that stood at "barred by its robots file", read again 2026-12-17
// after my call 87. Parsed from the file, never retyped: record | host | what its file says
describe("my call 87: each record level with ROBOTS.md's reading of its host's robots file", () => {
  const ROBOTS_MD = 'docs/restructure/2026-12-17-rm96/ROBOTS.md';
  const rows = (() => {
    const text = read(ROBOTS_MD)!;
    const table = text.slice(text.indexOf('## The closed records, read again after call 87'));
    return table
      .split('\n')
      .filter((l) => /^\| [a-z0-9-]+ \| [a-z0-9.-]+ \| /.test(l))
      .map((l) => {
        const [record, host, says] = l.split('|').slice(1, 4).map((c) => c.trim());
        return { record, host, says };
      })
      .filter((r) => r.record !== 'record'); // the table's own header
  })();
  const opened = (says: string) => says.startsWith('training crawlers only') || says.startsWith('names no Anthropic agent');

  it('the table holds 69 hosts, each once, and every one resolves to the record its first column names', () => {
    expect(rows).toHaveLength(69);
    expect(new Set(rows.map((r) => r.host)).size).toBe(69);
    for (const r of rows) {
      const m = siteOf(r.host);
      expect(m?.by, r.host).toBe('host');
      expect(m?.site.id, r.host).toBe(r.record);
    }
  });
  it('a host whose file is a stop, or that gave no file, sits in a closed record or one that says its robots file bars it', () => {
    const closed = rows.filter((r) => r.says.startsWith('stop') || r.says.startsWith('no file read'));
    expect(closed.length).toBe(27);
    for (const r of closed) {
      const { standing } = siteOf(r.host)!.site;
      expect(isClosed(standing) || standing === 'barred by its robots file', `${r.host}: ${r.says}`).toBe(true);
    }
  });
  // the hosts whose file names no Anthropic agent we use, kept closed because the same file bars every agent from the
  // path that would be read: the claim pinned is the path, word for word as the record's `how` gives it
  const BARRED_PATH: Record<string, string> = {
    'atsu.moe': '`/read/`', 'toonkotsu.com': '`/read/`', 'reimanga.net': '`/manga/*/`', 'comic.pixiv.net': '`/images/page/`',
    'www.bing.com': '`/search`', 'duckduckgo.com': '`/html`', 'www.opensubtitles.org': '`/*/download/`', 'subdl.com': '`/*.zip$`',
    'animetosho.org': '`/storage`', 'kitsu.app': '`/api/`',
  };
  it('a host whose file names only training crawlers, or no Anthropic agent, is barred by it only where the same file bars every agent from the path that would be read', () => {
    const open = rows.filter((r) => opened(r.says));
    expect(open.length).toBe(42);
    const barred = open.filter((r) => siteOf(r.host)!.site.standing === 'barred by its robots file').map((r) => r.host);
    expect(barred.sort()).toEqual(Object.keys(BARRED_PATH).sort());
    for (const h of barred) {
      const how = siteOf(h)!.site.how;
      expect(how, h).toContain(h);
      expect(how, h).toContain(BARRED_PATH[h]);
      expect(how, h).toMatch(/every agent/);
    }
  });
  // what each opened record says has been read of its pages, word for word: the claim pinned, a record at a time
  const READ_SO_FAR: Record<string, string> = {
    'readers-robots-closes-nothing': "asuracomic.net's pages have not been read by a plain client. The others' were read by a plain client on 2026-12-14",
    'japanese-reviews-robots-closes-nothing': 'Its pages have not been read by a plain client',
    'tumblr-transcripts': 'Its pages have not been read by a plain client',
    'tv-tokyo': 'Its pages were read by agents, live and from archived copies, in batches 20 to 25, before its robots file was read on 2026-12-14',
    astronerdboy: 'Its pages have not been read by a plain client',
    'eiga-com': 'Its pages have not been read by a plain client',
    'comic-vine': 'Its pages have not been read by a plain client',
    'random-curiosity': 'Its pages have not been read by a plain client',
    kodansha: 'Its pages have not been read by a plain client',
    tvmaze: 'Its pages have not been read by a plain client',
  };
  // what each host of readers-robots-closes-nothing met, in the record's notes: one claim a host
  const READER_MET: Record<string, string> = {
    'mangastash.org': 'mangastash.org lists four of seven in plain pages, its images a 43-byte GIF',
    'comico.moe': 'comico.moe a server-rendered search, a reader page with no images',
    'nihonkuni.com': 'nihonkuni.com One Piece 999 to 1201, images load',
    'rawfree.me': 'rawfree.me redirects to rawfree.guru, a host whose robots file is read first and alone',
    'xcomic.me': 'xcomic.me partial lists, the full list not in the source',
    'demonicscans.org': 'which says "not located", not "absent"',
    'hachirumi.com': 'hachirumi.com holds none of the seven test series',
    'asuracomic.net': 'asuracomic.net: "not fetched: robots"',
    'tcbonepiecechapters.com': 'TCB (SCAN-SURVEY.md, 2026-12-16): its pages answered',
  };
  it('each host of the opened reader record has its own reading in the notes, and MangaBuddy, which answered a 502, is a door that could not be reached', () => {
    const r = byId('readers-robots-closes-nothing');
    expect([...r.hosts].sort()).toEqual(Object.keys(READER_MET).sort());
    for (const [h, words] of Object.entries(READER_MET)) expect(r.notes, h).toContain(words);
    expect(r.notes).not.toMatch(/demonicscans\.org and hachirumi\.com hold none/);
    const mb = byId('readers-server-error');
    expect([idOf('mangabuddy.com'), idOf('todaymanga.com'), mb.standing, lookAgainOn(mb)]).toEqual(['readers-server-error', 'readers-server-error', 'could not reach', '2027-03-14']);
    expect(mb.how).toContain('a 502 of 16 bytes');
    expect(mb.homes.some((h) => h.mark === '`https://mangabuddy.com/` returned 502')).toBe(true);
  });
  it('a record my call 87 opened says what a plain client has read of its pages, and keeps the pause for a challenge, a sign-in or a script', () => {
    const records = new Set(rows.filter((r) => opened(r.says)).map((r) => siteOf(r.host)!.site));
    let visited = 0;
    for (const s of records) {
      if (['anime-filler-guide', 'myanimelist'].includes(s.id) || isClosed(s.standing) || s.standing === 'barred by its robots file') continue;
      visited++;
      expect(s.standing, s.id).toBe('not judged');
      expect(s.how, s.id).toContain(READ_SO_FAR[s.id]);
      expect(s.how, s.id).toMatch(/a challenge, a sign-in or a script/);
      if (s.kind === 'scan_reader') expect(s.how, s.id).toContain('fan-scan rules, and added to the shared tool');
    }
    // readers-robots-closes-nothing, japanese-reviews-robots-closes-nothing, tumblr-transcripts, tv-tokyo, and six doors
    expect(visited).toBe(10);
  });
  it('no host the reader survey refused (readers.json) is left not judged, and its walls stand in the record', () => {
    const survey = JSON.parse(read('docs/restructure/2026-12-14-rm73-sources/readers/readers.json')!) as { site: string; refusal: unknown }[];
    const refused = survey.filter((x) => x.refusal).map((x) => x.site);
    expect(refused.length).toBeGreaterThan(10);
    for (const h of refused) {
      const s = siteOf(h)?.site;
      expect(s, `${h}: refused in the survey, and no record holds it`).toBeTruthy();
      expect(s!.standing, h).not.toBe('not judged');
    }
    expect([byId('readers-refused').standing, idOf('toonz.to'), idOf('mangak.io'), idOf('mangakawaii.fr')]).toEqual(['refused', 'readers-refused', 'readers-refused', 'readers-refused']);
    expect(byId('readers-refused').how).toContain('its terms forbid scraping');
    expect([idOf('onisaga.com'), byId('readers-challenge').standing]).toEqual(['readers-challenge', 'a challenge']);
    expect([idOf('weloma.art'), byId('readers-nothing-of-ours').standing]).toEqual(['readers-nothing-of-ours', 'not carried']);
    // the walls the survey met past the door, the cautious reading: a script shell, a list behind a page-issued nonce
    expect([idOf('mkissa.to'), idOf('mangataro.org'), byId('readers-script-walls').standing]).toEqual(['readers-script-walls', 'readers-script-walls', 'behind a script']);
    expect(byId('readers-script-walls').how).toMatch(/mkissa\.to's .*shell/);
    expect(byId('readers-script-walls').how).toMatch(/mangataro\.org's .*nonce the page issues/);
    expect(byId('readers-script-walls').how).not.toContain('signed token');
    expect(idOf('rawfree.me')).toBe('readers-robots-closes-nothing');
    expect(byId('readers-robots-closes-nothing').notes).toContain('rawfree.guru, a host whose robots file is read first and alone');
    expect(byId('tumblr-transcripts').notes).toContain('`YouBot`');
  });
  it("tvtropes.org is a stop: its `Claude*` sits with the assistants' agents and covers `Claude-User`", () => {
    const s = byId('tv-tropes');
    expect(s.standing).toBe('barred by its robots file');
    expect(s.how).toContain('`Claude*`');
    expect(s.how).toContain('`Claude-User`');
    expect(s.how).toContain('the whole site');
    expect(rows.find((r) => r.host === 'tvtropes.org')!.says).toMatch(/^stop: names `Claude\*`/);
  });
  it("eiga.com's record says which of its paths its file bars to every agent", () => {
    expect(byId('eiga-com').how).toContain('`/movie/*/news/`');
    expect(byId('eiga-com').notes).toContain('a program\'s own page (`/movie/<id>/`) and the news list are not barred');
  });
  it('each record the table names carries my call 87, its day and a mark into the table', () => {
    for (const id of new Set(rows.map((r) => r.record))) {
      const s = byId(id);
      expect([s.ruledBy, s.ruledOn], id).toEqual(['call 87', '2026-12-17']);
      expect(s.homes.some((h) => h.mark.startsWith('87. **')), id).toBe(true);
      if (id !== 'myanimelist') expect(s.homes.some((h) => h.path === ROBOTS_MD), id).toBe(true); // MAL's record was level before this table, its home the verdicts' own words
    }
  });
  it('the special cases: CBR and IMDb stop, Yahoo and GitHub stop on their paths, TV Tokyo opens and I may still paste a page', () => {
    expect(byId('cbr').how).toMatch(/its own words bar/);
    expect(byId('imdb').how).toMatch(/bars every agent/);
    expect(byId('japanese-search-and-review').how).toContain('`/search?`');
    expect(byId('github-pages').how).toContain('`/*/tree/`');
    expect(byId('github-pages').how).toContain('github-api');
    expect(byId('tv-tokyo').standing).toBe('not judged');
    expect(byId('tv-tokyo').how).toContain('I may still read a page and paste it');
    expect(byId('readers-barred').hosts).toEqual(expect.arrayContaining(['bookwalker.jp', 'global.bookwalker.jp']));
    expect(byId('readers-barred').standing).toBe('barred by its robots file');
  });
  it("the shared tool's hosts did not move, and the standing's meaning is the three kinds of bar alone", () => {
    expect(toolHosts()).toEqual(TOOL_HOSTS);
    expect(STANDING_MEANS['barred by its robots file']).not.toMatch(/brought level|read before that call/);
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
    ['batch17/out/emma-a-victorian-romance.json', 'https://spqr.hatenablog.com/entry/20070708/p1', 'jp-recaps-cited-earlier', false],
    ['batch26/out/reborn.json', 'https://zh.moegirl.org.cn/%E5%AE%B6%E5%BA%AD%E6%95%99%E5%B8%88HITMAN_REBORN!', 'moegirl', false],
    ['batch26/out/project-arms.json', 'https://www.thetvdb.com/series/project-arms/episodes/84523', 'thetvdb', false],
  ];
  for (const [file, url, id, archived] of cases) {
    it(`${id}${archived ? ', archived' : ''} (${file})`, () => {
      expect(read(join('scripts/ingest/research', file))).toContain(JSON.stringify(url).slice(1, -1));
      const m = siteOf(url);
      expect(m?.site.id).toBe(id);
      expect(m?.archived).toBe(archived);
    });
  }
  // the back-fill's hosts with no record (2026-12-17): each address copied from the verdict file named beside it
  const backfill: [string, string, string, boolean][] = [
    ['batch24/out/ace-of-the-diamond-act-ii-w1.json', 'https://mangakansou.xyz/archives/15690', 'mangakansou', false],
    ['batch20/out/kingdom-w11a.json', 'https://kingdom-anime.com/story/detail.php?id=1001036&season=4', 'kingdom-anime', false],
    ['batch17/out/angel-heart.json', 'https://web.archive.org/web/20061216145742/http://www.ytv.co.jp/angelheart/story/story01.html', 'ytv', true],
    ['batch15/out/bleach-thousand-year-blood-war.json', 'https://sportskeeda.com/anime/bleach-tybw-part-3-episode-6-anime-vs-manga-comparison', 'sportskeeda', false],
    ['batch22/out/beelzebub-w3.json', 'https://plaza.rakuten.co.jp/dokusyojump/diary/201112250000/', 'dokusyo-jump', false],
    ['batch24/out/re-zero-starting-life-in-another-world-w2a.json', 'https://static.wikia.nocookie.net/rezero/images/0/0c/Re_Zero_Light_Novel_1_ToC.png/revision/latest', 'fandom', false],
    ['batch20/out/uq-holder.json', 'https://kc.kodansha.co.jp/product?isbn=9784065101797', 'kodansha-comics', false],
    ['batch23/out/sailor-moon-w1.json', 'https://web.archive.org/web/2019id_/http://wikimoon.org/index.php/Act_18_Shinryaku_SAILORVENUS', 'wikimoon', true],
  ];
  for (const [file, url, id, archived] of backfill) {
    it(`${id}${archived ? ', archived' : ''} (${file}, a host the back-fill met with no record)`, () => {
      expect(read(join('scripts/ingest/research', file))).toContain(JSON.stringify(url).slice(1, -1));
      const m = siteOf(url);
      expect(m?.site.id).toBe(id);
      expect(m?.archived).toBe(archived);
    });
  }
  it("a host's record is its own: Kodansha's two hosts, a blog's path on a shared platform, TVmaze's API", () => {
    expect(idOf('https://www.kodansha.co.jp/x')).toBe('kodansha');
    expect(idOf('https://plaza.rakuten.co.jp/anotherblog/diary/1/')).toBeNull();
    expect(idOf('https://www.tvmaze.com/shows/1')).toBe('tvmaze');
    expect(idOf('https://api.tvmaze.com/shows/43426/episodes')).toBe('tvmaze-api');
    expect(byId('kodansha').standing).toBe('not judged'); // my call 87: its file names only training crawlers
    expect(byId('kodansha-comics').standing).toBe('could not reach');
  });
  it('a record of a host a verdict read takes the standing and the day that file records, never more open', () => {
    expect([byId('sportskeeda').standing, byId('sportskeeda').standingReadOn]).toEqual(['barred by its robots file', '2026-12-17']); // read again under my call 87: it names Claude-User
    expect([byId('subculview').standing, byId('subculview').standingReadOn]).toEqual(['could not reach', '2026-12-17']);
    expect([byId('wikimoon').standing, byId('wikimoon').standingReadOn]).toEqual(['a challenge', '2026-12-19']); // its look-again: a challenge page now named
    expect([byId('furinkan').standing, byId('furinkan').standingReadOn]).toEqual(['read by a plain script', '2026-12-16']);
    // a reading outside the verdicts counts: a survey's report, a verifier's notes (the blind read of 2026-12-17)
    expect([byId('conanwiki').standing, byId('conanwiki').standingReadOn]).toEqual(['a challenge', '2026-12-14']);
    expect([byId('kodansha-usa').standing, byId('kodansha-usa').standingReadOn]).toEqual(['refused', '2026-12-15']);
    // a host read only through the archive's copies, with no reading of the live site, stays not surveyed
    for (const id of ['nippon-tv', 'xebec', 'web-comic-gamma']) expect(byId(id).standing).toBe('not surveyed');
    // `how` says no more than the file: a lineage that says only "plain fetch" names no robots reading
    for (const id of ['honcierge', 'orange-anime', 'shogakukan']) expect(byId(id).how).not.toMatch(/robots file first/);
  });
  it('the exact host before the longest suffix, and a bare host', () => {
    expect(siteOf('kingdom.fandom.com')?.by).toBe('host');
    expect(siteOf('onepiece.fandom.com')?.by).toBe('suffix');
    expect(kindOf('https://en.wikipedia.org/wiki/List_of_Naruto_episodes')).toBe('wikipedia');
    expect(kindOf('https://www.crunchyroll.com/x')).toBe('licensor');
  });
});

describe('siteOf normalizes an address first', () => {
  // the blind read's cases (rm96-check-2/siteof.ts) that returned null or the wrong record, and their neighbors
  const cases: [string, string | null, boolean][] = [
    ['https://web.archive.org:443/web/2012/http://www.tv-tokyo.co.jp/anime/naruto/', 'tv-tokyo', true],
    ['web.archive.org/web/2012/http://www.tv-tokyo.co.jp/anime/naruto/', 'tv-tokyo', true],
    ['//web.archive.org/web/2012/http://www.tv-tokyo.co.jp/anime/naruto/', 'tv-tokyo', true],
    ['https://web.archive.org./web/2012/http://www.tv-tokyo.co.jp/anime/naruto/', 'tv-tokyo', true],
    ['https://WEB.ARCHIVE.ORG/WEB/2012/HTTP://WWW.TV-TOKYO.CO.JP/ANIME/', 'tv-tokyo', true],
    ['https://web.archive.org/web/http://www.tv-tokyo.co.jp/anime/naruto/', 'tv-tokyo', true],
    ['https://web.archive.org/web/2016/www.allyouranime.net/x', 'allyouranime', true],
    ['https://web.archive.org/web/2020/https://web.archive.org/web/2019/https://myanimelist.net/anime/1', 'myanimelist', true],
    ['https://web.archive.org/cdx/search/cdx?url=kitsunekko.net', 'wayback-machine', false],
    ['myanimelist.net/forum/?topicid=135325', 'myanimelist', false],
    ['myanimelist.net:443/x', 'myanimelist', false],
    ['www.tv-tokyo.co.jp:80/x', 'tv-tokyo', false],
    ['web.archive.org/web/2016/www.tv-tokyo.co.jp:80/x', 'tv-tokyo', true],
    ['mangadex.org.', 'mangadex', false],
    ['https://mangadex.org./title/x', 'mangadex', false],
    ['HTTPS://MangaDex.ORG/Title/x', 'mangadex', false],
    ['https://weebcentral.com:443/series/x', 'weeb-central', false],
    ['www.b-ch.com/titles/123/001?x=1', 'bandai-channel', false],
    ['www.b-ch.com/titles/123/001#top', 'bandai-channel', false],
    ['https://www.kitsunekko.net/', 'subtitle-sites-closed', false],
    ['https://www.jimaku.cc/', 'subtitle-sites-closed', false],
    ['https://animetosho.org/', 'animetosho', false],
    ['https://tv-tokyo.co.jp/', 'tv-tokyo', false],
    ['https://viz.com/shonenjump', 'official-readers-by-hand', false],
    ['https://www.weebcentral.com/', 'weeb-central', false],
    ['https://www.youtube.com/watch?v=1', 'streaming-unreached', false],
    ['https://cdn-ak-img.shonenjumpplus.com/x', 'gigaviewer', false],
    ['https://natomanga.com/', 'readers-challenge', false],
    [' https://subf2m.co/subtitles/kingdom ', 'subf2m', false],
    ['https://mangadex.org@evil.com/x', null, false],
    ['https://kingdom.fandom.com.evil.net/', null, false],
    ['https://evilfandom.com/', null, false],
    ['https://example.com/?u=https://web.archive.org/web/2020/https://www.tv-tokyo.co.jp/', null, false],
    ['https://web.archive.org/web/2020/https://example.org/page', null, false],
    ["MangaDex ch 109 'Sting' — 20 page images read", null, false],
  ];
  for (const [url, id, archived] of cases) {
    it(`${JSON.stringify(url)} → ${id ?? 'null'}${archived ? ', archived' : ''}`, () => {
      const m = siteOf(url);
      expect(m?.site.id ?? null).toBe(id);
      if (id) expect(m?.archived).toBe(archived);
    });
  }
  it("the shared tool's hosts stay exact: no www. folding there", () => {
    expect(toolHosts()).not.toContain('www.weebcentral.com');
  });
});

describe('closed doors, the doc and the shared tool', () => {
  it('a day plus 90 by the calendar, across a month and a year', () => {
    expect(addDays('2026-12-17', 90)).toBe('2027-03-17');
    expect(addDays('2026-08-22', 90)).toBe('2026-11-20');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
  it('a closed door looks again 90 days after its reading; an open site and my viewing never', () => {
    expect(lookAgainOn(byId('reddit'))).toBe('2027-03-14');
    expect(lookAgainOn(byId('tv-tokyo'))).toBeNull(); // not judged since my call 87: no door
    expect(lookAgainOn(byId('opwiki'))).toBeNull();
    expect(lookAgainOn(byId('my-viewing'))).toBeNull();
    expect(lookAgainOn({ ...byId('reddit'), lookAgainOn: '2027-01-02' })).toBe('2027-01-02');
    const days = closedDoors().map((d) => d.lookAgainOn);
    expect(days).toEqual([...days].sort());
  });
  it('a day already past is due, not an error, and the doc lists it first as of the day it is handed', () => {
    // the back-fill's records whose readings are older than 90 days (2026-12-17): could not reach on 2026-09-03 and
    // 2026-09-05, refused on 2026-09-07
    expect(dueToLookAgain('2026-12-17', asOf1217()).map((d) => d.site.id)).toEqual(['dropped-2026-08', 'dai-morisan3rd', 'kodansha-comics', 'x-com', 'wikimoon']);
    expect(dueToLookAgain('2027-03-14').map((d) => d.site.id)).toContain('reddit');
    const doc = renderReadFromDoc('2026-12-17', asOf1217());
    expect(AS_OF.exec(doc)?.[1]).toBe('2026-12-17');
    const due = doc.slice(doc.indexOf('## Due to look again'), doc.indexOf('## What each standing means'));
    expect(due).toContain('`dropped-2026-08`');
    expect(due).not.toContain('`reddit`');
    expect(doc.indexOf('## Due to look again')).toBeLessThan(doc.indexOf('| site | hosts |'));
    expect(renderReadFromDoc('2027-03-14')).toContain('| 2027-03-14 | Reddit `reddit`');
  });
  it("the page says an archive's copy is read only where the site's record and my rulings allow", () => {
    expect(renderReadFromDoc('2026-12-17')).toContain("resolves to the page's own site, labeled archived, one lineage with the live page, and is read only where that site's record and my rulings allow");
  });
  it('every standing word has its meaning on the page', () => {
    const doc = renderReadFromDoc('2026-12-17');
    for (const st of STANDINGS) expect(doc).toContain(`| ${st} |`);
  });
  it("the tool's hosts are the records read through it only, and tool-hosts.json says the same", () => {
    expect(toolHosts()).toEqual(TOOL_HOSTS);
    const file = JSON.parse(readFileSync(resolve(ROOT, 'scripts/ingest/lib/read-from/tool-hosts.json'), 'utf8'));
    expect(file.hosts).toEqual(toolHosts());
  });
});

// docs/restructure/2026-12-17-rm96/verdict_sources.py's reading, one counter for this test and the system census
// (RM96 piece 4): lib/read-from/coverage.ts (pure) over scripts/restructure/verdict-sources.ts (the files)
describe("coverage: the verdicts' source entries the register resolves today", () => {
  // A floor on the share, not a pinned count: a new verdict file moves both numbers, and a session that never touched
  // the register must not fail here for it. The entries left over are the next records to write.
  const FLOOR = 0.85;
  it(`at least ${FLOOR * 100} percent of the entries resolve to a record`, () => {
    const c = verdictCoverage(ROOT);
    console.log(`[read-from coverage] ${c.resolved} of ${c.entries} source entries in ${c.files} verdict files resolve to a record (${((100 * c.resolved) / c.entries).toFixed(1)} %), ${c.archived} of them through an archive's copy`);
    expect(c.files).toBeGreaterThan(0);
    expect(c.entries).toBeGreaterThan(0);
    expect(c.resolved / c.entries).toBeGreaterThanOrEqual(FLOOR);
    expect(c.unresolved.reduce((n, h) => n + h.entries, 0)).toBe(c.entries - c.resolved);
  });
});

describe('coverage: the reading of a verdict and the hosts left over (RM96 piece 4)', () => {
  it('reads sources and citations, a string or an object\'s url, and does not walk inside a sources value', () => {
    const v = { lists: [{ sources: ['https://a.org/x', { url: 'https://b.org/y', lineage: 'z' }, { quote: 'no url' }] }], citations: ['free words'], sources: { nested: { sources: ['https://c.org'] } } };
    expect(sourceEntries(v)).toEqual(['https://a.org/x', 'https://b.org/y', 'free words']);
  });
  it('an entry no record names is counted by its host; an archive\'s copy by its page\'s host; free text as no host', () => {
    expect(hostOfEntry('https://Example.ORG:443/x?y')).toBe('example.org');
    expect(hostOfEntry('https://web.archive.org/web/2020/https://example.org/page')).toBe('example.org (archived)');
    expect(hostOfEntry("MangaDex ch 109 'Sting' — 20 page images read")).toBe(NO_HOST);
    const c = coverageOf(['https://example.org/1', 'https://example.org/2', 'https://web.archive.org/web/2020/https://example.org/3', 'free words', 'https://opwiki.org/wiki/Kapitel_1', 'https://web.archive.org/web/2012/http://www.tv-tokyo.co.jp/anime/']);
    expect([c.entries, c.resolved, c.archived]).toEqual([6, 2, 1]);
    expect(c.unresolved).toEqual([{ host: 'example.org', entries: 2 }, { host: '(no host: free text)', entries: 1 }, { host: 'example.org (archived)', entries: 1 }]);
  });
});

describe('the system census reads the register over the files (RM96 piece 4; R32)', () => {
  const coverage = { ...coverageOf(['https://example.org/a', 'https://example.org/b', 'https://opwiki.org/wiki/x', 'free words']), files: 2 };
  it('three lines: the hosts with no record, the doors due on the day handed in, and the register passing its check', () => {
    const r = readFromFileChecks({ today: '2026-12-17', coverage, read, sites: asOf1217() });
    expect(r.failed).toBe(false);
    expect(r.lines).toEqual([
      '  info read-from coverage: 1 of 4 source entries in 2 verdict files resolve to a record (25.0 %); 2 hosts have none, the first 2 by entries: example.org 2, (no host: free text) 1',
      '  info read-from doors due to look again on 2026-12-17: 5 — dropped-2026-08 (2026-11-20), dai-morisan3rd (2026-12-02), kodansha-comics (2026-12-04), x-com (2026-12-04), wikimoon (2026-12-06)',
      `  ok   read-from register: ${SITES.length} records pass checkSites`,
    ]);
    expect(readFromFileChecks({ today: '2026-11-19', coverage, read, sites: asOf1217() }).lines[1]).toBe('  info read-from doors due to look again on 2026-11-19: 0');
    expect(readFromFileChecks({ today: '2027-03-14', coverage, read }).lines[1]).toContain('reddit (2027-03-14)');
  });
  it('the coverage shows the first 30 hosts only and never fails; a broken register does', () => {
    const many = { ...coverageOf(Array.from({ length: 40 }, (_, i) => `https://h${String(i).padStart(2, '0')}.example.org/`)), files: 1 };
    const line = readFromFileChecks({ today: '2026-12-17', coverage: many, read }).lines[0];
    expect(line).toContain('40 hosts have none, the first 30 by entries:');
    expect(line).toContain('h29.example.org 1');
    expect(line).not.toContain('h30.example.org');
    const broken = copy();
    broken.push({ ...broken[0], hosts: [], hostSuffixes: [], urlPrefixes: [] });
    const r = readFromFileChecks({ today: '2026-12-17', coverage, read, sites: broken });
    expect(r.failed).toBe(true);
    expect(r.lines[2]).toMatch(/^ {2}FAIL read-from register: \d+ error\(s\) in checkSites — .*duplicate id/);
  });
  it('the system census runs it, with the day handed in or the machine\'s own, never a UTC one', () => {
    const src = read('scripts/restructure/system-census.ts')!;
    expect(src).toContain('readFromFileChecks({ today, coverage: verdictCoverage(ROOT), read })');
    expect(src).toContain("fails.push('read-from register')");
    expect(src).not.toMatch(/toISOString\(\)\.slice\(0, 10\)/);
  });
});
