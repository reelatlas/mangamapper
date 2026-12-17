// refused-hosts — every `could_not_reach` entry of batch 26's verdicts, by the refused address's host, with its reason
// words, its file, and the Read-from record the host resolves to today (RM96: a door a verdict met is a record, not
// only a line in a verdict). Read-only on the repo; no web, no database.
//   npx tsx scripts/restructure/refused-hosts.ts            every entry, grouped by host
//   npx tsx scripts/restructure/refused-hosts.ts --open     only hosts no record resolves
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { siteOf } from '../ingest/lib/read-from';

type Entry = { file: string; refused: string; why: string };

const OUT = join(process.cwd(), 'scripts/ingest/research/batch26/out');

function entries(): Entry[] {
  const all: Entry[] = [];
  for (const f of readdirSync(OUT).filter((x) => x.endsWith('.json')).sort()) {
    const walk = (o: unknown) => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
        if (k === 'could_not_reach' && Array.isArray(v)) {
          for (const e of v) {
            if (!e || typeof e !== 'object') continue;
            const r = e as Record<string, unknown>;
            const refused = typeof r.refused === 'string' ? r.refused : '';
            const why = Object.entries(r).filter(([key, val]) => key !== 'refused' && key !== 'before' && typeof val === 'string').map(([key, val]) => `${key}: ${val}`).join(' · ');
            all.push({ file: f, refused, why });
          }
        } else walk(v);
      }
    };
    walk(JSON.parse(readFileSync(join(OUT, f), 'utf8')));
  }
  return all;
}

const hostOf = (u: string) => /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/)?([^/?#\s]+)/i.exec(u.trim())?.[1].toLowerCase().replace(/:\d*$/, '').replace(/\.+$/, '') ?? '(no address)';

function main() {
  const onlyOpen = process.argv.includes('--open');
  const byHost = new Map<string, Entry[]>();
  const list = entries();
  for (const e of list) {
    const h = e.refused ? hostOf(e.refused) : '(no address)';
    byHost.set(h, [...(byHost.get(h) ?? []), e]);
  }
  let shown = 0;
  for (const [h, es] of [...byHost].sort((a, b) => a[0].localeCompare(b[0]))) {
    const rec = h.includes('.') ? siteOf(es[0].refused || h)?.site : undefined;
    if (onlyOpen && rec) continue;
    shown++;
    console.log(`## ${h} (${es.length}) → ${rec ? `${rec.id} [${rec.standing}]` : 'no record'}`);
    for (const e of es) console.log(`  - ${e.file}: ${e.refused.slice(0, 140)} :: ${e.why.replace(/\s+/g, ' ').slice(0, 300)}`);
  }
  console.log(`[refused-hosts] ${list.length} entries, ${byHost.size} hosts, ${shown} shown${onlyOpen ? ' (no record)' : ''}`);
}
main();
