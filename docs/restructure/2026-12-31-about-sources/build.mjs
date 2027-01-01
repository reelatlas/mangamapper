// The proposal for About's `sources` section (RM69), filled from the catalog's own records, so its names and counts are
// the day's. Reads the live tables with the public key; writes nothing but index.html beside it.
//   npm run build && node --env-file=.env.production docs/restructure/2026-12-31-about-sources/build.mjs
// (behind a proxy: NODE_USE_ENV_PROXY=1 before it)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), repo = join(here, '../../..');
const { VITE_SUPABASE_URL: URL_, VITE_SUPABASE_PUBLISHABLE_KEY: KEY } = process.env;
const NAMED_FROM = 10; // a site that backs this many series is named in the short list

const rows = [];
for (let from = 0; ; from += 1000) {
  const res = await fetch(`${URL_}/rest/v1/episode_chapters_read_from?select=kind,site,series_id,url&order=id&limit=1000&offset=${from}`, { headers: { apikey: KEY } });
  if (!res.ok) throw new Error(`read ${res.status}`);
  const page = await res.json();
  rows.push(...page);
  if (page.length < 1000) break;
}

/** the site an address is on: an archive's copy is its original's; a wiki family is one site */
const siteOf = (url) => {
  const inner = /web\.archive\.org\/web\/[^/]+\/(.+)/.exec(url ?? '')?.[1] ?? url;
  let host;
  try { host = new URL(/\/\//.test(inner) ? inner : `http://${inner}`).hostname.toLowerCase(); } catch { return null; }
  if (!host.includes('.')) return null;
  for (const family of ['fandom.com', 'wikipedia.org', 'mangadex.org', 'mangaupdates.com']) if (host.endsWith(family)) return family;
  return host.replace(/^(www\d?|m|api)\./, '');
};
const NAMES = { 'fandom.com': 'fandom wikis', 'wikipedia.org': 'wikipedia', 'animefillerguide.com': 'anime filler guide', 'animefillerlist.com': 'anime filler list', 'mangadex.org': 'mangadex', 'mangaupdates.com': 'mangaupdates', 'myanimelist.net': 'myanimelist', 'wheredoestheanimeleaveoff.com': 'where does the anime leave off', 'animenewsnetwork.com': 'anime news network', 'programming-cafe.com': 'programming cafe', 'weebcentral.com': 'weeb central', 'b-ch.com': 'bandai channel' };
const GROUPS = [['catalogs', ['wikipedia', 'anime_filler_guide', 'anime_filler_list', 'mangaupdates', 'anilist']], ['fan_wikis', ['a_fan_wiki']], ['makers_and_licensors', ['licensor']], ['episode_writeups', ['episode_writeup']], ['readers', ['scan_reader']], ['subtitle_tracks', ['subtitle_track']], ['other_sites', ['another_site']]];
const groupOf = (kind) => GROUPS.find(([, kinds]) => kinds.includes(kind))?.[0];

const series = new Map(), kinds = new Map(); // site -> its series; site -> rows a group
for (const r of rows) {
  const site = siteOf(r.url), group = groupOf(r.kind);
  if (!site || !group) continue;
  (series.get(site) ?? series.set(site, new Set()).get(site)).add(r.series_id);
  const k = kinds.get(site) ?? kinds.set(site, {}).get(site);
  k[group] = (k[group] ?? 0) + 1;
}
series.set('anilist.co', series.get('anilist.co') ?? new Set()); // the pipeline's: every series' title and cover
kinds.set('anilist.co', { catalogs: 1 });
NAMES['anilist.co'] = 'anilist';
const count = (s) => series.get(s).size;
const sites = [...series.keys()].sort((a, b) => count(b) - count(a) || a.localeCompare(b));
const home = (s) => Object.entries(kinds.get(s)).sort((a, b) => b[1] - a[1])[0][0]; // one group a site, the one it serves most

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const link = (s) => `<a href="https://${esc(s)}" target="_blank" rel="noopener noreferrer" class="hover:text-foreground transition-colors duration-200">${esc(NAMES[s] ?? s)}</a>`;
const line = (key, value) => `<li class="flex gap-2"><span class="text-muted-foreground">→</span><span class="min-w-0"><span class="text-syntax-keyword">${key}</span>: ${value}</span></li>`;
const quoted = (list) => `<span class="text-syntax-string">"${list.map(link).join(', ')}"</span>`;

const short = [
  line('titles_covers_status', quoted(['anilist.co'])),
  line('canon_or_filler', quoted(['animefillerlist.com'])),
  line('chapters', quoted(sites.filter((s) => count(s) >= NAMED_FROM && s !== 'animefillerlist.com'))),
  line('volumes', quoted(['wikipedia.org'])),
  line('latest_chapter', quoted(['mangaupdates.com'])),
].join('\n');
const all = GROUPS.map(([g]) => [g, sites.filter((s) => home(s) === g)]).filter(([, l]) => l.length).map(([g, list]) =>
  line(`${g}(<span class="text-syntax-number">${list.length}</span>)`, `<span class="text-syntax-string">${list.map((s) => `${link(s)}${count(s) > 1 ? `<span class="text-syntax-number"> ${count(s)}</span>` : ''}`).join(', ')}</span>`)).join('\n');

const researched = new Set(rows.map((r) => r.series_id)).size;
const day = new Date().toISOString().slice(0, 10);
const assets = join(repo, 'dist/assets');
const css = readFileSync(join(assets, readdirSync(assets).find((f) => /^index-.*\.css$/.test(f))), 'utf8').replace(/@import\s*(url\([^)]*\)|"[^"]*"|'[^']*')[^;]*;/g, '');
let out = readFileSync(join(here, 'page.html'), 'utf8');
for (const [k, v] of Object.entries({ css, short, all, day, sites: String(sites.length), rows: rows.length.toLocaleString('en-US'), researched: String(researched), named: String(NAMED_FROM) })) out = out.replaceAll(`{{${k}}}`, () => v);
writeFileSync(join(here, 'index.html'), out);
console.log(`${sites.length} sites, ${rows.length} records, ${researched} series; ${(out.length / 1024).toFixed(0)} KB`);
