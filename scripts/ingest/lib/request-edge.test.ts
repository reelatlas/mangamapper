// @vitest-environment node
// G16 — inside an edge function the schedule is the retry (RM58 fix 3, the
// coordinator's follow-up of 2026-12-12): a refusal there is not waited out.
// The edge is told from a script the way lib/db.ts tells it, by a global Deno.
// Every case brings its own contact, wait and network: nothing sleeps.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RETRIES, EDGE_RETRIES, defaultRetries, inEdgeFunction, isRefusal, request } from './request';

const CONTACT = 'ops@example.test';
const URL_ = 'https://api.example.test/v1/thing';

function setup() {
  const waits: number[] = [];
  let calls = 0;
  const fetchImpl = (async () => {
    calls++;
    return new Response('', { status: 429, headers: { 'retry-after': '5' } });
  }) as unknown as typeof fetch;
  const run = (extra: Parameters<typeof request>[2] = {}) =>
    request(URL_, {}, { contact: CONTACT, fetchImpl, sleep: async (ms) => { waits.push(ms); }, ...extra }).catch((e) => e);
  return { waits, calls: () => calls, run };
}
const asEdge = () => vi.stubGlobal('Deno', { env: { get: () => undefined } });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('where the code runs decides the retries', () => {
  it('a script: no Deno, two retries', () => {
    expect(inEdgeFunction()).toBe(false);
    expect(defaultRetries()).toBe(DEFAULT_RETRIES);
    expect(DEFAULT_RETRIES).toBe(2);
  });
  it('an edge function: Deno present, none', () => {
    asEdge();
    expect(inEdgeFunction()).toBe(true);
    expect(defaultRetries()).toBe(EDGE_RETRIES);
    expect(EDGE_RETRIES).toBe(0);
  });
});

describe('a 429', () => {
  it('in an edge function: a refusal on the first attempt, with no wait', async () => {
    asEdge();
    const s = setup();
    const err = await s.run();
    expect(isRefusal(err)).toBe(true);
    expect(s.calls()).toBe(1);
    expect(s.waits).toEqual([]);
  });
  it('in a script: waits Retry-After and tries twice more, then a refusal', async () => {
    const s = setup();
    const err = await s.run();
    expect(isRefusal(err)).toBe(true);
    expect(s.calls()).toBe(3);
    expect(s.waits).toEqual([5000, 5000]);
  });
  it('the option overrides either default', async () => {
    asEdge();
    const s = setup();
    await s.run({ retries: 1 });
    expect(s.calls()).toBe(2);
    expect(s.waits).toEqual([5000]);
  });
});
