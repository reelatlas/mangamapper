// RM67 / RM58 fix 4: a roster's dry run reaches no write. Held at the place
// every script reaches Supabase (lib/db.ts's one client), not by reading each
// script: the roster spawns each entry under INGEST_DRY_RUN=1, and a client
// built under it lets no write method leave the process.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DRY_RUN_ENV, DRY_RUN_ID, isDryRun, readOnlyFetch } from './dry-run';
import { CENSUS, HEAL, PULL, planRoster, stepEnv } from '../rosters';

const ROSTERS = { pull: PULL, heal: HEAL, census: CENSUS };
const WRITE_METHODS = ['POST', 'PATCH', 'PUT', 'DELETE'];

describe('isDryRun', () => {
  it('reads the flag or the roster env, nothing else', () => {
    expect(isDryRun(['node', 'x.ts', '--dry-run'], undefined)).toBe(true);
    expect(isDryRun(['node', 'x.ts'], '1')).toBe(true);
    expect(isDryRun(['node', 'x.ts'], undefined)).toBe(false);
    expect(isDryRun(['node', 'x.ts', '--dry'], '0')).toBe(false);
  });
});

describe('readOnlyFetch', () => {
  it('lets GET and HEAD through and refuses every write method before it is sent', async () => {
    const base = vi.fn(async () => new Response('[]'));
    const f = readOnlyFetch(base as unknown as typeof fetch);
    await f('https://x.supabase.co/rest/v1/series?select=id', { method: 'GET' });
    await f('https://x.supabase.co/rest/v1/series', { method: 'HEAD' });
    await f('https://x.supabase.co/rest/v1/series');
    expect(base).toHaveBeenCalledTimes(3);
    for (const method of [...WRITE_METHODS, 'post']) {
      await expect(f('https://x.supabase.co/rest/v1/series?id=eq.a', { method })).rejects.toThrow(/dry run: [A-Z]+ \/rest\/v1\/series refused/);
    }
    expect(base).toHaveBeenCalledTimes(3);
  });
});

describe('the db client under a roster dry run', () => {
  const calls: { method: string; url: string }[] = [];
  beforeEach(() => {
    calls.length = 0;
    vi.resetModules();
    vi.stubEnv('SUPABASE_URL', 'https://dry-run-case.invalid');
    vi.stubEnv('SUPABASE_SECRET_KEY', 'not-a-key');
    for (const [k, v] of Object.entries(stepEnv(true, {}))) vi.stubEnv(k, v ?? '');
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ method: (init?.method ?? 'GET').toUpperCase(), url: String(input) });
      return new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } });
    }));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends no write: insert, update, upsert, delete and rpc are refused; reads go through', async () => {
    const { db, DRY_RUN } = await import('./db');
    expect(DRY_RUN).toBe(true);
    const writes = [
      await db.from('series_relations').insert({ from_series: 'a', to_series: 'b', kind: 'sequel' }),
      await db.from('series').update({ asterisk_review: 'pending' }).eq('id', 'a'),
      await db.from('watch_order_entries').upsert({ series_id: 'a', position: 1 }, { onConflict: 'series_id,position' }),
      await db.from('chapter_anchors').delete().eq('series_id', 'a').eq('source', 'afg'),
      await db.rpc('replace_series_relations', { rows: [] }),
    ];
    for (const w of writes) expect(w.error?.message).toMatch(/dry run: (POST|PATCH|DELETE) .* refused/);
    const read = await db.from('series').select('id').eq('id', 'a').limit(1);
    expect(read.error).toBeNull();
    expect(calls.map((c) => c.method)).toEqual(['GET']);
  });

  it('opens no ingest_runs row and files no flag', async () => {
    const { startRun, finishRun, fileFlag } = await import('./db');
    const id = await startRun('resolve');
    expect(id).toBe(DRY_RUN_ID);
    await finishRun(id, 'ok', { fetched: 0, unchanged: 0, changed: 0, flagged: 0 });
    await fileFlag(id, 'a', 'resolve', 'count_mismatch', { note: 'x' });
    expect(calls).toEqual([]);
  });
});

describe('the roster on a dry run', () => {
  it('spawns every entry under the env the read-only client reads', () => {
    expect(stepEnv(true, { A: 'b' })).toEqual({ A: 'b', [DRY_RUN_ENV]: '1' });
    expect(stepEnv(false, { A: 'b' })).toEqual({ A: 'b' });
    expect(isDryRun([], stepEnv(true, {})[DRY_RUN_ENV])).toBe(true);
  });

  it('refuses by name every entry that has no dry run, and passes --dry-run to the rest', () => {
    for (const [name, entries] of Object.entries(ROSTERS)) {
      const steps = planRoster(entries, true);
      expect(steps.length, name).toBe(entries.filter((e) => e.when === 'standard').length);
      for (const s of steps) {
        if (s.entry.dryRun === 'none') expect(s.refused, s.entry.file).toMatch(new RegExp(`^${s.entry.file} has no dry run`));
        else {
          expect(s.refused, s.entry.file).toBeNull();
          expect(s.args, s.entry.file).toContain('--dry-run');
        }
      }
      expect(planRoster(entries, false).every((s) => s.refused === null && !s.args.includes('--dry-run') === !(s.entry.args ?? []).includes('--dry-run')), name).toBe(true);
    }
  });

  it('an entry marked as reading --dry-run does read it', () => {
    for (const entries of Object.values(ROSTERS)) {
      for (const e of entries) {
        if (e.when !== 'standard' || e.dryRun !== 'reads-flag') continue;
        const text = readFileSync(join(import.meta.dirname, '..', e.file), 'utf8');
        expect(/--dry-run|DRY_RUN/.test(text), e.file).toBe(true);
      }
    }
  });

  it('the eleven entries d-47 named either gained a dry run or are refused', () => {
    const d47 = ['scopes-apply.ts', 'afg-continua-apply.ts', 'audit-manga-coverage.ts', 'heal-stuck-runs.ts', 'sync-watch-order.ts', 'relations.ts', 'cleanup-flags.ts', 'backfill.ts', 'afg-backfill.ts', 'afg-continua-backfill.ts', 'mu-backfill.ts'];
    const all = [...PULL, ...HEAL, ...CENSUS];
    for (const f of d47) {
      const e = all.find((x) => x.file === f && x.when === 'standard');
      expect(e?.dryRun, f).toMatch(/^(reads-flag|none)$/);
    }
  });
});
