// AFG refresh (edge runner, bundled — see build-functions.ts). AFG is the
// chapter-anchor authority: pages update slowly (historically months behind
// AFL), so a daily tick with a 13-day staleness window cycles the catalog
// ~biweekly, ≤25 pages per run at 10s courtesy pacing, under the shared G58 time
// budget (lib/edge-budget.ts): a page the budget defers leads the next run. Changed pages re-sync
// anchors via the shared syncAnchors path (monotonicity filter, alignment
// gate, volumes-staleness event trigger included).

import { db, startRun, finishRun, selectAll } from '../../../scripts/ingest/lib/db';
import { AFG_BASE, parseAfgPage, parseContinua } from '../../../scripts/ingest/lib/afg';
import { politeFetch } from '../../../scripts/ingest/lib/http';
import { isRefusal } from '../../../scripts/ingest/lib/request';
import { contentHash } from '../../../scripts/ingest/lib/hash';
import { applyContinua, syncAnchors } from '../../../scripts/ingest/lib/anchors';
import { slugify } from '../../../scripts/ingest/lib/slug';
import { cronHandler } from '../../../scripts/ingest/lib/cron-auth';
import { budgetSpent, deferredNote, errorsNote } from '../../../scripts/ingest/lib/edge-budget';

declare const Deno: {
  env: { get(k: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response>): void;
};

const STALE_MS = 13 * 24 * 60 * 60 * 1000;
const BATCH = 25;

async function run() {
  const runId = await startRun('afg');
  const counters = { fetched: 0, unchanged: 0, changed: 0, flagged: 0 };
  const notes: string[] = [];
  try {
    const { data: staged } = await db
      .from('ingest_afg_pages')
      .select('slug, etag, last_modified, fetched_at')
      .order('fetched_at', { ascending: true })
      .limit(BATCH * 2);
    const cutoff = Date.now() - STALE_MS;
    const batch = (staged ?? []).filter((s) => new Date(s.fetched_at).getTime() < cutoff).slice(0, BATCH);

    // identity registry FIRST, slug/title heuristics as fallback
    const series = await selectAll<{ id: string; afl_slug: string | null; title: string }>('series', 'id, afl_slug, title');
    const bySlug = new Map<string, string>();
    for (const s of series) {
      if (s.afl_slug) bySlug.set(s.afl_slug, s.id);
      bySlug.set(s.id, s.id);
      bySlug.set(slugify(s.title), s.id);
    }
    const reg = await selectAll<{ series_id: string; external_id: string }>('series_external_ids', 'series_id, external_id', (q) => q.eq('source', 'afg'));
    for (const r of reg) bySlug.set(r.external_id, r.series_id);

    let deferred = 0;
    let refused = false;
    for (const s of batch) {
      // G58: a page the budget defers is never started; it keeps its old fetched_at, so it leads the next run
      if (budgetSpent(Date.now())) { deferred++; continue; }
      try {
        const res = await politeFetch(`${AFG_BASE}/anime/${s.slug}/`, {
          etag: s.etag,
          lastModified: s.last_modified,
        });
        counters.fetched++;
        if (res.status === 304) {
          counters.unchanged++;
          await db.from('ingest_afg_pages').update({ fetched_at: new Date().toISOString() }).eq('slug', s.slug);
          continue;
        }
        if (res.status !== 200 || !res.html) {
          notes.push(`${s.slug}: HTTP ${res.status}`);
          continue;
        }
        const page = parseAfgPage(res.html);
        const continua = parseContinua(res.html);
        const raw = { title: page.title, seasons: page.seasons, episodes: page.episodes, continua };
        const hash = contentHash(raw);
        const { data: prev } = await db.from('ingest_afg_pages').select('content_hash').eq('slug', s.slug).maybeSingle();
        if (prev?.content_hash === hash) {
          counters.unchanged++;
          // greedy staging: keep the HTML even when the parse is unchanged
          // (head-count probe — never pull the text column itself)
          const { count: missingHtml } = await db
            .from('ingest_afg_pages')
            .select('slug', { count: 'exact', head: true })
            .eq('slug', s.slug)
            .is('raw_html', null);
          await db
            .from('ingest_afg_pages')
            .update({
              fetched_at: new Date().toISOString(),
              ...(missingHtml ? { raw_html: res.html } : {}),
            })
            .eq('slug', s.slug);
          continue;
        }
        await db.from('ingest_afg_pages').upsert({
          slug: s.slug,
          raw,
          raw_html: res.html,
          content_hash: hash,
          etag: res.etag,
          last_modified: res.lastModified,
          fetched_at: new Date().toISOString(),
          changed_at: new Date().toISOString(),
        });
        counters.changed++;

        const target = bySlug.get(s.slug) ?? bySlug.get(slugify(page.title));
        if (target) {
          const result = await syncAnchors(runId, target, s.slug, page);
          if (result.withheld) counters.flagged++;
          // continua inline upkeep (Sean's full-source ruling 2026-08-23):
          // the end-frontier + boundary land WITH the pull via the same
          // shared gates as the sweep script
          const c = await applyContinua(
            runId,
            target,
            continua,
            page.episodes.reduce((m, e) => Math.max(m, e.number), 0),
          );
          if (c === 'withheld') counters.flagged++;
        }
      } catch (e) {
        // G16 (b-29): a host still refusing after the waits is not asked for the next page; every page
        // not reached keeps its old fetched_at, so it leads the next daily run (deferred, never skipped)
        if (isRefusal(e)) { refused = true; break; }
        // a refusal is named once, by the REFUSED clause, never also as a page error (RM42)
        notes.push(`${s.slug}: ${String(e).slice(0, 100)}`);
      }
    }

    const notReached = refused ? batch.length - counters.fetched : 0;
    await finishRun(runId, 'ok', counters, `edge afg refresh: batch of ${batch.length}${deferredNote(deferred)}${errorsNote(notes)}${refused ? `; REFUSED by the host, ${notReached} page${notReached === 1 ? '' : 's'} left for the next run (G16)` : ''}`);
    return { ok: true, batch: batch.length, deferred, refused, ...counters, errors: notes };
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
