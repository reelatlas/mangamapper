// The doors batch 26's verdicts met and recorded in `could_not_reach` (listed by scripts/restructure/refused-hosts.ts),
// for hosts no other record holds. One record a host, or a family where the reason is one: a robots bar, a challenge,
// a 403 with no challenge, or no answer. Each home is the verdict that met the door; the day is that file's last commit.
// Left out: a page that no longer exists and a run-sheet row with no address. subculview.com and www.sportskeeda.com,
// whose batch-26 entries repeat word for word, are records of their own since 2026-12-17 (sites-wikis.ts,
// sites-episode.ts), each home a mark found once.
import { B26, CALL_87, PROTOCOL, ROBOTS } from './homes';
import { call87OpenHow } from './types';
import type { ReadFromKind, ReadFromSite, RuledBy, Standing, Tells } from './types';

const VERIFY = (name: string) => `scripts/ingest/research/batch26/verify/${name}.md`;
const NOT_READ = 'not read, live or archived';
/** a robots file is weighed, never a stop alone (my ruling of 2026-12-31), so its site is one no agent has read yet */
const NOT_READ_YET = 'not read yet, live or archived';

type Door = {
  id: string;
  name: string;
  hosts: string[];
  kind: ReadFromKind;
  /** what its pages tell, only where its own `serves` says it (a publisher's volume and book pages: chapters; an
   * episode guide: episode); none where it cannot be said (news, interviews, a wiki's mixed articles). No door is given
   * a word by default: a record's one word decides rows (lib/read-from/from-verdict.ts, rule iii) */
  tells?: Tells[];
  /** where its pages are of two kinds: what each tells, by its path (ReadFromSite.tellsWhen) */
  tellsWhen?: ReadFromSite['tellsWhen'];
  standing: Standing;
  day: string;
  serves: string;
  homes: { path: string; mark: string }[];
  notes: string;
  language?: ReadFromSite['language'];
  /** how it is read, where the standing's own words are not enough (a robots file read again under my call 87) */
  how?: string;
  ruledBy?: RuledBy;
  ruledOn?: string;
};
const door = (d: Door): ReadFromSite => ({
  id: d.id,
  name: d.name,
  hosts: d.hosts,
  kind: d.kind,
  tells: d.tells ?? [],
  ...(d.tellsWhen ? { tellsWhen: d.tellsWhen } : {}),
  serves: d.serves,
  standing: d.standing,
  standingReadOn: d.day,
  how: d.how ?? (d.standing === 'could not reach' ? 'surveyed again before a read: its robots file first and alone' : NOT_READ),
  confidenceCap: null,
  language: d.language,
  homes: d.homes,
  notes: d.notes,
  ...(d.ruledBy ? { ruledBy: d.ruledBy, ruledOn: d.ruledOn } : {}),
});
/** a door whose robots file was read again on 2026-12-17, after my call 87 (docs/restructure/2026-12-17-rm96/ROBOTS.md,
 * its last table): its ruling, my call 87 and the row of that table as homes */
const read87 = (id: string, host: string) => ({
  day: '2026-12-17',
  ruledBy: 'call 87' as const,
  ruledOn: '2026-12-17',
  call87Homes: [CALL_87, { path: ROBOTS, mark: `| ${id} | ${host} |` }],
});
/** a door my call 87 opened: its file names only training crawlers or no Anthropic agent, and nothing of it is read yet */
const opened87 = (id: string, host: string, file: string) => {
  const { call87Homes, ...rest } = read87(id, host);
  return { ...rest, standing: 'not judged' as const, how: call87OpenHow(file), extraHomes: [...call87Homes, { path: PROTOCOL, mark: '**A file that names only training crawlers** (`ClaudeBot`' }] };
};
/** a door that stays a stop on its reading of 2026-12-17: what kind of stop, in words */
const stop87 = (id: string, host: string, which: string) => {
  const { call87Homes, ...rest } = read87(id, host);
  return { ...rest, standing: 'barred by its robots file' as const, how: `${NOT_READ_YET}. Its robots file, read 2026-12-17: ${host} ${which.replace(/^it /, '')}`, extraHomes: call87Homes };
};
type Read87 = ReturnType<typeof opened87> | ReturnType<typeof stop87>;
/** a door with its reading of 2026-12-17 laid over it */
const door87 = (d: Omit<Door, 'standing' | 'day'>, r87: Read87): ReadFromSite => {
  const { extraHomes, ...rest } = r87;
  return door({ ...d, ...rest, homes: [...d.homes, ...extraHomes] });
};

