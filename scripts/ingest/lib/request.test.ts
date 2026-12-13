// @vitest-environment node
// G16 — the one request function (RM58 call 10, fix 3). Every case brings its
// own contact, clock, wait and network: nothing here sleeps, reads the machine's
// time, or reaches a host.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CONTACT_ENV, DEFAULT_RETRIES, DEFAULT_RETRY_AFTER_MS, RefusedError, isRefusal, request, retryAfterMs, userAgent,
} from './request';

const CONTACT = 'ops@example.test';
const URL_ = 'https://api.example.test/v1/thing';

/** A fake network that answers from a list, one response per call, and records what it was sent. */
function network(...answers: (() => Response)[]) {
  const sent: { url: string; init: RequestInit }[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(url), init: init ?? {} });
    const next = answers[Math.min(sent.length - 1, answers.length - 1)];
    return next();
  }) as unknown as typeof fetch;
  return { fetchImpl, sent };
}
const answer = (status: number, headers: Record<string, string> = {}, body = '{}') => () => new Response(status === 304 ? null : body, { status, headers });

function clocked() {
  const waits: number[] = [];
  return { waits, sleep: async (ms: number) => { waits.push(ms); }, now: () => Date.parse('2026-12-12T12:00:00Z') };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('the contact (G16, call 10)', () => {
  it('unset or blank: throws by name, and no request is sent', async () => {
    for (const contact of [undefined, null, '', '   ']) {
      const net = network(answer(200));
      await expect(request(URL_, {}, { contact, fetchImpl: net.fetchImpl })).rejects.toThrow(`${CONTACT_ENV} is not set`);
      expect(net.sent).toHaveLength(0);
    }
  });
  it('read from the env name when the case gives none', async () => {
    vi.stubEnv(CONTACT_ENV, '');
    expect(() => userAgent()).toThrow('INGEST_CONTACT is not set');
    vi.stubEnv(CONTACT_ENV, CONTACT);
    expect(userAgent()).toBe(`mangaMapper/0.1 (ingest; contact: ${CONTACT})`);
  });
  it('every request carries the User-Agent, beside the caller\'s own headers', async () => {
    const net = network(answer(200));
    await request(URL_, { headers: { Accept: 'application/json' } }, { contact: CONTACT, fetchImpl: net.fetchImpl });
    const h = new Headers(net.sent[0].init.headers);
    expect(h.get('user-agent')).toBe(`mangaMapper/0.1 (ingest; contact: ${CONTACT})`);
    expect(h.get('accept')).toBe('application/json');
  });
});

describe('timeouts and refusals (G16, fix 3)', () => {
  it('every attempt carries a timeout signal, and a timeout is named', async () => {
    const net = network(answer(200));
    await request(URL_, {}, { contact: CONTACT, fetchImpl: net.fetchImpl });
    expect(net.sent[0].init.signal).toBeInstanceOf(AbortSignal);
    const timedOut = (async () => { throw new DOMException('timed out', 'TimeoutError'); }) as unknown as typeof fetch;
    await expect(request(URL_, {}, { contact: CONTACT, fetchImpl: timedOut, timeoutMs: 1234 })).rejects.toThrow('request timed out after 1234 ms: api.example.test');
  });
  it('a 429 waits the Retry-After seconds, then tries again', async () => {
    const c = clocked();
    const net = network(answer(429, { 'retry-after': '7' }), answer(200));
    const res = await request(URL_, {}, { contact: CONTACT, fetchImpl: net.fetchImpl, ...c });
    expect(res.status).toBe(200);
    expect(c.waits).toEqual([7000]);
    expect(net.sent).toHaveLength(2);
  });
  it('a 503 with no Retry-After waits the stated default', async () => {
    const c = clocked();
    const net = network(answer(503), answer(200));
    await request(URL_, {}, { contact: CONTACT, fetchImpl: net.fetchImpl, ...c });
    expect(c.waits).toEqual([DEFAULT_RETRY_AFTER_MS]);
  });
  it('a Retry-After date is read against the case\'s clock', () => {
    const now = Date.parse('2026-12-12T12:00:00Z');
    expect(retryAfterMs('Sat, 12 Dec 2026 12:00:30 GMT', now)).toBe(30_000);
    expect(retryAfterMs('Sat, 12 Dec 2026 11:59:00 GMT', now)).toBe(0);
    expect(retryAfterMs(null, now)).toBeNull();
    expect(retryAfterMs('soon', now)).toBeNull();
  });
  it('still refused after the capped retries: a RefusedError, never a response to read as "no data"', async () => {
    const c = clocked();
    const net = network(answer(429, { 'retry-after': '1' }));
    const err = await request(URL_, {}, { contact: CONTACT, fetchImpl: net.fetchImpl, ...c }).catch((e) => e);
    expect(isRefusal(err)).toBe(true);
    expect(err).toBeInstanceOf(RefusedError);
    expect((err as RefusedError).status).toBe(429);
    expect(net.sent).toHaveLength(DEFAULT_RETRIES + 1);
    expect(c.waits).toEqual(Array(DEFAULT_RETRIES).fill(1000));
  });
  it('a wait longer than the cap is not waited out: the refusal goes back at once', async () => {
    const c = clocked();
    const net = network(answer(429, { 'retry-after': '3600' }), answer(200));
    const err = await request(URL_, {}, { contact: CONTACT, fetchImpl: net.fetchImpl, ...c }).catch((e) => e);
    expect(isRefusal(err)).toBe(true);
    expect(c.waits).toEqual([]);
    expect(net.sent).toHaveLength(1);
  });
  it('a caller\'s own refusal test is a refusal too (MediaWiki\'s maxlag arrives as a 200)', async () => {
    const c = clocked();
    const net = network(answer(200, { 'retry-after': '5', 'mediawiki-api-error': 'maxlag' }), answer(200));
    const res = await request(URL_, {}, {
      contact: CONTACT, fetchImpl: net.fetchImpl, ...c,
      refusal: (r) => r.headers.get('mediawiki-api-error') === 'maxlag',
    });
    expect(res.headers.get('mediawiki-api-error')).toBeNull();
    expect(c.waits).toEqual([5000]);
  });
  it('anything else is the caller\'s to read: a 404 and a 304 come back as they are', async () => {
    for (const status of [404, 304, 500]) {
      const c = clocked();
      const net = network(answer(status));
      expect((await request(URL_, {}, { contact: CONTACT, fetchImpl: net.fetchImpl, ...c })).status).toBe(status);
      expect(c.waits).toEqual([]);
    }
  });
  it('the caller\'s pacing runs before every attempt, retries included', async () => {
    const c = clocked();
    const paced = vi.fn(async () => {});
    const net = network(answer(429, { 'retry-after': '2' }), answer(200));
    await request(URL_, {}, { contact: CONTACT, fetchImpl: net.fetchImpl, beforeAttempt: paced, ...c });
    expect(paced).toHaveBeenCalledTimes(2);
  });
});
