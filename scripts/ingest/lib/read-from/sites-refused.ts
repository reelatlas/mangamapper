// The doors batch 26's verdicts met and recorded in `could_not_reach` (listed by scripts/restructure/refused-hosts.ts),
// for hosts no other record holds. One record a host, or a family where the reason is one: a robots bar, a challenge,
// a 403 with no challenge, or no answer. Each home is the verdict that met the door; the day is that file's last commit.
// Left out: a page that no longer exists and a run-sheet row with no address. subculview.com and www.sportskeeda.com,
// whose batch-26 entries repeat word for word, are records of their own since 2026-12-17 (sites-wikis.ts,
// sites-episode.ts), each home a mark found once.
import { B26 } from './homes';
import type { ReadFromKind, ReadFromSite, Standing, Tells } from './types';

const VERIFY = (name: string) => `scripts/ingest/research/batch26/verify/${name}.md`;
const NOT_READ = 'not read, live or archived';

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
  how: d.standing === 'could not reach' ? 'surveyed again before a read: its robots file first and alone' : NOT_READ,
  confidenceCap: null,
  language: d.language,
  homes: d.homes,
  notes: d.notes,
});

export const REFUSED_SITES: ReadFromSite[] = [
  // ---- barred by their robots files
  door({ id: 'astronerdboy', name: "AstroNerdBoy's anime blog", hosts: ['anime.astronerdboy.com'], kind: 'episode_writeup', tells: ['mapping'], standing: 'barred by its robots file', day: '2026-12-16', serves: 'episode posts that name the chapters adapted', language: 'en',
    homes: [{ path: B26('a-certain-scientific-railgun'), mark: '"refused": "https://anime.astronerdboy.com/robots.txt"' }], notes: "Its robots file names ClaudeBot and anthropic-ai with Disallow: /." }),
  door({ id: 'eiga-com', name: 'eiga.com (アニメハック)', hosts: ['anime.eiga.com'], kind: 'another_site', standing: 'barred by its robots file', day: '2026-12-17', serves: 'anime program pages, news and interviews', language: 'ja',
    homes: [{ path: B26('relife'), mark: '"refused": "https://anime.eiga.com/robots.txt"' }], notes: "Its robots file names ClaudeBot with Disallow: / (line 74 of the file); a program page requested before that line was read answered 301 and nothing of it is used." }),
  door({ id: 'baidu-baike', name: 'Baidu Baike', hosts: ['baike.baidu.com'], kind: 'another_site', tells: ['episode'], standing: 'barred by its robots file', day: '2026-12-17', serves: 'per-episode plots (分集剧情)', language: 'zh',
    homes: [{ path: B26('kingdom'), mark: '"refused": "https://baike.baidu.com/robots.txt"' }], notes: 'Its robots file bars every agent (User-agent: * / Disallow: /). Older: SOURCES.md (2026-12-14) "Blocked".' }),
  door({ id: 'comic-vine', name: 'Comic Vine', hosts: ['comicvine.gamespot.com'], kind: 'another_site', tells: ['chapters'], standing: 'barred by its robots file', day: '2026-12-16', serves: "volume and issue pages with chapter lists", language: 'en',
    homes: [{ path: B26('beastars'), mark: '"refused": "https://comicvine.gamespot.com/robots.txt"' }], notes: 'Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: / (met in five verdicts).' }),
  door({ id: 'jump-j-books', name: "Shueisha's JUMP j BOOKS", hosts: ['j-books.shueisha.co.jp'], kind: 'licensor', standing: 'barred by its robots file', day: '2026-12-16', serves: "the publisher's novel blurbs", language: 'ja',
    homes: [{ path: B26('naruto-shippuden'), mark: '"refused": "https://j-books.shueisha.co.jp/robots.txt"' }], notes: 'Its robots file bars every agent.' }),
  door({ id: 'oshirukomoe-jugem', name: 'oshirukomoe.jugem.jp', hosts: ['oshirukomoe.jugem.jp'], kind: 'episode_writeup', tells: ['chapters'], standing: 'barred by its robots file', day: '2026-12-16', serves: 'volume reviews read chapter by chapter', language: 'ja',
    homes: [{ path: B26('orange'), mark: '"refused": "https://oshirukomoe.jugem.jp/robots.txt"' }], notes: 'Its robots file bars every agent; a robots bar is not one of the archive\'s cases, so its capture was not read.' }),
  door({ id: 'random-curiosity', name: 'Random Curiosity', hosts: ['randomc.net'], kind: 'episode_writeup', tells: ['episode'], standing: 'barred by its robots file', day: '2026-12-16', serves: 'per-episode reviews', language: 'en',
    homes: [{ path: B26('a-certain-scientific-railgun'), mark: '"refused": "https://randomc.net/robots.txt"' }], notes: 'Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: / (met in six verdicts).' }),
  door({ id: 'tankobonbon', name: 'tankobonbon.com', hosts: ['tankobonbon.com'], kind: 'another_site', tells: ['chapters'], standing: 'barred by its robots file', day: '2026-12-16', serves: "English volumes' contents", language: 'en',
    homes: [{ path: B26('ajin-demi-human'), mark: '"refused": "https://tankobonbon.com/robots.txt"' }], notes: 'Its robots file bars every agent.' }),
  door({ id: 'tv-tropes', name: 'TV Tropes', hosts: ['tvtropes.org'], kind: 'another_site', standing: 'barred by its robots file', day: '2026-12-16', serves: 'per-chapter recaps and trope examples', language: 'en',
    homes: [{ path: B26('beastars'), mark: '"refused": "https://tvtropes.org/robots.txt"' }], notes: 'Its robots file names ClaudeBot with Disallow: /.' }),
  door({ id: 'cbr', name: 'CBR', hosts: ['www.cbr.com'], kind: 'episode_writeup', tellsWhen: [{ path: '^/(?![^/]*(chapter|-vs-))[^/]*-episode-\\d+(-review)?(-crunchyroll)?/?$', tells: 'episode', example: 'https://www.cbr.com/my-hero-academia-season-8-episode-3-review/' }], standing: 'barred by its robots file', day: '2026-12-16', serves: 'episode recaps', language: 'en',
    homes: [{ path: B26('shadows-house'), mark: '"refused": "https://www.cbr.com/robots.txt"' }], notes: 'Its robots file names anthropic-ai and ClaudeBot with Disallow: /.' }),
  door({ id: 'imdb', name: 'IMDb', hosts: ['www.imdb.com'], kind: 'another_site', tells: ['episode'], standing: 'barred by its robots file', day: '2026-12-17', serves: 'episode plot lines', language: 'en',
    homes: [{ path: B26('relife'), mark: '"refused": "https://www.imdb.com/robots.txt"' }], notes: 'Its robots file bars every agent it does not name.' }),
  door({ id: 'kodansha', name: "Kodansha's site", hosts: ['www.kodansha.co.jp'], kind: 'licensor', tells: ['chapters'], standing: 'barred by its robots file', day: '2026-12-16', serves: "the publisher's volume pages with their contents", language: 'ja',
    homes: [{ path: B26('ajin-demi-human'), mark: '"refused": "https://www.kodansha.co.jp/robots.txt"' }], notes: 'Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: /.' }),
  door({ id: 'tmdb', name: 'TMDB', hosts: ['www.themoviedb.org'], kind: 'another_site', tells: ['episode'], standing: 'barred by its robots file', day: '2026-12-17', serves: 'episode overviews in many languages',
    homes: [{ path: B26('relife'), mark: '"refused": "https://www.themoviedb.org/robots.txt"' }], notes: 'Its robots file names anthropic-ai, ClaudeBot, Claude-User and Claude-Web with Disallow: /. Older: SOURCES.md (2026-12-14) has TMDB behind a key or an account.' }),
  door({ id: 'tvmaze', name: 'TVmaze', hosts: ['www.tvmaze.com'], kind: 'another_site', tells: ['episode'], standing: 'barred by its robots file', day: '2026-12-17', serves: 'episode summaries', language: 'en',
    homes: [{ path: B26('relife'), mark: '"refused": "https://www.tvmaze.com/robots.txt"' }], notes: 'Its robots file names ClaudeBot, anthropic-ai and Claude-Web with Disallow: /.' }),
  door({ id: 'kitsu-app', name: 'Kitsu (kitsu.app)', hosts: ['kitsu.app'], kind: 'another_site', tells: ['episode'], standing: 'barred by its robots file', day: '2026-12-17', serves: 'episode synopses, served only through its API', language: 'en',
    homes: [{ path: B26('relife'), mark: '"refused": "https://kitsu.app/robots.txt"' }], notes: "Its robots file disallows /api/, the only path its synopses are served on. The older host kitsu.io sits with the episode databases behind a key." }),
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
