// The register's coverage of what the verdicts cite (RM96 piece 4; R32): how many of the verdicts' source entries the
// records resolve, and the hosts of the ones they do not, by count. One counter, read by the register's own test (its
// floor on the share) and by the system census (the hosts with no record, top 30). Pure: the caller reads the files
// (scripts/restructure/verdict-sources.ts#verdictFiles) and hands their JSON here; no file read, no clock (P2).
import { siteOf } from './index';

/** docs/restructure/2026-12-17-rm96/verdict_sources.py's reading: each `sources[]` and `citations[]` entry, a string or
 * an object's `url`; a `sources` value is not walked further */
export function sourceEntries(o: unknown, out: string[] = []): string[] {
  if (Array.isArray(o)) for (const x of o) sourceEntries(x, out);
  else if (o && typeof o === 'object') {
    for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
      if ((k === 'sources' || k === 'citations') && Array.isArray(v)) {
        for (const s of v) {
          if (typeof s === 'string') out.push(s);
          else if (s && typeof s === 'object' && typeof (s as { url?: unknown }).url === 'string') out.push((s as { url: string }).url);
        }
      } else if (k !== 'sources') sourceEntries(v, out);
    }
  }
  return out;
}

/** the words an entry that names no host is counted under */
export const NO_HOST = '(no host: free text)';

/** the host an entry names, lower case, with no port; an archive's copy (web.archive.org/web/<stamp>/<page>) is its
 * page's host marked `(archived)`, since the record wanted is the page's; NO_HOST for free text */
export function hostOfEntry(entry: string): string {
  const m = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/)?([^/?#\s]+)([^?#\s]*)/i.exec(entry.trim());
  const host = m ? m[1].toLowerCase().replace(/^.*@/, '').replace(/:\d*$/, '').replace(/\.+$/, '') : '';
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host)) return NO_HOST;
  const inner = host === 'web.archive.org' ? /^\/web\/(?:\d+[a-z_]*\*?\/)?(.+)$/i.exec(m![2]) : null;
  if (inner) {
    const h = hostOfEntry(inner[1]);
    return h === NO_HOST ? host : h.endsWith(' (archived)') ? h : `${h} (archived)`;
  }
  return host;
}

export type Coverage = {
  entries: number;
  resolved: number;
  /** resolved through an archive's copy */
  archived: number;
  /** the hosts of the entries no record resolves, most entries first, then by host */
  unresolved: { host: string; entries: number }[];
};

/** how many entries the register resolves (siteOf), and the rest by host */
export function coverageOf(entries: readonly string[]): Coverage {
  let resolved = 0, archived = 0;
  const miss = new Map<string, number>();
  for (const e of entries) {
    const m = siteOf(e);
    if (m) { resolved++; if (m.archived) archived++; continue; }
    const h = hostOfEntry(e);
    miss.set(h, (miss.get(h) ?? 0) + 1);
  }
  const unresolved = [...miss].map(([host, n]) => ({ host, entries: n })).sort((a, b) => b.entries - a.entries || a.host.localeCompare(b.host));
  return { entries: entries.length, resolved, archived, unresolved };
}
