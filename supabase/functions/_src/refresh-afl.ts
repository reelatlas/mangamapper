// AFL refresh (edge runner, bundled — see build-functions.ts). Edge wall-time
// limits forbid the full 57-min sweep, so this processes a SMALL BATCH of the
// stalest pages per invocation (crawl-delay 10s × ≤20 pages ≈ 200s, under the
// shared G58 time budget, lib/edge-budget.ts) and the
// hourly cron makes the whole catalog cycle inside the weekly cadence.
// Alias-corruption defenses run inline via stageAfl's expected-title check.

import { db, startRun, finishRun, selectAll } from '../../../scripts/ingest/lib/db';
import { AFL_BASE, parseShowPage } from '../../../scripts/ingest/lib/afl';
import { politeFetch } from '../../../scripts/ingest/lib/http';
import { isRefusal } from '../../../scripts/ingest/lib/request';
import { stageAfl, resolveSeries } from '../../../scripts/ingest/lib/resolve';
import { cronHandler } from '../../../scripts/ingest/lib/cron-auth';
import { budgetSpent, deferredNote, errorsNote } from '../../../scripts/ingest/lib/edge-budget';

declare const Deno: {
  env: { get(k: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response>): void;
};

const STALE_MS = 6 * 24 * 60 * 60 * 1000;
const BATCH = 20;

async function run() {
  const t0 = Date.now();
  const runId = await startRun('afl');
  const counters = { fetched: 0, unchanged: 0, changed: 0, flagged: 0 };
  const notes: string[] = [];
  try {
    const active = await selectAll<{ afl_slug: string }>('source_map', 'afl_slug', (q) => q.eq('disposition', 'active'));
    const activeSet = new Set(active.map((m) => m.afl_slug));
    const { data: staged } = await db
      .from('ingest_afl_shows')
      .select('slug, etag, last_modified, fetched_at, raw')
      .order('fetched_at', { ascending: true })
      .limit(200);
    const cutoff = Date.now() - STALE_MS;
    const batch = (staged ?? [])
      .filter((s) => activeSet.has(s.slug) && new Date(s.fetched_at).getTime() < cutoff)
      .slice(0, BATCH);

    let deferred = 0;
    let refused = false;
    for (const s of batch) {
      // G58: a page the budget defers is never started; it keeps its old fetched_at, so it leads the next hourly run
      if (budgetSpent(Date.now())) { deferred++; continue; }
      try {
        const res = await politeFetch(`${AFL_BASE}/shows/${s.slug}`, {
          etag: s.etag,
          lastModified: s.last_modified,
        });
        counters.fetched++;
        if (res.status === 304) {
          counters.unchanged++;
          await db.from('ingest_afl_shows').update({ fetched_at: new Date().toISOString() }).eq('slug', s.slug);
          continue;
        }
        if (res.status !== 200 || !res.html) {
          notes.push(`${s.slug}: HTTP ${res.status}`);
          continue;
        }
        const page = parseShowPage(res.html);
        const outcome = await stageAfl(runId, s.slug, page, {
          etag: res.etag,
          lastModified: res.lastModified,
          expectedTitle: (s.raw as { title?: string }).title,
        });
        if (outcome === 'held') {
          counters.flagged++;
          continue;
        }
        counters[outcome]++;
        if (outcome === 'changed') await resolveSeries(runId, s.slug);
      } catch (e) {
        // G16 (b-26): a host still refusing after the waits is not asked for the next page; every page
        // not reached keeps its old fetched_at, so it leads the next hourly run (deferred, never skipped)
        if (isRefusal(e)) { refused = true; break; }
        // a refusal is named once, by the REFUSED clause, never also as a page error (RM42)
        notes.push(`${s.slug}: ${String(e).slice(0, 100)}`);
      }
    }

    const notReached = refused ? batch.length - counters.fetched : 0;
    await finishRun(runId, 'ok', counters, `edge afl refresh: batch of ${batch.length}${deferredNote(deferred)}${errorsNote(notes)}${refused ? `; REFUSED by the host, ${notReached} page${notReached === 1 ? '' : 's'} left for the next run (G16)` : ''}`);
    return { ok: true, batch: batch.length, deferred, refused, ms: Date.now() - t0, ...counters, errors: notes };
  } catch (err) {
    await finishRun(runId, 'error', counters, String(err).slice(0, 300));
    return { ok: false, error: String(err).slice(0, 300), ...counters };
  }
}

// P41: the gate is lib/cron-auth.ts — an unset or empty CRON_SECRET refuses every call.
Deno.serve(cronHandler((k) => Deno.env.get(k), async () => {
  const result = await run();
  return new Response(JSON.stringify(result), { headers: { 'Content-Type': 'application/json' } });
}));
