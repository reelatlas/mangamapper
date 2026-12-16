// @vitest-environment node
// G16 — every reader in lib/ goes through lib/request.ts (RM58 call 10, fix 3).
// The network is a stub that records what each reader sent; no case sleeps on a
// refusal (the refusals here ask for more than the cap, so they come back at once).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTACT_ENV, isRefusal } from './request';
import { searchAnime } from './anilist';
import { bridgeViaMangaDex } from './mangaupdates';
import { politeFetch } from './http';
import { WIKI_MAXLAG, isMaxlag, wikiGet } from './wikipedia';
import { matchSlug } from './match';
import { FakeDb } from './fixtures/fake-db';

// match.ts reads source_map before its AniFiller seed reader; that read is the in-memory stand-in, never the database
const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb }));
vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake));

const CONTACT = 'ops@example.test';
const UA = `mangaMapper/0.1 (ingest; contact: ${CONTACT})`;
let sent: { url: string; init: RequestInit }[] = [];
let answer: () => Response = () => new Response('{}', { status: 200 });

beforeEach(() => {
  sent = [];
  h.fake = new FakeDb({ source_map: [] });
  vi.stubEnv(CONTACT_ENV, CONTACT);
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    sent.push({ url: String(url), init });
    return answer();
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
const uaOf = (i: number) => new Headers(sent[i].init.headers).get('user-agent');
const refusedLong = (status = 429) => () => new Response('', { status, headers: { 'retry-after': '3600' } });

describe('the readers carry the contact (G16, call 10)', () => {
  it('AniList, which sent no User-Agent before (b-2), sends it now', async () => {
    answer = () => new Response(JSON.stringify({ data: { Page: { media: [] } } }), { status: 200 });
    await searchAnime('x');
    expect(sent[0].url).toBe('https://graphql.anilist.co');
    expect(uaOf(0)).toBe(UA);
  });
  it('the scrape fetcher keeps its conditional headers beside it', async () => {
    answer = () => new Response(null, { status: 304 });
    const r = await politeFetch('https://callers-1.example.test/p', { etag: '"e1"', lastModified: 'Sat, 12 Dec 2026 00:00:00 GMT' });
    expect(r.status).toBe(304);
    const h = new Headers(sent[0].init.headers);
    expect(h.get('user-agent')).toBe(UA);
    expect(h.get('if-none-match')).toBe('"e1"');
    expect(h.get('if-modified-since')).toBe('Sat, 12 Dec 2026 00:00:00 GMT');
  });
  it('unset, no reader sends anything', async () => {
    vi.stubEnv(CONTACT_ENV, '');
    await expect(searchAnime('x')).rejects.toThrow('INGEST_CONTACT is not set');
    await expect(bridgeViaMangaDex(1, 'x')).rejects.toThrow('INGEST_CONTACT is not set');
    await expect(wikiGet({ action: 'query' })).rejects.toThrow('INGEST_CONTACT is not set');
    expect(sent).toHaveLength(0);
  });
});

describe('a refusal reaches the caller as a refusal (G16, fix 3)', () => {
  it('the MangaDex bridge: a 429 is a refusal, not "no bridge" (b-42)', async () => {
    answer = refusedLong();
    expect(isRefusal(await bridgeViaMangaDex(1, 'x').catch((e) => e))).toBe(true);
  });
  it('the MangaDex bridge: an answer with no match is still null', async () => {
    answer = () => new Response(JSON.stringify({ data: [] }), { status: 200 });
    expect(await bridgeViaMangaDex(1, 'x')).toBeNull();
  });
  it('the scrape fetcher: a 503 throws a refusal instead of a status a batch would skip past (b-26, b-29)', async () => {
    answer = refusedLong(503);
    expect(isRefusal(await politeFetch('https://callers-2.example.test/p').catch((e) => e))).toBe(true);
  });
  it('AniList: a 429 past the cap is a refusal, not a retry without end (b-3)', async () => {
    answer = refusedLong();
    expect(isRefusal(await searchAnime('x').catch((e) => e))).toBe(true);
    expect(sent).toHaveLength(1);
  });
});

describe('Wikipedia: maxlag=5 on every API request (G16, b-49)', () => {
  it('the parameter is sent', async () => {
    answer = () => new Response(JSON.stringify({ query: {} }), { status: 200, headers: { 'content-type': 'application/json' } });
    await wikiGet({ action: 'query', list: 'prefixsearch' });
    expect(new URL(sent[0].url).searchParams.get('maxlag')).toBe(WIKI_MAXLAG);
    expect(WIKI_MAXLAG).toBe('5');
    expect(uaOf(0)).toBe(UA);
  });
  it('a maxlag error is waited out, then the answer read', async () => {
    const waits: number[] = [];
    const lagged = () => new Response(JSON.stringify({ error: { code: 'maxlag' } }), { status: 200, headers: { 'content-type': 'application/json', 'retry-after': '5', 'mediawiki-api-error': 'maxlag' } });
    const ok = () => new Response(JSON.stringify({ query: { ok: 1 } }), { status: 200, headers: { 'content-type': 'application/json' } });
    const queue = [lagged, ok];
    answer = () => (queue.shift() ?? ok)();
    const body = await wikiGet({ action: 'query' }, { sleep: async (ms) => { waits.push(ms); } });
    expect(body).toEqual({ query: { ok: 1 } });
    expect(waits).toEqual([5000]);
  });
  it('a maxlag error is told by its body when the header is missing', async () => {
    const res = new Response(JSON.stringify({ error: { code: 'maxlag' } }), { status: 200, headers: { 'content-type': 'application/json' } });
    expect(await isMaxlag(res)).toBe(true);
    expect(await res.json()).toEqual({ error: { code: 'maxlag' } });
    expect(await isMaxlag(new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }))).toBe(false);
  });
});

describe('the AniFiller seed reader in match.ts (G16, RM58 call 10)', () => {
  const SEED = 'https://raw.githubusercontent.com/AniraTeam/AniFiller/main/data/shows/naruto.json';
  it('sends the contact, and its id mapping is the match', async () => {
    answer = () => new Response(JSON.stringify({ mappings: { anilist_id: 20, mal_id: 20 } }), { status: 200 });
    expect(await matchSlug(1, 'naruto', 'Naruto')).toEqual({ anilistId: 20, malId: 20, method: 'anifiller_seed' });
    expect(sent.map((s) => s.url)).toEqual([SEED]);
    expect(uaOf(0)).toBe(UA);
    expect(h.fake.rows('source_map').map((r) => [r.afl_slug, r.anilist_id, r.match_method])).toEqual([['naruto', 20, 'anifiller_seed']]);
  });
  it('a 429 is a refusal, not "no seed" and a fall to the title search', async () => {
    answer = refusedLong();
    expect(isRefusal(await matchSlug(1, 'naruto', 'Naruto').catch((e) => e))).toBe(true);
    expect(sent.map((s) => s.url)).toEqual([SEED]);
    expect(h.fake.rows('source_map')).toEqual([]);
  });
  it('unset, it sends nothing', async () => {
    vi.stubEnv(CONTACT_ENV, '');
    await expect(matchSlug(1, 'naruto', 'Naruto')).rejects.toThrow('INGEST_CONTACT is not set');
    expect(sent).toHaveLength(0);
  });
});