export const REFUSED_SITES: ReadFromSite[] = [
  // ---- their robots files, read again 2026-12-17 under my call 87: a stop, or a door that file no longer closes
  door87({ id: 'astronerdboy', name: "AstroNerdBoy's anime blog", hosts: ['anime.astronerdboy.com'], kind: 'episode_writeup', tells: ['mapping'], serves: 'episode posts that name the chapters adapted', language: 'en',
    homes: [{ path: B26('a-certain-scientific-railgun'), mark: '"refused": "https://anime.astronerdboy.com/robots.txt"' }], notes: "Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: / (batch 26, 2026-12-16, and again 2026-12-17), training crawlers only; since my call 87 that closes nothing." }, opened87('astronerdboy', 'anime.astronerdboy.com', "names only training crawlers (`ClaudeBot`, `anthropic-ai` and `Claude-Web`)")),
  door87({ id: 'eiga-com', name: 'eiga.com (アニメハック)', hosts: ['anime.eiga.com'], kind: 'another_site', serves: 'anime program pages, news and interviews', language: 'ja',
    homes: [{ path: B26('relife'), mark: '"refused": "https://anime.eiga.com/robots.txt"' }], notes: "Its robots file names ClaudeBot with Disallow: / (line 74 of the file), a training crawler only; since my call 87 that closes nothing (read again 2026-12-17). Its group for every agent bars a program's news articles (`/movie/*/news/` past the list itself, which `Allow: /movie/*/news/$` keeps open), a person's articles (`/person/*/article/`, where interviews may sit), review votes, `/search/` and `/user/`; a program's own page (`/movie/<id>/`) and the news list are not barred. A program page requested before that line was read answered 301 and nothing of it is used." }, opened87('eiga-com', 'anime.eiga.com', "names only training crawlers (`ClaudeBot`); its group for every agent bars a program's news articles (`/movie/*/news/`) and a person's articles (`/person/*/article/`), never read")),
  door87({ id: 'baidu-baike', name: 'Baidu Baike', hosts: ['baike.baidu.com'], kind: 'another_site', tells: ['episode'], serves: 'per-episode plots (分集剧情)', language: 'zh',
    homes: [{ path: B26('kingdom'), mark: '"refused": "https://baike.baidu.com/robots.txt"' }], notes: 'Its robots file bars every agent (User-agent: * / Disallow: /). Older: SOURCES.md (2026-12-14) "Blocked".' }, stop87('baidu-baike', 'baike.baidu.com', "it bars every agent (`User-agent: *`, `Disallow: /`), the whole site")),
  door87({ id: 'comic-vine', name: 'Comic Vine', hosts: ['comicvine.gamespot.com'], kind: 'another_site', tells: ['chapters'], serves: "volume and issue pages with chapter lists", language: 'en',
    homes: [{ path: B26('beastars'), mark: '"refused": "https://comicvine.gamespot.com/robots.txt"' }], notes: "Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: / (met in five verdicts; read again 2026-12-17), training crawlers only; since my call 87 that closes nothing." }, opened87('comic-vine', 'comicvine.gamespot.com', "names only training crawlers (`ClaudeBot`, `anthropic-ai` and `Claude-Web`)")),
  door87({ id: 'jump-j-books', name: "Shueisha's JUMP j BOOKS", hosts: ['j-books.shueisha.co.jp'], kind: 'licensor', serves: "the publisher's novel blurbs", language: 'ja',
    homes: [{ path: B26('naruto-shippuden'), mark: '"refused": "https://j-books.shueisha.co.jp/robots.txt"' }], notes: 'Its robots file bars every agent.' }, stop87('jump-j-books', 'j-books.shueisha.co.jp', "it bars every agent from the whole site")),
  door87({ id: 'oshirukomoe-jugem', name: 'oshirukomoe.jugem.jp', hosts: ['oshirukomoe.jugem.jp'], kind: 'episode_writeup', tells: ['chapters'], serves: 'volume reviews read chapter by chapter', language: 'ja',
    homes: [{ path: B26('orange'), mark: '"refused": "https://oshirukomoe.jugem.jp/robots.txt"' }], notes: 'Its robots file bars every agent; a robots bar is not one of the archive\'s cases, so its capture was not read.' }, stop87('oshirukomoe-jugem', 'oshirukomoe.jugem.jp', "it bars every agent from the whole site")),
  door87({ id: 'random-curiosity', name: 'Random Curiosity', hosts: ['randomc.net'], kind: 'episode_writeup', tells: ['episode'], serves: 'per-episode reviews', language: 'en',
    homes: [{ path: B26('a-certain-scientific-railgun'), mark: '"refused": "https://randomc.net/robots.txt"' }], notes: "Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: / (met in six verdicts; read again 2026-12-17), training crawlers only; since my call 87 that closes nothing." }, opened87('random-curiosity', 'randomc.net', "names only training crawlers (`ClaudeBot`, `anthropic-ai` and `Claude-Web`)")),
  door87({ id: 'tankobonbon', name: 'tankobonbon.com', hosts: ['tankobonbon.com'], kind: 'another_site', tells: ['chapters'], serves: "English volumes' contents", language: 'en',
    homes: [{ path: B26('ajin-demi-human'), mark: '"refused": "https://tankobonbon.com/robots.txt"' }], notes: 'Its robots file bars every agent.' }, stop87('tankobonbon', 'tankobonbon.com', "it bars every agent from the whole site")),
  door87({ id: 'tv-tropes', name: 'TV Tropes', hosts: ['tvtropes.org'], kind: 'another_site', serves: 'per-chapter recaps and trope examples', language: 'en',
    homes: [{ path: B26('beastars'), mark: '"refused": "https://tvtropes.org/robots.txt"' }], notes: "Batch 26 (2026-12-16) read it as naming ClaudeBot. Read whole 2026-12-17: besides `ClaudeBot` and `anthropic-ai`, a group under its heading \"Block specific bots\" names `Claude*`, a pattern that covers every Claude agent, `Claude-User` among them, beside person-assistant agents (`ChatGPT-User`, `PerplexityBot`), all with `Disallow: /`. The parse of that night looked only for exact names and missed it; the cautious reading is a stop." }, stop87('tv-tropes', 'tvtropes.org', "it names `Claude*` with `Disallow: /` in a group with person-assistant agents (`ChatGPT-User`, `PerplexityBot`), which covers `Claude-User`: a stop for the whole site")),
  door87({ id: 'cbr', name: 'CBR', hosts: ['www.cbr.com'], kind: 'episode_writeup', tellsWhen: [{ path: '^/(?![^/]*(chapter|-vs-))[^/]*-episode-\\d+(-review)?(-crunchyroll)?/?$', tells: 'episode', example: 'https://www.cbr.com/my-hero-academia-season-8-episode-3-review/' }], serves: 'episode recaps', language: 'en',
    homes: [{ path: B26('shadows-house'), mark: '"refused": "https://www.cbr.com/robots.txt"' }], notes: 'Its robots file names anthropic-ai and ClaudeBot with Disallow: /.' }, stop87('cbr', 'www.cbr.com', "it names only training crawlers (`anthropic-ai` and `ClaudeBot`), but its own words bar the use of any robot, crawler or other tool to retrieve its content, retrieval-augmented generation for an AI among the uses named: a stop in its own words")),
  door87({ id: 'imdb', name: 'IMDb', hosts: ['www.imdb.com'], kind: 'another_site', tells: ['episode'], serves: 'episode plot lines', language: 'en',
    homes: [{ path: B26('relife'), mark: '"refused": "https://www.imdb.com/robots.txt"' }], notes: 'Its robots file bars every agent it does not name.' }, stop87('imdb', 'www.imdb.com', "it bars every agent it does not name (`User-agent: *`, `Disallow: /`), the whole site, and its own words bar any tool designed to data mine or scrape its content")),
  door87({ id: 'kodansha', name: "Kodansha's site", hosts: ['www.kodansha.co.jp'], kind: 'licensor', tells: ['chapters'], serves: "the publisher's volume pages with their contents", language: 'ja',
    homes: [{ path: B26('ajin-demi-human'), mark: '"refused": "https://www.kodansha.co.jp/robots.txt"' }], notes: "Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: / (read again 2026-12-17), training crawlers only; since my call 87 that closes nothing. Its group for every agent bars its trial reads (`/comic/products/*/trial` and the like), not a volume's page." }, opened87('kodansha', 'www.kodansha.co.jp', "names only training crawlers (`ClaudeBot`, `anthropic-ai` and `Claude-Web`)")),
  door87({ id: 'tmdb', name: 'TMDB', hosts: ['www.themoviedb.org'], kind: 'another_site', tells: ['episode'], serves: 'episode overviews in many languages',
    homes: [{ path: B26('relife'), mark: '"refused": "https://www.themoviedb.org/robots.txt"' }], notes: 'Its robots file names anthropic-ai, ClaudeBot, Claude-User and Claude-Web with Disallow: /. Older: SOURCES.md (2026-12-14) has TMDB behind a key or an account.' }, stop87('tmdb', 'www.themoviedb.org', "it names `Claude-User` with `Disallow: /`, the whole site")),
  door87({ id: 'tvmaze', name: 'TVmaze', hosts: ['www.tvmaze.com'], kind: 'another_site', tells: ['episode'], serves: 'episode summaries', language: 'en',
    homes: [{ path: B26('relife'), mark: '"refused": "https://www.tvmaze.com/robots.txt"' }], notes: "Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: / under its words \"AI training and dataset crawlers are excluded\" (read again 2026-12-17), training crawlers only; since my call 87 that closes nothing. Its API is a record of its own (tvmaze-api) and comes first." }, opened87('tvmaze', 'www.tvmaze.com', "names only training crawlers (`ClaudeBot`, `anthropic-ai` and `Claude-Web`)")),
  door87({ id: 'kitsu-app', name: 'Kitsu (kitsu.app)', hosts: ['kitsu.app'], kind: 'another_site', tells: ['episode'], serves: 'episode synopses, served only through its API', language: 'en',
    homes: [{ path: B26('relife'), mark: '"refused": "https://kitsu.app/robots.txt"' }], notes: "Its robots file disallows /api/, the only path its synopses are served on. The older host kitsu.io sits with the episode databases behind a key." }, stop87('kitsu-app', 'kitsu.app', "it names no Anthropic agent, but bars every agent from `/api/`, the only path its synopses are served on")),
  // ---- a challenge
  door({ id: 'namu-wiki', name: 'Namu Wiki', hosts: ['namu.wiki'], kind: 'a_fan_wiki', standing: 'a challenge', day: '2026-12-17', serves: "the Korean wiki's work and anime articles",
    homes: [{ path: B26('kingdom'), mark: "it answered a Cloudflare 403 'Attention Required!'" }], notes: 'A Cloudflare "Attention Required!" page (kingdom), a captcha (to-love-ru). Older: SOURCES.md (2026-12-14) "Blocked".' }),
  door({ id: 'natalie', name: 'Natalie (natalie.mu)', hosts: ['natalie.mu'], kind: 'another_site', standing: 'a challenge', day: '2026-12-16', serves: 'interviews and news', language: 'ja',
    homes: [{ path: B26('shadows-house'), mark: '"refused": "https://natalie.mu/robots.txt"' }], notes: "An AWS WAF captcha (405) at its robots file. The verdicts cite the Internet Archive's copies of its pages, read before this reading." }),
  door({ id: 'animeclick', name: 'AnimeClick', hosts: ['www.animeclick.it'], kind: 'another_site', tells: ['episode'], standing: 'a challenge', day: '2026-12-17', serves: 'an Italian episode guide', language: 'it',
    homes: [{ path: B26('relife'), mark: "Live: 403, Cloudflare 'Just a moment...'" }], notes: 'Older: SOURCES.md (2026-12-14) "Blocked". No archive capture of the page.' }),
  door({ id: 'at-s', name: 'at-s.com (Shizuoka Shimbun)', hosts: ['www.at-s.com'], kind: 'another_site', tells: ['episode'], standing: 'a challenge', day: '2026-12-16', serves: 'per-episode synopses', language: 'ja',
    homes: [{ path: B26('world-trigger'), mark: '"refused": "https://www.at-s.com/robots.txt"' }], notes: "An AWS WAF captcha ('Human Verification') at its robots file." }),
  door({ id: 'grand-comics-database', name: 'Grand Comics Database (comics.org)', hosts: ['www.comics.org'], kind: 'another_site', tells: ['chapters'], standing: 'a challenge', day: '2026-12-17', serves: "story records for an English edition's issues", language: 'en',
    homes: [{ path: B26('project-arms'), mark: "comics.org/robots.txt: a Cloudflare 'Just a moment'" }], notes: 'A Cloudflare challenge at its robots file.' }),
  door({ id: 'mycomicshop', name: 'MyComicShop', hosts: ['www.mycomicshop.com'], kind: 'another_site', tells: ['chapters'], standing: 'a challenge', day: '2026-12-17', serves: "per-issue blurbs of an English edition's monthly issues", language: 'en',
    homes: [{ path: B26('project-arms'), mark: 'mycomicshop.com/robots.txt: an Incapsula bot challenge' }], notes: 'An Incapsula bot challenge at its robots file.' }),
  // ---- refused: a 403 or an access notice, no challenge page
  door({ id: 'aipt', name: 'AIPT', hosts: ['aiptcomics.com'], kind: 'another_site', tells: ['chapters'], standing: 'refused', day: '2026-12-16', serves: 'volume reviews', language: 'en',
    homes: [{ path: B26('we-never-learn-bokuben'), mark: 'the host answered 403 on the robots file' }], notes: 'Its robots file answered 403.' }),
  door({ id: 'shueisha-book-pages', name: "Shueisha's book pages (books.shueisha.co.jp, s-manga.net)", hosts: ['books.shueisha.co.jp', 'www.s-manga.net'], kind: 'licensor', tells: ['chapters'], standing: 'refused', day: '2026-12-16', serves: "the publisher's volume pages: blurbs and contents", language: 'ja',
    homes: [
      { path: B26('we-never-learn-bokuben'), mark: 'the host answered 403 (CloudFront) on the robots file' },
      { path: VERIFY('w5-naruto-shippuden'), mark: '`s-manga.net`, `j-books.shueisha.co.jp` and' },
    ], notes: "books.shueisha.co.jp answered 403 (met in two verdicts); s-manga.net answered 403, CloudFront's block by country. Older: SOURCES.md (2026-12-14) \"Shueisha's and Kodansha's book pages: Blocked\"." }),
  door({ id: 'seven-seas', name: 'Seven Seas Entertainment', hosts: ['sevenseasentertainment.com'], kind: 'licensor', tells: ['chapters'], standing: 'refused', day: '2026-12-16', serves: "an English publisher's volume blurbs", language: 'en',
    homes: [{ path: B26('to-love-ru'), mark: '"refused": "https://sevenseasentertainment.com/robots.txt"' }], notes: 'Its robots file answered 403 "Access to this page is forbidden."' }),
  door({ id: 'fandompost', name: 'The Fandom Post', hosts: ['www.fandompost.com'], kind: 'episode_writeup', tells: ['chapters'], standing: 'refused', day: '2026-12-16', serves: 'volume reviews', language: 'en',
    homes: [{ path: B26('kamisama-kiss'), mark: 'that describes the group date: HTTP 403' }], notes: 'A review page answered 403.' }),
  door({ id: 'nhk', name: 'NHK (www9.nhk.or.jp)', hosts: ['www9.nhk.or.jp'], kind: 'licensor', tells: ['episode'], standing: 'refused', day: '2026-12-17', serves: "the broadcaster's per-episode synopses", language: 'ja',
    homes: [{ path: VERIFY('w5-ippo-kingdom'), mark: '`www9.nhk.or.jp`: the verdict says the live host answers 403' }], notes: "Its robots file and its synopsis pages answered 403 Forbidden, so kingdom's verdict read the Internet Archive's copies (call 40's case: a 403)." }),
  door({ id: 'honto', name: 'honto', hosts: ['honto.jp'], kind: 'another_site', tells: ['chapters'], standing: 'refused', day: '2026-12-17', serves: 'per-chapter e-book listings', language: 'ja',
    homes: [{ path: B26('project-arms'), mark: "honto.jp/robots.txt): 'Access Denied'" }], notes: "Its robots file and a listing answered 'Access Denied'." }),
  door({ id: 'cmoa', name: 'cmoa (コミックシーモア)', hosts: ['www.cmoa.jp'], kind: 'another_site', tells: ['chapters'], standing: 'refused', day: '2026-12-17', serves: 'e-book volume pages', language: 'ja',
    homes: [{ path: B26('project-arms'), mark: 'an access-restriction notice (アクセス制限のお知らせ)' }], notes: 'Its robots file answered an access-restriction notice.' }),
  // ---- could not reach
  door({ id: 'shueisha-site', name: "Shueisha's site (www.shueisha.co.jp)", hosts: ['www.shueisha.co.jp'], kind: 'licensor', tells: ['chapters'], standing: 'could not reach', day: '2026-12-16', serves: "the publisher's book pages", language: 'ja',
    homes: [{ path: B26('to-love-ru'), mark: "first pass: HTTP 503, 'メンテナンスのお知らせ' (maintenance)" }], notes: 'Its book pages answered 503 for maintenance (met in two verdicts).' }),
];
