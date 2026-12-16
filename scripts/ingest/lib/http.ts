// Polite fetching for scrape sources. One rule: AFL's robots.txt says
// Crawl-delay: 10, so every host gets a 10s floor between requests (AFG gets
// the same courtesy). Conditional GETs make unchanged pages cost the host ~0.
// The request itself goes through lib/request.ts (G16): the User-Agent with my
// contact, a timeout, and a 429 / 503 waited out, then thrown as a RefusedError
// (never returned as a status a caller could read as "no page"). The floor runs
// before every attempt, retries included.

import { request } from './request';

export const HOST_DELAY_MS = 10_000;

const lastFetchByHost = new Map<string, number>();

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface ConditionalMeta {
  etag?: string | null;
  lastModified?: string | null;
}

export interface PoliteResult {
  status: number;         // 200, 304, or error status (never 429 / 503: those throw a RefusedError)
  html: string | null;    // null on 304 / error
  etag: string | null;
  lastModified: string | null;
}

export async function politeFetch(url: string, cond: ConditionalMeta = {}): Promise<PoliteResult> {
  const host = new URL(url).host;
  const hostFloor = async () => {
    const last = lastFetchByHost.get(host) ?? 0;
    const wait = last + HOST_DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastFetchByHost.set(host, Date.now());
  };

  const headers: Record<string, string> = {};
  if (cond.etag) headers['If-None-Match'] = cond.etag;
  if (cond.lastModified) headers['If-Modified-Since'] = cond.lastModified;

  const res = await request(url, { headers, redirect: 'follow' }, { beforeAttempt: hostFloor });
  return {
    status: res.status,
    html: res.status === 200 ? await res.text() : null,
    etag: res.headers.get('etag'),
    lastModified: res.headers.get('last-modified'),
  };
}
